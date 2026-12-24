import type { Builder } from '../../engine/forms'
import { Grains, cloud, curve, edges, gauss, line, loop, person, rng, some, threads, type Put } from '../../engine/kit'
import type { V3 } from '../../engine/types'

type C = (t: number) => V3
/** A standing figure (alt: broken apart by too much effort). */
const muse: Builder = n => { const p = person([0, 0, 0], 0.8, 0.35); return new Grains(n, rng(170)).add(1, 0, (g, u, r) => { p(g, u, r); const k = 1.2 + r() * 0.9; g.a = [g.p[0] * k * 2 + gauss(r) * 0.7, g.p[1] * (0.8 + r() * 0.5) + gauss(r) * 0.4, g.p[2] * k * 2 + gauss(r) * 0.8]; g.shade = 0.35 + 0.65 * g.shade }).done() }
/** A white bird. Alt: still out in the light behind the door. */
const dove: Builder = n => {
  const W: C[] = []; for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const t = i / 14; W.push(curve([[s * 0.12, 0.7 + t * 0.1, -0.05 * i], [s * (0.6 + t * 0.2), 1.15 - t * 0.3, -0.06 * i], [s * (1.55 - t * 0.6), 1.35 - t * 0.75, -0.15 - t * 0.5]])) }
  const B: C[] = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, w = 0.16; return curve([[Math.cos(a) * 0.05, 0.92 + Math.sin(a) * 0.05, 0.55], [Math.cos(a) * w * 0.8, 0.86 + Math.sin(a) * w * 0.8, 0.3], [Math.cos(a) * w, 0.68 + Math.sin(a) * w, -0.05], [Math.cos(a) * w * 1.5, 0.55 + Math.sin(a) * 0.04, -0.75]]) }), w = threads(W, 0.018, 0.9), b = threads(B, 0.03, 0.85)
  return new Grains(n, rng(171)).add(0.62, 0, w).add(1, 1, b).done()
}
/** Three things that are chased, each with ash for its other shape, and what stood behind it. 0 fame 1 riches 2 position; 3 honour 4 wealth 5 service. */
const idols: Builder = n => {
  const X = [-2.6, 0, 2.6], ash = (x: number, r: () => number): V3 => { const a = r() * 6.28, l = Math.sqrt(r()) * 0.8; return [x + Math.cos(a) * l, 0.02 + (0.8 - l) * 0.3 * r(), Math.sin(a) * l] }
  const star: C[] = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, l = i % 2 ? 0.75 : 1.2; star.push(line([X[0] + Math.cos(a) * 0.22, 1.35 + Math.sin(a) * 0.22, 0], [X[0] + Math.cos(a) * l, 1.35 + Math.sin(a) * l, 0])) } star.push(loop([X[0], 1.35, 0], 0.5, 1.5708), loop([X[0], 1.35, 0], 0.2, 1.5708))
  const seat: C[] = [...edges([X[2], 0.6, 0], [0.55, 0.08, 0.45]), ...edges([X[2], 1.6, -0.4], [0.55, 1.0, 0.06]), ...edges([X[2], 0.3, 0], [0.5, 0.3, 0.42])]; for (let i = 0; i < 9; i++) seat.push(line([X[2] - 0.5 + i * 0.125, 0.7, -0.38], [X[2] - 0.5 + i * 0.125, 2.6 + 0.35 * Math.sin(i / 8 * 3.14), -0.38])); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) seat.push(line([X[2] + s * 0.55, 1.0, -0.4], [X[2] + s * 0.55, 1.0, 0.42]))
  const tree: C[] = [], tr = curve([[0, 0, 0], [0.05, 0.6, 0], [-0.04, 1.15, 0]]); for (let i = 0; i < 9; i++) tree.push(tr); tree.push(...some(60, 173, r => { const a = r() * 6.28, l = 0.35 + r() * 0.6, y = 1.1 + r() * 1.0; return curve([tr(0.75 + r() * 0.25), [Math.cos(a) * l * 0.5, y, Math.sin(a) * l * 0.5], [Math.cos(a) * l, y + 0.25, Math.sin(a) * l]]) }))
  const s = threads(star, 0.02, 0.8), t = threads(seat, 0.025, 0.75), T = threads(tree, 0.028, 0.7), P1 = person([X[0], 0, 0], 0.44), P2 = person([X[2] - 0.35, 0, 0], 0.42, 0.6), P3 = person([X[2] + 0.4, 0, 0.1], 0.32, -0.6), arm = threads([line([X[2] - 0.2, 1.3, 0.1], [X[2] + 0.3, 1.0, 0.15])], 0.04, 0.8)
  const fall = (x: number, f: Put): Put => (g, u, r) => { f(g, u, r); g.a = ash(x, r) }
  return new Grains(n, rng(174)).add(0.15, 0, fall(X[0], s)).add(0.17, 1, fall(X[1], (g, _u, r) => { const k = Math.floor(r() * 46), a = k * 2.4, l = 0.62 * Math.sqrt((k % 23) / 23), y = 0.06 + (0.66 - l) * 1.5 * (k / 46), b = r() * 6.283, R = 0.17 * Math.sqrt(0.4 + 0.6 * r()); g.p = [X[1] + Math.cos(a) * l + Math.cos(b) * R, y + (r() < 0.5 ? 0.02 : -0.02) + Math.sin(b) * R * 0.25, Math.sin(a) * l + Math.sin(b) * R]; g.shade = 0.6 + 0.4 * r() })).add(0.16, 2, fall(X[2], t))
    .add(0.16, 3, P1).add(0.18, 4, (g, u, r) => { T(g, u, r); if (r() < 0.12) { const a = Math.floor(r() * 9) * 0.7; g.p = cloud(r, [Math.cos(a) * 0.6, 1.35 + Math.sin(a * 3) * 0.3, Math.sin(a) * 0.6], 0.045) } }).add(1, 5, (g, u, r) => { (u < 0.52 ? P2 : u < 0.94 ? P3 : arm)(g, r(), r) }).done()
}
/** One lit window and the lines that run from it. 0 the figure in the window, 1..5 a line each. */
const ties: Builder = n => {
  const to: V3[] = [[-4, 2.8, 0], [4, 2.8, 0], [-4, -2.8, 0], [4, 0, 0], [-6, 0, 0]], p = person([0, -0.78, 0.1], 0.3)
  const L = to.map((q, i) => some(7, 180 + i, r => curve([[gauss(r) * 0.1, 0.1 + gauss(r) * 0.1, 0.2], [q[0] * 0.35, q[1] * 0.35 - 0.3 + gauss(r) * 0.14, 1.1 + gauss(r) * 0.2], [q[0] * 0.7, q[1] * 0.7 - 0.25 + gauss(r) * 0.14, 1.1 + gauss(r) * 0.2], [q[0] + gauss(r) * 0.12, q[1] + gauss(r) * 0.12, 0.2]]))), T = L.map(l => threads(l, 0.012, 0.8))
  let g0 = new Grains(n, rng(181)).add(0.25, 0, (g, u, r) => { p(g, u, r); g.a = [g.p[0] * 0.1, g.p[1] * 0.1, 0] }); T.forEach((t, i) => { g0 = g0.add(i === 4 ? 1 : 0.15, i + 1, t) }); return g0.done()
}
/** A smudge in the sky, and what it turns out to be. */
const cluster: Builder = n => { const r0 = rng(182), S = Array.from({ length: 420 }, () => { const l = Math.pow(r0(), 0.8) * 3.6, a = r0() * 6.283, b = Math.acos(2 * r0() - 1); return { p: [Math.sin(b) * Math.cos(a) * l * 1.3, Math.sin(b) * Math.sin(a) * l, Math.cos(b) * l] as V3, m: 0.4 + r0() ** 3 * 2.2 } }); return new Grains(n, rng(183)).add(1, 0, (g, _u, r) => { const s = S[Math.floor(r() * 420)]; g.p = cloud(r, s.p, 0.013 * s.m); g.a = [gauss(r) * 0.34, gauss(r) * 0.26, 0]; g.shade = 0.5 + 0.35 * s.m; g.size = 0.7 + s.m * 0.4 }).done() }
/** A line between two windows. 0 the line, 1 going, 2 coming back. */
const link: Builder = n => { const w = (r: () => number, k: number) => curve([[-4.9, 0, 0], [-2, -0.75 + gauss(r) * k, gauss(r) * k], [2, -0.75 + gauss(r) * k, gauss(r) * k], [4.9, 0, 0]]), a = threads([w(rng(1), 0)], 0.01, 0.8), b = threads(some(16, 184, r => w(r, 0.3)), 0.01, 0.8), c = threads(some(16, 185, r => { const f = w(r, 0.3); return (t: number) => f(1 - t) }), 0.01, 0.8); return new Grains(n, rng(186)).add(0.14, 0, a).add(0.43, 1, b).add(1, 2, c).done() }
export default { muse, dove, idols, ties, cluster, link } as Record<string, Builder>
