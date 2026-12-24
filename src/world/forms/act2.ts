import type { Builder } from '../../engine/forms'
import { Grains, ball, cloud, curve, edges, gauss, line, loop, mix, person, rng, slab, some, threads, type Put } from '../../engine/kit'
import type { V3 } from '../../engine/types'

type C = (t: number) => V3
const path = (pts: V3[]): C[] => pts.slice(1).map((p, i) => line(pts[i], p))
/** Lines of a star chart, with a bright star at each joint; alt is the same stars before anybody saw a figure in them. */
const chart = (pts: V3[][], w = 0.012): Put => { const L = pts.flatMap(path), J = pts.flat(), t = threads(L, w, 0.55); return (g, u, r) => { if (u < 0.22) { const j = J[Math.floor(r() * J.length)]; g.p = cloud(r, j, 0.035); g.shade = 1; g.size = 1.5; g.a = [j[0] * 2 + Math.sin(j[1] * 9 + j[0]) * 1.8, j[1] * 1.7 + Math.cos(j[0] * 7) * 1.5, j[2] + Math.sin(j[0] * 5) * 2] } else { t(g, r(), r); g.a = [gauss(r) * 4, gauss(r) * 2.6, gauss(r) * 3 - 1] } } }
export const boat: V3[][] = [[[-2.2, -0.6, 0], [-1.5, -1.3, 0.2], [1.3, -1.3, 0.2], [2.4, -0.45, 0], [-2.2, -0.6, 0]], [[0.1, -0.55, 0], [0.1, 2.1, 0], [1.9, -0.25, 0.1], [0.1, -0.25, 0]], [[0.1, 1.7, 0], [-1.6, -0.25, 0.1], [0.1, -0.25, 0]]]
const home: V3[][] = [[[-1.7, -1.3, 0], [-1.7, 0.4, 0], [0, 1.8, 0.1], [1.7, 0.4, 0], [1.7, -1.3, 0], [-1.7, -1.3, 0]], [[-1.7, 0.4, 0], [1.7, 0.4, 0]], [[-0.35, -1.3, 0.1], [-0.35, -0.3, 0.1], [0.35, -0.3, 0.1], [0.35, -1.3, 0.1]], [[0.85, 1.1, 0], [0.85, 1.75, 0], [1.2, 1.75, 0], [1.2, 0.8, 0]]]
const tree: V3[][] = [[[0, -1.5, 0], [0.05, -0.2, 0], [-0.9, 0.7, 0.2], [-1.6, 0.9, 0.1]], [[0.05, -0.2, 0], [0.8, 0.8, 0.1], [1.7, 0.8, 0]], [[0.05, -0.2, 0], [0, 1.2, 0], [-0.5, 1.9, 0]], [[0, 1.2, 0], [0.6, 1.9, 0]], [[-1.6, 0.9, 0.1], [-1.4, 1.6, 0], [-0.5, 1.9, 0], [0.6, 1.9, 0], [1.5, 1.5, 0], [1.7, 0.8, 0]]]
/** 0 boat, 1 house, 2 tree. Alt: scattered. */
const plans: Builder = n => new Grains(n, rng(80)).add(0.33, 0, chart(boat)).add(0.34, 1, chart(home)).add(1, 2, chart(tree)).done()

