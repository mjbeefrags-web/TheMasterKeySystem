import type { Builder } from '../../engine/forms'
import { Grains, ball, cloud, curve, gauss, headAt, line, loop, person, rng, some, threads, type Put } from '../../engine/kit'
import type { V3 } from '../../engine/types'

type C = (t: number) => V3
/** One root that parts in three. 0 health, 1 wealth, 2 love. */
const trio: Builder = n => {
  const arm = (k: number): Put => { const a = (k - 1) * 0.95, S = some(34, 90 + k, r => { const w = 0.5 + r() * 0.8, j = gauss(r) * 0.3, l = 2 + r() * 1.5; return curve([[gauss(r) * 0.05, 1.7, 0], [Math.sin(a) * 0.5, 0.9, 0.1], [Math.sin(a) * 1.7 + j * 0.4, 0.1, 0.4], [Math.sin(a) * l * w + (k - 1) * 1.6 + j, -0.4 - Math.cos(a) * l * 0.55, 0.4 + gauss(r) * 0.6], [Math.sin(a) * l * w * 1.4 + (k - 1) * 1.9 + j * 2, -0.9 - Math.cos(a) * l * 0.8, 0.4 + gauss(r) * 0.9]]) }), f = threads(S, 0.015, 0.75); return (g, u, r) => { f(g, u, r); g.path = 1 - g.path } }
  return new Grains(n, rng(93)).add(0.333, 0, arm(0)).add(0.333, 1, arm(1)).add(1, 2, arm(2)).done()
}
/** A plant on firm ground (alt: the same plant with nothing under it). 0 top, 1 roots. */
const stand: Builder = n => {
  const stem = curve([[0, 0, 0], [0.1, 0.8, 0], [-0.08, 1.7, 0], [0.05, 2.6, 0]]), L: C[] = [stem, stem, stem], over = (p: V3): V3 => { const a = 1.15, y = p[1]; return [p[0] * Math.cos(a) + y * Math.sin(a), -0.35 + y * Math.cos(a) * 0.55 - p[0] * Math.sin(a) * 0.6, p[2]] }
  for (let i = 0; i < 9; i++) { const b = stem(0.3 + i * 0.08), a = i * 2.4, l = 0.95 - i * 0.05; for (const w of [-1, 0, 1]) L.push(curve([b, [b[0] + Math.cos(a) * l * 0.5 - Math.sin(a) * w * 0.17, b[1] + 0.3, b[2] + Math.sin(a) * l * 0.5 + Math.cos(a) * w * 0.17], [b[0] + Math.cos(a) * l, b[1] + 0.12, b[2] + Math.sin(a) * l]])) }
  const R = some(40, 94, r => { const a = r() * 6.28, l = 0.7 + r() * 1.2; return curve([[0, 0, 0], [Math.cos(a) * l * 0.4, -0.5, Math.sin(a) * l * 0.4], [Math.cos(a) * l, -0.8 - r() * 1.3, Math.sin(a) * l * 0.8]]) }), t = threads(L, 0.018, 0.8), q = threads(R, 0.014, 0.7)
  return new Grains(n, rng(95)).add(0.6, 0, (g, u, r) => { t(g, u, r); g.a = over(g.p) }).add(1, 1, (g, u, r) => { q(g, u, r); g.a = [g.p[0] * 0.35, g.p[1] * 1.5, g.p[2] * 0.35] }).done()
}
/** The one who wrote a letter, and the others. 0 the writer, 1 those who recovered and did not write, 2 those who repeated the words and did not recover. */
const patients: Builder = n => {
  const r0 = rng(96), spots = Array.from({ length: 58 }, (_, i): V3 => [(i % 10 - 4.5) * 1.25 + gauss(r0) * 0.25, 0, -Math.floor(i / 10) * 1.5 + 2 + gauss(r0) * 0.3])
  const flower = (at: V3, h: number, ok: boolean): Put => { const S = ok ? curve([at, [at[0] + 0.06, h * 0.5, at[2]], [at[0], h, at[2]]]) : curve([at, [at[0] + 0.1, h * 0.55, at[2]], [at[0] + 0.45, h * 0.5, at[2] + 0.1], [at[0] + 0.7, h * 0.18, at[2] + 0.2]]); return (g, u, r) => { if (u < 0.4) { const t = r(); g.p = cloud(r, S(t), 0.012); g.shade = 0.6 } else { const e = S(1), k = Math.floor(r() * 7), a = k / 7 * 6.283, t = r(), w = Math.sin(t * 3.14) * 0.08 * (r() * 2 - 1), R = ok ? 0.34 : 0.16; g.p = [e[0] + (Math.cos(a) * t - Math.sin(a) * w) * R, e[1] + (Math.sin(a) * t + Math.cos(a) * w) * R - (ok ? 0 : t * 0.1), e[2] + 0.05]; g.shade = 0.6 + 0.4 * t } g.size = 0.85 } }
  const good = spots.filter((_, i) => i % 5 === 1).map(p => flower(p, 1.5, true)), bad = spots.filter((_, i) => i % 5 !== 1).map(p => flower(p, 1.1, false))
  return new Grains(n, rng(97)).add(0.18, 0, flower([0, 0, 3.4], 2.5, true)).add(0.24, 1, (g, u, r) => good[Math.floor(r() * good.length)](g, u, r)).add(1, 2, (g, u, r) => bad[Math.floor(r() * bad.length)](g, u, r)).done()
}
/** Dead matter, and a seed that reaches into it. 0 mineral (alt: carried up into the lily), 1 roots, 2 the lily. Alt of 1 and 2: folded in the seed. */
const lily: Builder = n => {
  const stem = curve([[0, 0, 0], [0.1, 0.8, 0], [-0.05, 1.7, 0.05], [0.12, 2.5, 0.1]]), top = stem(1), petals: C[] = []
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; for (let k = -3; k <= 3; k++) petals.push(curve([top, [top[0] + Math.cos(a) * 0.22 - Math.sin(a) * k * 0.05, top[1] + 0.42, top[2] + Math.sin(a) * 0.22 + Math.cos(a) * k * 0.05], [top[0] + Math.cos(a) * 0.72, top[1] + 0.8, top[2] + Math.sin(a) * 0.72], [top[0] + Math.cos(a) * 1.02, top[1] + 0.62, top[2] + Math.sin(a) * 1.02]])) }
  const leaves = Array.from({ length: 10 }, (_, i) => { const b = stem(0.04 + (i % 5) * 0.05), a = i * 1.26; return curve([b, [Math.cos(a) * 0.4, 0.8, Math.sin(a) * 0.4], [Math.cos(a) * 1.0, 1.25, Math.sin(a) * 1.0], [Math.cos(a) * 1.5, 0.9, Math.sin(a) * 1.5]]) })
  const roots = some(60, 98, r => { const a = r() * 6.28, l = 0.6 + r() * 1.8; return curve([[0, 0, 0], [Math.cos(a) * l * 0.35, -0.5, Math.sin(a) * l * 0.35], [Math.cos(a) * l * 0.8, -1.1 - r() * 0.5, Math.sin(a) * l * 0.7], [Math.cos(a) * l * 1.1, -1.5 - r() * 1.1, Math.sin(a) * l]]) }), up = threads([...petals, ...leaves, stem], 0.02, 0.8), R = threads(roots, 0.013, 0.75), P = threads(petals, 0.016, 0.9), St = threads([stem, stem, ...leaves], 0.02, 0.7)
  const seed: Put = (g, _u, r) => { g.a = ball(r, [0, 0.02, 0], 0.13) }
  return new Grains(n, rng(99)).add(0.44, 0, (g, u, r) => { const q = (v: number) => Math.round(v / 0.42) * 0.42; const p: V3 = [q((r() * 2 - 1) * 3.6), -0.5 - q(r() * 2.4), q((r() * 2 - 1) * 1.7)], e = r() < 0.6; if (e) p[Math.floor(r() * 3)] += r() * 0.42; g.p = cloud(r, p, 0.012); g.shade = e ? 0.4 : 0.95; g.size = e ? 0.7 : 1.4; const a = [...g.p] as V3; if (Math.hypot(p[0], p[2]) < 1.7 && r() < 0.55) { up(g, u, r); g.a = [...g.p] as V3; g.p = a } else g.a = a })
    .add(0.2, 1, (g, u, r) => { R(g, u, r); seed(g, u, r); g.path = 1 - g.path }).add(1, 2, (g, u, r) => { (u < 0.66 ? P : St)(g, r(), r); seed(g, u, r) }).done()
}
/** Seed blown across a plain. */
const profusion: Builder = n => new Grains(n, rng(100)).add(1, 0, (g, _u, r) => { const a = r() * 6.283, l = Math.pow(r(), 0.6) * 9; g.p = [Math.cos(a) * l * 1.6, 0.3 + r() * 4.6, Math.sin(a) * l - 4]; g.a = [g.p[0], 0.05, g.p[2]]; g.shade = 0.5 + r() * 0.5; g.size = 1 + r(); g.path = r() }).done()

