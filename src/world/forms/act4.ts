import type { Builder } from '../../engine/forms'
import { Grains, ball, cloud, curve, edges, gauss, line, loop, rng, threads } from '../../engine/kit'
import type { V3 } from '../../engine/types'

type C = (t: number) => V3
/** A town drawn in the air, before there is one. */
const sketch: Builder = n => {
  const r = rng(130), L: C[] = []
  for (let i = 0; i < 26; i++) { const x = (i - 12.5) * 1.55, h = 1.6 + r() * 5.2 * Math.exp(-Math.abs(x) * 0.06), w = 0.55 + r() * 0.35, z = gauss(r) * 2.4; L.push(...edges([x, h / 2, z], [w, h / 2, w])); if (r() < 0.5) for (let k = 0; k < 2; k++) L.push(curve([[x - w, h, z], [x - w * 0.6, h + w * 0.9, z], [x, h + w * 1.25, z], [x + w * 0.6, h + w * 0.9, z], [x + w, h, z]])); L.push(line([x - 0.16, 0, z + w], [x - 0.16, 0.7, z + w]), line([x + 0.16, 0, z + w], [x + 0.16, 0.7, z + w])) }
  L.push(...Array.from({ length: 12 }, () => line([-22, 0, 3], [22, 0, 3])))
  return new Grains(n, rng(131)).add(1, 0, threads(L, 0.022, 0.7)).done()
}
/** What a rare thing shows. 0 lightning and the glass it leaves in sand, 1 the animal behind a tooth. */
const beneath: Builder = n => {
  const bolt: C[] = [], glass: C[] = [], r0 = rng(132)
  const jag = (a: V3, b: V3, k: number, j: number): C => { const P: V3[] = [a]; for (let i = 1; i < k; i++) { const t = i / k; P.push([a[0] + (b[0] - a[0]) * t + gauss(r0) * j, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]) } P.push(b); return t => { const q = Math.min(k - 1e-4, t * k), i = Math.floor(q), f = q - i; return [0, 1, 2].map(d => P[i][d] + (P[i + 1][d] - P[i][d]) * f) as V3 } }
  const main = jag([1.6, 9, 0], [0, 3.3, 0], 9, 0.4); for (let i = 0; i < 6; i++) bolt.push(main); bolt.push(jag(main(0.4), [-1.8, 5.6, 0], 5, 0.25), jag(main(0.6), [2.4, 4.6, 0], 5, 0.2))
  const root = jag([0, 3.3, 0], [0.2, -1.6, 0], 8, 0.16); for (let i = 0; i < 7; i++) glass.push(root); for (let i = 0; i < 9; i++) { const p = root(0.15 + i * 0.09), s = i % 2 ? 1 : -1; glass.push(jag(p, [p[0] + s * (0.6 + r0() * 0.9), p[1] - 0.5 - r0() * 0.8, 0], 4, 0.1)) }
  const B = threads(bolt, 0.02, 1), G = threads(glass, 0.05, 0.9), bones: C[] = [], spine = curve([[-3.6, 0.5, 0], [-2.6, 1.25, 0], [-1, 1.6, 0], [0.8, 1.35, 0], [2.2, 1.5, 0], [2.8, 1.5, 0]])
  for (let i = 0; i < 5; i++) bones.push(spine); for (let i = 0; i < 13; i++) { const p = spine(0.3 + i * 0.038), l = 1.35 - Math.abs(i - 5) * 0.08; bones.push(curve([p, [p[0] + 0.22, p[1] - l * 0.4, 0.3], [p[0] + 0.1, p[1] - l, 0.15]])) }
  for (const [x, y] of [[-1.7, 1.45], [-1.45, 1.45], [1.5, 1.4], [1.75, 1.4]]) for (let k = 0; k < 3; k++) bones.push(curve([[x, y, 0], [x - 0.15, y - 1, 0], [x + 0.08, y - 1.9, 0], [x + 0.3, y - 2.1, 0]]))
  for (let k = 0; k < 4; k++) bones.push(curve([[2.8, 1.5, 0], [3.2, 2.05, 0], [3.8, 1.7, 0], [3.9, 1.0, 0], [3.3, 0.8, 0], [2.8, 1.5, 0]]), curve([[3.75, 1.0, 0.05], [4.5, 0.55, 0.05], [5.1, 1.1, 0.05], [5.0, 1.9, 0.05]]))
  const K = threads(bones, 0.045, 0.7)
  return new Grains(n, rng(133)).add(0.18, 0, B).add(0.3, 0, G).add(1, 1, (g, u, r) => { K(g, u, r); g.p = [g.p[0] * 0.82, g.p[1] - 0.9, g.p[2]] }).done()
}
/** A town upside down in the air (alt: a real one, far off and the right way up). 0 town, 1 the bending light. */
const mirage: Builder = n => {
  const r0 = rng(134), T: { c: V3; h: V3 }[] = Array.from({ length: 17 }, (_, i) => { const h = 0.5 + r0() * 1.5; return { c: [(i - 8) * 0.46, h / 2, 0], h: [0.19, h / 2, 0.15] } })
  const S = Array.from({ length: 34 }, (_, i): C => { const x = (i - 16.5) * 0.22; return t => [x * (0.3 + t * 0.8), 1.3 - 4.2 * t + 2.2 * Math.sin(t * 3.14) * 0.6, t * 11] })
  return new Grains(n, rng(135)).add(0.7, 0, (g, _u, r) => { const b = T[Math.floor(r() * T.length)], p: V3 = [b.c[0] + (r() * 2 - 1) * b.h[0], r() * b.h[1] * 2, (r() * 2 - 1) * 0.15]; g.p = [p[0], 1.6 - p[1], p[2]]; g.a = [p[0] * 0.8, p[1] * 0.8 - 2.9, p[2]]; g.shade = 0.6 + 0.4 * r() }).add(1, 1, (g, _u, r) => { const c = S[Math.floor(r() * S.length)], t = r(); g.p = cloud(r, c(t), 0.01); g.path = t; g.shade = 0.7; g.size = 0.8 }).done()
}
/** An atom. 0 the middle, 1 electrons as Haanel pictured them, on rings (alt: as they are now described, a cloud). */
const atom: Builder = n => {
  const R = threads([[0.4, 0], [1.2, 1.1], [-0.9, 2.2], [1.5, 0.5]].map(([t, s], i) => loop([0, 0, 0], 1.7 + i * 0.42, t, s)), 0.012, 0.75)
  return new Grains(n, rng(140)).add(0.06, 0, (g, _u, r) => { g.p = ball(r, [0, 0, 0], 0.16); g.shade = 1 }).add(1, 1, (g, u, r) => { R(g, u, r); let q: V3 = [0, 0, 0]; for (let k = 0; k < 12; k++) { q = [gauss(r) * 1.25, gauss(r) * 1.5, gauss(r) * 1.25]; const l = Math.hypot(...q) || 1; if (r() < (q[1] / l) ** 2) break } g.a = q }).done()
}
/** Threads laid across a wound. */
const mend: Builder = n => {
  const L: C[] = []; for (let i = 0; i < 15; i++) { const s = (i - 7) * 0.16, w = Math.sqrt(Math.max(0, 1.5 - s * s)); L.push(line([0.1, -w, s], [0.1, w, s]), line([0.16, s, -w], [0.16, s, w])) }
  const t = threads(L, 0.018, 0.8); return new Grains(n, rng(141)).add(1, 0, (g, u, r) => { t(g, u, r); g.a = [g.p[0] + 1 + r() * 3, g.p[1] * 2.2 + gauss(r) * 0.7, g.p[2] + 5 * r()] }).done()
}
/** What words build. 0 a shack (alt: a hall with a dome and a stair). */
const built: Builder = n => {
  const S: C[] = [], r0 = rng(150), P: C[] = [], tilt = (p: V3): V3 => [p[0] + p[1] * 0.16, p[1], p[2]]
  for (let i = 0; i < 16; i++) { const x = -1.5 + i * 0.2 + gauss(r0) * 0.03, h = 1.35 + gauss(r0) * 0.12; for (const z of [-0.9, 0.9]) S.push(line(tilt([x, 0, z]), tilt([x + gauss(r0) * 0.06, h, z]))) }
  for (let i = 0; i < 12; i++) { const z = -1.1 + i * 0.2; S.push(line(tilt([-1.8, 1.25 + gauss(r0) * 0.07, z]), tilt([0.1, 2.1, z])), line(tilt([0.1, 2.1, z]), tilt([1.75, 1.2 + gauss(r0) * 0.12, z]))) }
  for (let i = 0; i < 9; i++) for (const z of [-1.2, 1.2]) for (const d of [-0.09, 0, 0.09]) P.push(line([(i - 4) * 0.62 + d, 0.4, z], [(i - 4) * 0.62 + d, 2.1, z]))
  for (let k = 0; k < 4; k++) P.push(...edges([0, 0.1 * k + 0.05, 0], [3.1 - k * 0.14, 0.05, 1.8 - k * 0.12])); P.push(...edges([0, 2.24, 0], [2.8, 0.14, 1.4]), ...edges([0, 2.24, 0], [2.8, 0.14, 1.4]))
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; P.push(curve([[Math.cos(a) * 1.25, 2.4, Math.sin(a) * 1.05], [Math.cos(a) * 1.2, 3.0, Math.sin(a) * 1.0], [Math.cos(a) * 0.7, 3.6, Math.sin(a) * 0.6], [0, 3.85, 0]])) } P.push(loop([0, 2.6, 0], 1.2, 0), loop([0, 3.2, 0], 1.02, 0), line([0, 3.85, 0], [0, 4.4, 0]))
  const s = threads(S, 0.03, 0.7), q = threads(P, 0.02, 0.85); return new Grains(n, rng(151)).add(1, 0, (g, u, r) => { q(g, r(), r); const a = [...g.p] as V3; s(g, u, r); g.a = a }).done()
}
/** Small creatures on a drying stem (alt: with wings, on their way). 0 stem, 1 bodies, 2 wings. */
const wings: Builder = n => {
  const r0 = rng(152), stem = curve([[-0.3, -1.2, 0], [0, 0.4, 0], [0.15, 1.8, 0.1], [0.7, 3, 0]]), T = threads([stem, stem, stem, ...Array.from({ length: 5 }, (_, i) => { const b = stem(0.35 + i * 0.13), s = i % 2 ? 1 : -1; return curve([b, [b[0] + s * 0.5, b[1] + 0.12, 0.1], [b[0] + s * 0.9, b[1] - 0.35, 0.15]]) })], 0.03, 0.6)
  const B = Array.from({ length: 26 }, (_, i) => { const p = stem(0.2 + i / 26 * 0.75); return { p: [p[0] + gauss(r0) * 0.07, p[1], p[2] + 0.08] as V3, q: [(r0() * 2 - 1) * 5.5, 1.2 + r0() * 3.4, -r0() * 4 + 1] as V3, a: r0() * 6.28 } })
  return new Grains(n, rng(153)).add(0.3, 0, T).add(0.3, 1, (g, _u, r) => { const b = B[Math.floor(r() * 26)], o = ball(r, [0, 0, 0], 0.07); g.p = [b.p[0] + o[0], b.p[1] + o[1] * 1.6, b.p[2] + o[2]]; g.a = [b.q[0] + o[0] * 2, b.q[1] + o[1], b.q[2] + o[2]]; g.shade = 0.9 })
    .add(1, 2, (g, _u, r) => { const b = B[Math.floor(r() * 26)], t = r() * 6.283, s = r() < 0.5 ? 1 : -1, e = Math.sqrt(r()), x = s * (0.24 + Math.cos(t) * 0.22 * e), y = 0.12 + Math.sin(t) * 0.1 * e; g.p = b.p; g.a = [b.q[0] + x * Math.cos(b.a) - y * Math.sin(b.a) * 0.4, b.q[1] + y + 0.05, b.q[2] + x * Math.sin(b.a)]; g.shade = 0.6 + 0.4 * e; g.size = 0.8 }).done()
}
/** Fish going round. */
const fish: Builder = n => {
  const r0 = rng(154), F = Array.from({ length: 22 }, () => ({ R: 0.8 + r0() * 2.6, a: r0() * 6.283, y: -0.2 - r0() * 0.5 }))
  return new Grains(n, rng(155)).add(1, 0, (g, _u, r) => { const f = F[Math.floor(r() * 22)], t = r(), w = (1 - t) * 0.09 * (r() * 2 - 1) + (t > 0.85 ? (r() * 2 - 1) * 0.09 : 0), a = f.a + t * 0.42 / f.R; g.p = [Math.cos(a) * (f.R + w), f.y, Math.sin(a) * (f.R + w)]; g.a = [g.p[0], g.p[1] - 0.6, g.p[2]]; g.shade = 1 - t * 0.5; g.path = f.a / 6.283 }).done()
}
/** A railway over the sea, before it is there. 0 where it goes, 1 every arch of it. */
const viaduct: Builder = n => {
  const tilt = (x: number, y: number, z: number): V3 => [x * Math.cos(0.24) + z * Math.sin(0.24), y, -x * Math.sin(0.24) + z * Math.cos(0.24)], A: C[] = []
  for (let i = -6; i <= 6; i++) for (const z of [-0.8, 0.8]) { const x = i * 4 + 2; A.push(t => { const a = t * 3.1416; return tilt(x + Math.cos(a) * 1.55, -1.9 + Math.sin(a) * 1.55, z) }, t => tilt(x - 1.55, -1.9 - t * 4, z), t => tilt(x + 1.55, -1.9 - t * 4, z), t => tilt(x - 2 + t * 4, 0.2, z), t => tilt(x - 2 + t * 4, 0.34, z)) }
  const T = threads(A, 0.018, 0.8); return new Grains(n, rng(160)).add(0.1, 0, (g, _u, r) => { const k = Math.floor(r() * 46); g.p = cloud(r, tilt((k - 22.5) * 0.85, 0.3, 0), 0.05); g.path = k / 46; g.shade = 0.9; g.size = 1.2 }).add(1, 1, T).done()
}
export default { viaduct, sketch, beneath, mirage, atom, mend, built, wings, fish } as Record<string, Builder>