/** The fixed part of a motor. 0 frame; 1 coil, 2 shaft, 3 base plate (alt: as first drawn, each a little wrong). */
const motor: Builder = n => {
  const coil = (a: number, d = 0): C[] => Array.from({ length: 6 }, (_, i) => { const R = 1.62, c: V3 = [Math.cos(a) * (R + d), Math.sin(a) * (R + d), (i - 2.5) * 0.12]; return t => { const k = t * 6.283, x = Math.cos(k) * 0.24, y = Math.sin(k) * 0.24; return [c[0] + x * Math.cos(a + 1.57) + y * Math.cos(a), c[1] + x * Math.sin(a + 1.57) + y * Math.sin(a), c[2]] } })
  const rims = [-0.5, 0.5].flatMap(z => [loop([0, 0, z], 2.1, 1.5708), loop([0, 0, z], 1.95, 1.5708)]), ties = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283; return line([Math.cos(a) * 2.1, Math.sin(a) * 2.1, -0.5], [Math.cos(a) * 2.1, Math.sin(a) * 2.1, 0.5]) })
  const off = (f: Put, how: (p: V3) => V3): Put => (g, u, r) => { f(g, u, r); g.a = how(g.p) }
  const sh = [...[0, 1.57, 3.14, 4.71].map(a => line([Math.cos(a) * 0.12, Math.sin(a) * 0.12, -1.9], [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 1.9])), loop([0, 0, 1.9], 0.12, 1.5708), loop([0, 0, -1.9], 0.12, 1.5708)]
  return new Grains(n, rng(81)).add(0.5, 0, threads([...rims, ...ties, ...Array.from({ length: 7 }, (_, i) => coil((i + 1) / 8 * 6.283)).flat()], 0.012, 0.6))
    .add(0.14, 1, off(threads(coil(0), 0.014, 0.9), p => [p[0] + 0.85, p[1] + 0.6, p[2] + 0.5])).add(0.22, 2, off(threads(sh, 0.012, 0.9), p => [p[0] + p[2] * p[2] * 0.22, p[1] + p[2] * 0.25, p[2]]))
    .add(1, 3, off(threads([...edges([0, -2.35, 0], [1.6, 0.14, 0.9]), line([-1.2, -2.2, 0.4], [-0.9, -1.85, 0.4]), line([1.2, -2.2, 0.4], [0.9, -1.85, 0.4])], 0.013, 0.8), p => [p[0] * 0.55, p[1] - 0.2 + p[0] * 0.35, p[2]])).done()
}
const rotor: Builder = n => new Grains(n, rng(82)).add(1, 0, threads([-0.45, 0.45].flatMap(z => [loop([0, 0, z], 1.25, 1.5708), loop([0, 0, z], 1.1, 1.5708), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283; return line([0, 0, z], [Math.cos(a) * 1.2, Math.sin(a) * 1.2, z]) })]).concat(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283; return line([Math.cos(a) * 1.25, Math.sin(a) * 1.25, -0.45], [Math.cos(a + 0.2) * 1.25, Math.sin(a + 0.2) * 1.25, 0.45]) })), 0.011, 0.7)).done()

/** Three strands. 0 desire, 1 expectation, 2 demand (alt: loose and frayed), 3 what they hold. */
const braid: Builder = n => {
  const s = (k: number): Put => (g, _u, r) => { const t = r(), h = k * 2.094, a = t * 25, R = 0.3; g.p = cloud(r, [Math.sin(a + h) * R, 3.6 - t * 5, Math.sin(2 * (a + h)) * R * 0.55], 0.075); g.path = t; g.shade = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(2 * (a + h))); g.size = 0.75; const f = Math.max(0, t - 0.25); g.a = [(k - 1) * 0.5 + (k - 1) * f * 3 + gauss(r) * f * 0.4, 3.6 - t * 3.9 + Math.sin(t * 9 + k) * 0.2, gauss(r) * f * 0.4] }
  return new Grains(n, rng(83)).add(0.28, 0, s(0)).add(0.28, 1, s(1)).add(0.28, 2, s(2)).add(1, 3, (g, _u, r) => { const q = r(); g.p = ball(r, [0, -1.95, 0], 0.08 + 0.55 * q * q); g.a = [g.p[0] * 1.6, g.p[1] - 4, g.p[2]]; g.shade = 0.35 + 0.65 * (1 - q); g.size = 0.9 }).done()
}
/** A seed and everything folded in it. 0 earth line, 1 seed, 2 roots, 3 stem, 4 leaves, 5 bloom. Alt: still inside. */
const sown: Builder = n => {
  const seed: V3 = [0, -1.1, 0], back = (f: Put): Put => (g, u, r) => { f(g, u, r); g.a = cloud(r, seed, 0.07) }
  const roots = some(26, 84, r => { const a = r() * 6.28, l = 0.5 + r() * 1.1; return curve([seed, [Math.cos(a) * l * 0.25, -1.5, Math.sin(a) * l * 0.25], [Math.cos(a) * l * 0.7, -1.7 - l * 0.4, Math.sin(a) * l * 0.7]]) })
  const stem = curve([seed, [0.05, -0.2, 0], [-0.06, 0.9, 0.05], [0.04, 2, 0]]), leaf: Put = (g, u, r) => { const i = Math.floor(u * 6), t = r(), a = i * 2.4, l = 1.05 - i * 0.1, w = Math.sin(t * 3.14) * 0.2 * (r() * 2 - 1), b = stem(0.42 + i * 0.09); g.p = [b[0] + Math.cos(a) * t * l - Math.sin(a) * w, b[1] + Math.sin(t * 2.4) * 0.35, b[2] + Math.sin(a) * t * l + Math.cos(a) * w]; g.shade = 0.35 + 0.5 * Math.abs(w) * 5; g.size = 0.8 }
  const bloom: Put = (g, u, r) => { const k = Math.floor(u * 9), a = k / 9 * 6.283, t = r(), w = Math.sin(t * 3.14) * 0.16 * (r() * 2 - 1); g.p = [0.04 + Math.cos(a) * t * 0.62 - Math.sin(a) * w, 2.05 + Math.sin(a) * t * 0.62 + Math.cos(a) * w, 0.1 + t * 0.2]; g.shade = 0.5 + 0.5 * t; g.size = 0.85 }
  return new Grains(n, rng(85)).add(0.2, 0, (g, _u, r) => { const x = gauss(r) * 2.6, z = gauss(r) * 1.6; g.p = [x, -0.35 + Math.sin(x * 1.4) * 0.07 - r() * r() * 0.5, z]; g.shade = 0.25 + r() * 0.3; g.size = 0.7 }).add(0.08, 1, (g, _u, r) => { const b = ball(r, [0, 0, 0], 1); g.p = [b[0] * 0.15, seed[1] + b[1] * 0.2, b[2] * 0.13]; g.shade = 0.9 }).add(0.16, 2, back(threads(roots, 0.012, 0.7))).add(0.12, 3, back(threads([stem], 0.03, 0.8))).add(0.24, 4, back(leaf)).add(1, 5, back(bloom)).done()
}
/** Stars (alt) that find their places in a lattice. */
const settle: Builder = n => new Grains(n, rng(86)).add(1, 0, (g, u, r) => { const k = 3.2, i = (Math.floor(r() * 13) - 6) * k, j = (Math.floor(r() * 9) - 4) * k, l = -Math.floor(r() * 9) * k; const q: V3 = [i, j, l]; if (u > 0.3) q[Math.floor(r() * 3)] += r() * k; g.p = cloud(r, q, 0.02); g.shade = u > 0.3 ? 0.35 : 1; g.size = u > 0.3 ? 0.9 : 2.6; g.a = [gauss(r) * 24, gauss(r) * 15, -r() * 40] }).done()