/** A planet's path as it was seen, and as it was worked out. 0 seen, 1 worked out (alt: with the missing planet put in). */
const uranus: Builder = n => {
  const at = (t: number, k: number): V3 => { const a = t * 6.28318, d = Math.atan2(Math.sin(a - 2.2), Math.cos(a - 2.2)), R = 4 + k * 0.62 * Math.exp(-d * d * 3.2); return [Math.sin(a) * R, 0, Math.cos(a) * R] }
  return new Grains(n, rng(110)).add(0.5, 0, (g, _u, r) => { const t = Math.floor(r() * 64) / 64; g.p = cloud(r, at(t, 1), 0.035); g.shade = 0.95; g.size = 1.1 }).add(1, 1, (g, _u, r) => { const t = r(); g.p = cloud(r, at(t, 0), 0.012); g.a = cloud(r, at(t, 1), 0.012); g.path = t; g.shade = 0.8 }).done()
}
/** Things seen in the dark. 0 a figure at a sitting, 1 two heads and a thread between them, 2 a turning disc. */
const ghosts: Builder = n => {
  const fig = person([0, 0, 0], 0.74), h1 = headAt([-1.7, 2.2, 0], 0.5, 1.2), h2 = headAt([1.7, 2.2, 0], 0.5, -1.2), L = threads(Array.from({ length: 9 }, (_, i) => curve([[-1.1, 2.4, 0], [-0.4, 2.4 + Math.sin(i * 2.4) * 0.6, Math.cos(i * 2.4) * 0.5], [0.4, 2.4 + Math.sin(i * 2.4 + 1) * 0.6, Math.cos(i * 2.4 + 1) * 0.5], [1.1, 2.4, 0]])), 0.02, 0.9)
  return new Grains(n, rng(121)).add(0.34, 0, (g, u, r) => { fig(g, u, r); const y = clampY(g.p[1]); g.p = [g.p[0] * (1 + y * 0.5) + gauss(r) * 0.05, g.p[1] + 0.2, g.p[2] + gauss(r) * 0.06]; g.a = [g.p[0] * 0.2, -0.1, g.p[2] * 0.2] })
    .add(0.33, 1, (g, u, r) => { (u < 0.4 ? h1 : u < 0.8 ? h2 : L)(g, r(), r); g.a = [g.p[0] * 1.6, -0.1, g.p[2]] })
    .add(1, 2, (g, _u, r) => { const t = Math.sqrt(r()), a = t * 6.283 * 4 + (r() < 0.5 ? 0 : 3.1416); g.p = cloud(r, [Math.cos(a) * t * 1.7, 2.3 + Math.sin(a) * t * 1.7, 0], 0.03); g.shade = 0.5 + 0.5 * t; g.path = t; g.a = [g.p[0], -0.1, 0] }).done()
}
const clampY = (y: number) => Math.max(0, 1 - y / 2)
/** A key, standing in the light. Alt: how it looks when you are thinking of something else. */
const keyed: Builder = n => {
  const L = [loop([0, 3.5, 0], 0.62, 1.5708), loop([0, 3.5, 0], 0.5, 1.5708), loop([0, 3.5, 0], 0.74, 1.5708), line([0, 2.85, 0], [0, 0.5, 0]), line([0, 2.85, 0], [0, 0.5, 0]), line([0, 2.85, 0], [0, 0.5, 0]), line([0, 0.62, 0], [0.62, 0.62, 0]), line([0, 1.05, 0], [0.45, 1.05, 0]), line([0.62, 0.62, 0], [0.62, 0.85, 0])], t = threads(L, 0.055, 0.9)
  return new Grains(n, rng(122)).add(1, 0, (g, u, r) => { t(g, u, r); g.a = [g.p[0] + gauss(r) * 1.5, Math.max(0.05, g.p[1] + gauss(r) * 1.3), gauss(r) * 1.5]; g.shade = 0.55 + 0.45 * r() }).done()
}
export default { trio, stand, patients, lily, profusion, uranus, ghosts, keyed } as Record<string, Builder>