/** A daydream and a bridge. 0 the daydream (alt: gone elsewhere), 1..6 spans of the bridge (alt: not yet laid). */
const fancy: Builder = n => {
  const G = new Grains(n, rng(87)).add(0.24, 0, (g, _u, r) => { const a = r() * 6.283, b = r() * 6.283, R = 1.6 + Math.sin(a * 3 + b) * 0.5; g.p = [Math.cos(a) * (R + 0.6 * Math.cos(b)) * 1.3, 1.6 + 0.6 * Math.sin(b) + Math.sin(a * 2) * 0.6, Math.sin(a) * (R + 0.6 * Math.cos(b))]; g.a = [g.p[0] * 0.5 + 2.4 * Math.sin(a * 2), 2 + Math.cos(b * 2 + a) * 1.2, g.p[2] * 1.4]; g.shade = 0.3 + 0.4 * r(); g.size = 1.1; g.path = a / 6.283 })
  for (let k = 0; k < 6; k++) { const x0 = -4.5 + k * 1.5, x1 = x0 + 1.5, y = (x: number) => 1.15 - (x / 4.5) ** 2 * 1.5, L: C[] = []; for (const z of [-0.6, 0.6]) { L.push(line([x0, 0.95, z], [x1, 0.95, z]), t => { const x = mix(x0, x1, t); return [x, y(x) - 0.5, z] }); for (let i = 0; i < 4; i++) { const x = x0 + i * 0.375; L.push(line([x, 0.95, z], [x, y(x) - 0.5, z])) } } for (let i = 0; i < 6; i++) { const x = x0 + i * 0.25; L.push(line([x, 0.95, -0.6], [x, 0.95, 0.6])) }
    const f = threads(L, 0.013, 0.8); G.add(0.127, k + 1, (g, u, r) => { f(g, u, r); g.a = [g.p[0] + gauss(r) * 0.3, g.p[1] - 3 - r() * 2, g.p[2] + gauss(r) * 0.3] }) }
  return G.done()
}
/** A battleship, followed back to where it came from. 0 the ship (alt: its plates), 1 ore, 2 the drawing, 3 an assembly, 4 one person, 5 what floats and why. */
const warship: Builder = n => {
  const B: [V3, V3, number][] = [[[0, 0, 0], [4.4, 0.42, 0.62], 6], [[0.2, 0.62, 0], [2.4, 0.24, 0.5], 3], [[0.1, 1.15, 0], [0.75, 0.34, 0.36], 2], [[0.1, 1.75, 0], [0.32, 0.36, 0.22], 1.2], [[-1.35, 1.2, 0], [0.24, 0.5, 0.22], 1], [[1.5, 1.2, 0], [0.24, 0.45, 0.22], 1], [[2.7, 0.62, 0], [0.42, 0.18, 0.36], 1], [[-2.7, 0.62, 0], [0.42, 0.18, 0.36], 1], [[3.6, 0.72, 0.12], [0.75, 0.035, 0.035], 0.4], [[3.6, 0.72, -0.12], [0.75, 0.035, 0.035], 0.4], [[-3.6, 0.72, 0.12], [0.75, 0.035, 0.035], 0.4], [[-3.6, 0.72, -0.12], [0.75, 0.035, 0.035], 0.4], [[0.1, 2.8, 0], [0.03, 0.75, 0.03], 0.3]]
  const T = B.reduce((a, b) => a + b[2], 0), S = B.map(b => slab(b[0], b[1])), L = B.slice(0, 9).flatMap(b => edges(b[0], b[1])), hull: Put = (g, _u, r) => { let k = r() * T, i = 0; while ((k -= B[i][2]) > 0) i++; S[i](g, 0, r); if (i === 0) { const t = Math.abs(g.p[0]) / 4.4, s = t > 0.62 ? 1 - ((t - 0.62) / 0.38) ** 2 : 1; g.p[2] *= s; g.p[1] = g.p[1] * (g.p[1] < 0 ? 0.6 + 0.6 * s : 1) + t * t * 0.14 } }
  const lumps = Array.from({ length: 16 }, (_, i): [V3, number] => { const a = i * 2.4, R = Math.sqrt(i) * 0.62; return [[Math.cos(a) * R * 1.3, -0.3 + Math.max(0, 1.3 - R * 0.6) * (i % 2), Math.sin(a) * R * 0.6], 0.35 + (i % 5) * 0.09] })
  const crowd = Array.from({ length: 34 }, (_, i) => { const row = Math.floor(i / 9), a = ((i % 9) - 4 + row * 0.3) * 0.26, R = 3 + row * 0.8; return person([Math.sin(a) * R * 1.35, -0.9 + row * 0.5, 1.6 - Math.cos(a) * R], 0.3, -a) })
  return new Grains(n, rng(88))
    .add(0.3, 0, (g, u, r) => { hull(g, u, r); const c: V3 = [Math.round(g.p[0] * 1.3) / 1.3, Math.round(g.p[1] * 2) / 2, Math.sign(g.p[2]) * 0.5]; g.a = [g.p[0] + c[0] * 0.35, g.p[1] * 1.3 + c[1] * 1.1 - 0.4, g.p[2] + c[2] * 2.8 + Math.sin(c[0] * 7) * 0.5] })
    .add(0.12, 1, (g, _u, r) => { const [c, R] = lumps[Math.floor(r() * 16) % 16], b = ball(r, [0, 0, 0], 1), l = Math.hypot(...b) || 1, d: V3 = [b[0] / l, b[1] / l, b[2] / l], k = R * (0.85 + 0.2 * Math.sin(d[0] * 5 + c[0] * 9) * Math.cos(d[1] * 6)); g.p = [c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k]; g.shade = 0.15 + 0.7 * Math.max(0, d[1] * 0.6 - d[0] * 0.4 + d[2] * 0.4); g.size = 0.85 })
    .add(0.13, 2, threads([...L, ...Array.from({ length: 13 }, (_, i) => line([-5 + i * 0.83, -1, -0.8], [-5 + i * 0.83, 3, -0.8])), ...Array.from({ length: 6 }, (_, i) => line([-5, -1 + i * 0.8, -0.8], [5, -1 + i * 0.8, -0.8]))], 0.009, 0.7))
    .add(0.16, 3, (g, u, r) => crowd[Math.floor(r() * 34) % 34](g, u, r)).add(0.09, 4, person([0, -1.7, 0.6], 0.82))
    .add(1, 5, (g, u, r) => { if (u < 0.4) { slab([0, 0.45, 0], [0.9, 0.55, 0.7])(g, 0, r); g.shade *= 0.9 } else if (u < 0.55) threads(edges([0, -0.55, 0], [0.9, 0.42, 0.7]), 0.01, 0.9)(g, r(), r); else { const x = (r() * 2 - 1) * 5, z = (r() * 2 - 1) * 2.4; g.p = [x, -0.1 + Math.sin(x * 2 + z) * 0.05, z]; g.shade = 0.35; g.size = 0.9 } }).done()
}
export default { plans, motor, rotor, braid, sown, settle, fancy, warship } as Record<string, Builder>
