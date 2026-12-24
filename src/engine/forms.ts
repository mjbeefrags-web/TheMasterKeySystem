import { NERVE_POINTS } from './points'
import { Grains, ball, clamp, cloud, curve, gauss, mix, mix3, noise, rng, type FormData, type Grain } from './grains'
import { land } from '../world/land'
import { wood } from '../world/wood'
import { armDown, armUp, blend, bust, bustBox, figure, figureBox, limb, onSurface, torso, type Sdf } from './sdf'
import type { V3 } from './types'

type Rnd = () => number
export type Builder = (n: number) => FormData

/** Soft key light from the upper left: this is what makes stipple read as volume. */
export const lit = (n: V3, ambient = 0.16) => ambient + (1 - ambient) * Math.pow(clamp(n[0] * -0.55 + n[1] * 0.5 + n[2] * 0.62), 1.25)
export const turnY = (p: V3, a: number): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)]
export const surface = (f: Sdf, box: [V3, V3], turn = 0, scale = 1, shift: V3 = [0, 0, 0]) => (g: Grain, _u: number, r: Rnd) => {
  const s = onSurface(f, box, r), p = turnY(s.p, turn)
  g.p = [p[0] * scale + shift[0], p[1] * scale + shift[1], p[2] * scale + shift[2]]
  g.shade = lit(turnY(s.n, turn)); g.size = 0.8
}

// ---------------------------------------------------------------- shared
/** One light in the dark. Groups: 0 dust, 1 the light. */
const dark: Builder = n => new Grains(n, rng(1))
  .add(0.12, 1, (g, _u, r) => { const s = r(); g.p = cloud(r, [0, 0, 0], 0.035 + 0.3 * s * s * s); g.shade = 0.12 + 0.6 * (1 - s); g.size = 0.8 })
  .add(1, 0, (g, _u, r) => { g.p = [gauss(r) * 5, gauss(r) * 3.6, gauss(r) * 5 - 2]; g.shade = 0.25 + r() * 0.5; g.size = 0.8 }).done()

// ---------------------------------------------------------------- Part 1
/** Head with an inner light. 0 shell, 1 light, 2 thoughts (alt: gathered into orbits), 3 dust. Alt pose of the shell is the dark. */
const HEAD_TURN = -1.02
const head: Builder = n => {
  const shell = surface(bust, bustBox, HEAD_TURN)
  return new Grains(n, rng(2))
    .add(0.72, 0, (g, u, r) => { shell(g, u, r); g.a = [gauss(r) * 5, gauss(r) * 3.6, gauss(r) * 5 - 2] })
    .add(0.06, 1, (g, _u, r) => { g.p = cloud(r, [0.02, 0.42, 0], 0.1); g.size = 1.1 })
    .add(0.14, 2, (g, u, r) => {
      g.p = ball(r, [0.03, 0.42, 0], 0.62)
      const ring = Math.floor(u * 5), a = r() * 6.2832, R = 0.18 + ring * 0.1, tilt = ring * 0.62
      const x = Math.cos(a) * R, z = Math.sin(a) * R
      g.a = [0.03 + x, 0.42 + z * Math.sin(tilt) + gauss(r) * 0.006, z * Math.cos(tilt)]; g.path = a / 6.2832; g.size = 0.75
    })
    .add(1, 3, (g, _u, r) => { g.p = [gauss(r) * 6, gauss(r) * 4, gauss(r) * 5 - 5]; g.shade = 0.3; g.size = 0.7 }).done()
}

/** Ground that takes the shape of the predominant thought. 0 land, 1 figure, 2 sky, 3 trees. Pose: settled country; alt: broken country. */
const terrain: Builder = n => {
  const soft = (x: number, z: number) => noise(x * 0.32, z * 0.32) * 0.75 + noise(x * 0.9, z * 0.9, 4) * 0.13
  const harsh = (x: number, z: number) => { const v = Math.abs(noise(x * 0.75, z * 0.75, 9)); return (1 - v) ** 3 * 1.9 - 0.7 + Math.abs(noise(x * 2.1, z * 2.1, 2)) * 0.4 }
  const flat = (x: number, z: number) => clamp(Math.hypot(x, z - 0.4) * 0.7 - 0.25)
  const slope = (f: typeof soft, x: number, z: number) => { const e = 0.05; const dx = f(x + e, z) - f(x - e, z), dz = f(x, z + e) - f(x, z - e); return clamp(0.5 - dx * 3.4 + dz * 0.8, 0.08, 1) }
  const man = surface(figure, figureBox, 0, 0.2, [0, 0.36, 0.4])
  const trees: V3[] = []; const tr = rng(77)
  while (trees.length < 46) { const x = (tr() - 0.5) * 12, z = -tr() * 8 + 1.2; if (Math.hypot(x, z - 0.4) > 1.5) trees.push([x, soft(x, z) * flat(x, z) - 0.1, z]) }
  return new Grains(n, rng(3))
    .add(0.6, 0, (g, _u, r) => {
      const z = 2.4 - 8 * Math.pow(r(), 0.8), x = (r() - 0.5) * (7 + (2.4 - z) * 0.95), k = flat(x, z)
      g.p = [x, soft(x, z) * k - 0.1, z]; g.a = [x, harsh(x, z) * k - 0.1, z]
      g.shade = slope(soft, x, z) * 0.9; g.size = 0.85
    })
    .add(0.05, 1, (g, u, r) => { man(g, u, r); g.size = 0.5; g.shade = 0.4 + g.shade * 0.6 })
    .add(0.22, 3, (g, u, r) => {
      const t = trees[Math.floor(u * trees.length) % trees.length], h = 0.55 + ((t[0] * 7.3) % 1 + 1) % 1 * 0.4
      if (r() < 0.12) { const y = r() * h * 0.5; g.p = [t[0], t[1] + y, t[2]]; g.shade = 0.35 }
      else { const c = ball(r, [0, 0, 0], h * 0.34); g.p = [t[0] + c[0], t[1] + h * 0.72 + c[1] * 1.15, t[2] + c[2]]; g.shade = clamp(0.45 - c[0] * 1.6 + c[1] * 1.2, 0.12, 1) }
      const y = Math.pow(r(), 0.7) * h, side = Math.sin(y * 19 + t[0] * 9) * 0.09 * (y / h); g.a = [t[0] + side, harsh(t[0], t[2]) * flat(t[0], t[2]) - 0.1 + y, t[2]]; g.size = 0.75
    })
    .add(1, 2, (g, _u, r) => { const x = (r() - 0.5) * 20, y = 0.9 + r() * 5; g.p = [x, y, -9 - r() * 3]; g.a = [x + 1.4, y - 1 + noise(x, y) * 0.8, -9]; g.shade = 0.2 + r() * 0.8; g.size = 0.9 }).done()
}

/** What grows in the wood; the trunks themselves are solid. 0 leaves (alt: fallen), 1 grass. */
const grove: Builder = n => {
  const { tips } = wood()
  return new Grains(n, rng(202))
    .add(0.8, 0, (g, u, r) => { const t = tips[Math.floor(u * tips.length) % tips.length], c = ball(r, [0, 0, 0], t.s * 1.25); g.p = [t.p[0] + c[0] * 1.25, t.p[1] + c[1] * 0.7, t.p[2] + c[2] * 1.25]; const x = t.root[0] + gauss(r) * 2.2, z = t.root[2] + gauss(r) * 2.2; g.a = [x, land(x, z) + 0.05, z]; g.shade = clamp(0.45 - c[0] * 0.5 + c[1] * 0.9, 0.1, 1); g.size = 1.2 + r() * 0.8 })
    .add(1, 1, (g, _u, r) => { const x = (r() < 0.5 ? -1 : 1) * (1 + Math.pow(r(), 1.7) * 18), z = 17 - r() * 62, b = land(x, z), h = r() * r() * 0.55; g.p = [x + h * 0.2, b + h, z]; g.a = [x + h * 0.7, b + h * 0.25, z]; g.shade = 0.3 + h * 1.3; g.size = 0.9 }).done()
}

/** A small country: hill, house, trees. Shared by the world within and the world without. */
function country(r: Rnd): { p: V3; shade: number; window?: boolean } {
  const k = r(), hill = (x: number, z: number) => 0.34 * Math.exp(-(x * x + z * z) * 0.75) + noise(x * 1.7, z * 1.7) * 0.05
  if (k < 0.42) {
    const a = r() * 6.2832, d = 1.18 * Math.sqrt(r()), x = Math.cos(a) * d, z = Math.sin(a) * d
    return { p: [x, hill(x, z), z], shade: clamp(0.55 - x * 0.45 + z * 0.2, 0.12, 1) }
  }
  if (k < 0.66) { // house
    const w = 0.24, h = 0.24, d = 0.17, b = hill(0, 0) - 0.02, f = r()
    if (f < 0.09) return { p: [(r() < 0.5 ? -0.11 : 0.11) + (r() - 0.5) * 0.07, b + 0.13 + (r() - 0.5) * 0.09, d + 0.005], shade: 1, window: true }
    if (f < 0.4) return { p: [(r() - 0.5) * 2 * w, b + r() * h, d], shade: 0.55 }
    if (f < 0.58) return { p: [-w, b + r() * h, (r() - 0.5) * 2 * d], shade: 0.8 }
    if (f < 0.66) return { p: [w, b + r() * h, (r() - 0.5) * 2 * d], shade: 0.2 }
    if (f < 0.72) { return { p: [0.13 + (r() - 0.5) * 0.06, b + h + 0.12 + r() * 0.16, (r() - 0.5) * 0.06], shade: 0.5 } }
    const t = r(), side = r() < 0.6 ? 1 : -1
    return { p: [(r() - 0.5) * 2 * (w + 0.05), b + h + 0.2 * (1 - t), side * t * (d + 0.05)], shade: side > 0 ? 0.95 : 0.4 }
  }
  const T: V3[] = [[-0.62, 0.62, 0.1], [-0.82, 0.46, 0.36], [0.6, 0.55, -0.1], [0.84, 0.42, 0.25], [-0.36, 0.42, -0.6], [0.36, 0.5, -0.62]]
  const t = T[Math.floor(r() * T.length)], b = hill(t[0], t[2])
  if (r() < 0.1) return { p: [t[0], b + r() * t[1] * 0.5, t[2]], shade: 0.35 }
  const c = ball(r, [0, 0, 0], t[1] * 0.33)
  return { p: [t[0] + c[0], b + t[1] * 0.72 + c[1] * 1.2, t[2] + c[2]], shade: clamp(0.5 - c[0] * 2.2 + c[1] * 1.8, 0.1, 1) }
}
/** The same country, out of tune: slabs sheared and thrown apart. */
const discord = (p: V3, r: Rnd): V3 => {
  const q: V3 = [Math.floor(p[0] * 4), Math.floor(p[1] * 4), Math.floor(p[2] * 4)]
  const j = (s: number) => noise(q[0] * 1.37 + s, q[1] * 1.91, q[2] * 1.13 + s)
  return [p[0] * 1.05 + j(1.5) * 0.62 + gauss(r) * 0.025, Math.max(0.0, p[1] + j(7.5) * 0.5 + 0.1), p[2] + j(13.5) * 0.6]
}
/** 0 within, 1 without (its reflection), 2 waterline, 3 head around the inner world. Alt pose: discord. */
const island: Builder = n => new Grains(n, rng(4))
  .add(0.36, 0, (g, _u, r) => { const c = country(r); g.p = [c.p[0], c.p[1] + 0.1, c.p[2]]; const d = discord(c.p, r); g.a = [d[0], d[1] + 0.1, d[2]]; g.shade = c.shade; g.size = c.window ? 1.5 : 0.75 })
  .add(0.36, 1, (g, _u, r) => { const c = country(r); g.p = [c.p[0], -c.p[1] - 0.12, c.p[2]]; const d = discord(c.p, r); g.a = [d[0], -d[1] - 0.12, d[2]]; g.shade = c.shade * 0.85; g.size = c.window ? 1.4 : 0.75 })
  .add(0.05, 2, (g, _u, r) => { g.p = [(r() - 0.5) * 8, 0, (r() - 0.5) * 2.5]; g.shade = 0.6 * r(); g.size = 0.7 })
  .add(1, 3, (g, u, r) => { do { surface(bust, bustBox, HEAD_TURN, 1.75, [0.05, 0.62, 0])(g, u, r) } while (g.p[1] < 0.02); g.shade = 0.25 + g.shade * 0.6; g.size = 0.6 }).done()

/** Figure with two centres. 0 body, 1 brain, 2 solar plexus, 3 outward lines, 4 inward/universal lines. */
const PLEXUS: V3 = [0, 0.66, 0.02], BRAIN: V3 = [0, 2.03, 0.02]
const minds: Builder = n => {
  const body = surface(figure, figureBox, -0.35), rr = rng(51)
  const out = Array.from({ length: 34 }, () => { const a = (rr() - 0.5) * 2.7 + 1.57, l = 1.5 + rr() * 1.3; return [Math.cos(a) * l, Math.sin(a) * l * 0.75, (rr() - 0.5) * 1.6] as V3 })
  const inn = Array.from({ length: 46 }, () => { const a = rr() * 6.2832; return [Math.cos(a) * 3, Math.sin(a) * 2.1 + 0.2, (rr() - 0.5) * 2.4] as V3 })
  return new Grains(n, rng(5))
    .add(0.5, 0, body)
    .add(0.07, 1, (g, _u, r) => { g.p = cloud(r, BRAIN, [0.075, 0.075, 0.09]); g.size = 0.9 })
    .add(0.07, 2, (g, _u, r) => { g.p = cloud(r, PLEXUS, 0.085); g.size = 0.9 })
    .add(0.14, 3, (g, u, r) => { const d = out[Math.floor(u * out.length) % out.length], t = r(); g.p = [BRAIN[0] + d[0] * t, BRAIN[1] + d[1] * t, d[2] * t]; g.path = 1 - t; g.shade = 1 - t * 0.7; g.size = 0.75 })
    .add(1, 4, (g, u, r) => { const d = inn[Math.floor(u * inn.length) % inn.length], t = Math.sqrt(r()), w = Math.sin(t * 7 + d[0] * 3) * 0.13 * t; g.p = [PLEXUS[0] + d[0] * t - w * d[1] * 0.4, PLEXUS[1] + d[1] * t + w * d[0] * 0.4, d[2] * t]; g.path = 1 - t; g.shade = 0.9 - t * 0.6; g.size = 0.75 }).done()
}

/** Many heads, one field. 0 heads, 1 their lights, 2 threads, 3 canopy. */
const many: Builder = n => {
  const r0 = rng(61), H: { c: V3; s: number; t: number }[] = [{ c: [0, 0, 0], s: 0.62, t: -0.6 }]
  for (let row = 1; row < 6; row++) for (let k = 0; k <= row + 1; k++) H.push({ c: [(k - (row + 1) / 2) * 1.75 + (r0() - 0.5) * 0.4, (r0() - 0.5) * 0.14, -row * 1.7 + (r0() - 0.5) * 0.4], s: 0.5 + r0() * 0.08, t: (r0() - 0.5) * 1.6 })
  const top = (c: V3): V3 => [c[0] * 0.55, 3.1 + noise(c[0], c[2]) * 0.3, c[2] * 0.62 - 1.2]
  const pick = (u: number) => H[Math.floor(u * H.length) % H.length]
  return new Grains(n, rng(6))
    .add(0.62, 0, (g, u, r) => { const h = u < 0.12 ? H[0] : pick(u * 7.919 % 1); surface(bust, bustBox, h.t, h.s, h.c)(g, u, r); g.size = 0.62 })
    .add(0.06, 1, (g, u, r) => { const h = pick(u); g.p = cloud(r, [h.c[0], h.c[1] + 0.2, h.c[2]], 0.045); g.size = 0.9 })
    .add(0.16, 2, (g, u, r) => { const h = pick(u), t = r(), b = top(h.c), a: V3 = [h.c[0], h.c[1] + 0.2, h.c[2]]; g.p = mix3(a, b, t); g.p[0] += Math.sin(t * 3.14) * noise(h.c[0], 3) * 0.5; g.path = t; g.shade = 0.35 + 0.5 * t; g.size = 0.7 })
    .add(1, 3, (g, _u, r) => { const x = gauss(r) * 2.6, z = gauss(r) * 2.4 - 3.8; g.p = [x, 3.1 + noise(x * 0.8, z * 0.8) * 0.45 + gauss(r) * 0.05, z]; g.shade = 0.35 + r() * 0.6; g.size = 0.85 }).done()
}

/** A door in the dark. 0 frame, 1 leaf (alt: open), 2 light beyond, 3 light on the floor, 4 light through the keyhole. */
/** Measured from the hinge. */
const inKeyhole = (x: number, y: number, m = 0) => Math.hypot(x - 1.62, y) < 0.07 + m || (y < 0 && y > -0.21 - m && Math.abs(x - 1.62) < 0.025 - y * 0.12 + m)
const door: Builder = n => new Grains(n, rng(7))
  .add(0.16, 0, (g, _u, r) => {
    const k = r(), d = (r() - 0.5) * 0.24, w = r() * 0.13
    g.p = k < 0.4 ? [-0.9 - w, r() * 3.6 - 1.8, d] : k < 0.8 ? [0.9 + w, r() * 3.6 - 1.8, d] : [(r() - 0.5) * 2.06, 1.8 + w, d]
    g.shade = 0.35 + r() * 0.4; g.size = 0.75
  })
  .add(0.34, 1, (g, _u, r) => {
    const th = 1.9; let x = 0, y = 0
    do { x = r() * 1.8; y = r() * 3.6 - 1.8 } while (inKeyhole(x, y, 0.03))
    const du = (0.5 - Math.abs(((x / 0.9) % 1) - 0.5)) * 0.9, dv = (0.5 - Math.abs((((y + 1.8) / 1.2) % 1) - 0.5)) * 1.2, d = Math.min(du, dv)
    const plate = Math.abs(x - 1.62) < 0.13 && Math.abs(y + 0.07) < 0.26
    g.p = [-0.9 + x, y, 0]; g.a = [-0.9 + Math.cos(th) * x, y, Math.sin(th) * x]
    g.shade = plate ? 0.95 : d > 0.13 && d < 0.165 ? 0.9 : d >= 0.165 ? 0.3 : 0.2; g.size = 0.7
  })
  .add(0.34, 2, (g, _u, r) => { const x = (r() - 0.5) * 1.8, y = r() * 3.6 - 1.8; g.p = [x, y, -0.3 - r() * 0.4]; g.a = [x * 1.5, y * 1.2, -0.5 - r() * 5]; g.shade = 0.6 + r() * 0.4; g.size = 1.15 })
  .add(0.3, 4, (g, _u, r) => {
    let x = 0, y = 0; do { x = 1.5 + r() * 0.24; y = r() * 0.3 - 0.22 } while (!inKeyhole(x, y))
    const t = r() < 0.4 ? 0 : Math.pow(r(), 1.6), k = 1 + t * 5
    g.p = [0.72 + (x - 1.62) * k + t * 0.7, (y + 0.05) * k - 0.05 - t * 1.75, t * 3.4]; g.a = [...g.p]; g.shade = t === 0 ? 1 : 0.55 * Math.pow(1 - t, 1.3) + 0.03; g.size = t === 0 ? 0.8 : 0.7
  })
  .add(1, 3, (g, _u, r) => { const t = Math.sqrt(r()), x = (r() - 0.5) * 2; g.p = [x * 0.9, -1.8, 0.05 + t * 0.1]; g.a = [x * (0.9 + t * 1.5), -1.8 + gauss(r) * 0.01, t * 3.6]; g.shade = 1 - t * 0.85; g.size = 0.85 }).done()

// ---------------------------------------------------------------- Part 2
/** Radius of the ice at a height and angle. The mesh in the stage uses this too. */
const PROFILE: [number, number][] = [[1.3, 0], [1.12, 0.2], [0.7, 0.46], [0.36, 0.95], [0, 1.24], [-0.6, 1.75], [-1.4, 2.1], [-2.4, 1.85], [-3.4, 1.15], [-4.2, 0.45], [-4.6, 0]]
export function iceRadius(y: number, a: number) {
  let R = 0
  for (let i = 0; i < PROFILE.length - 1; i++) { const [y0, r0] = PROFILE[i], [y1, r1] = PROFILE[i + 1]; if (y <= y0 && y >= y1) { R = mix(r0, r1, (y0 - y) / (y0 - y1)); break } }
  return R * (1 + 0.42 * noise(Math.cos(a) * 1.5 + 5, y * 0.75, Math.sin(a) * 1.5) + 0.12 * noise(Math.cos(a) * 3.4, y * 1.9, Math.sin(a) * 3.4))
}
/** 0 peak, 1 mass below, 2 network, 3 nodes, 4 drifting motes. */
const iceberg: Builder = n => {
  const r0 = rng(81), N: V3[] = []
  while (N.length < 110) { const y = -0.35 - r0() * 3.7, a = r0() * 6.2832, R = iceRadius(y, a) * 0.86 * Math.sqrt(r0()); N.push([Math.cos(a) * R, y, Math.sin(a) * R]) }
  const E: [V3, V3][] = []
  N.forEach((p, i) => N.map((q, j) => ({ j, d: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) })).filter(e => e.j !== i).sort((x, y) => x.d - y.d).slice(0, 3).forEach(e => { if (e.j > i || r0() < 0.4) E.push(p[1] > N[e.j][1] ? [p, N[e.j]] : [N[e.j], p]) }))
  const skin = (hi: number, lo: number) => (g: Grain, _u: number, r: Rnd) => {
    const y = mix(lo, hi, r()), a = r() * 6.2832, R = iceRadius(y, a), e = 0.08
    const da = iceRadius(y, a + e) - iceRadius(y, a - e)
    g.p = [Math.cos(a) * R, y, Math.sin(a) * R]; g.shade = clamp(0.45 - Math.cos(a) * 0.45 - da * 1.6, 0.06, 1); g.size = 0.7
  }
  return new Grains(n, rng(8))
    .add(0.12, 0, skin(1.28, 0.02))
    .add(0.32, 1, skin(-0.02, -4.55))
    .add(0.3, 2, (g, u, r) => { const e = E[Math.floor(u * E.length) % E.length], t = r(); g.p = cloud(r, mix3(e[0], e[1], t), 0.008); g.path = clamp(-mix(e[0][1], e[1][1], t) / 4.2); g.shade = 0.7; g.size = 0.7 })
    .add(0.08, 3, (g, u, r) => { const p = N[Math.floor(u * N.length) % N.length]; g.p = cloud(r, p, 0.035); g.path = clamp(-p[1] / 4.2); g.size = 1 })
    .add(1, 4, (g, _u, r) => { g.p = [(r() - 0.5) * 16, -0.1 - r() * 8, (r() - 0.5) * 12 - 1]; g.shade = 0.15 + r() * 0.35; g.size = 0.8 }).done()
}

/** Voluntary and vital. 0 body, 1 right arm (alt: raised), 2 heart, 3 circulation, 4 motes. */
const vital: Builder = n => {
  const H: V3 = [0.09, 1.02, 0.08]
  const routes = [[H, [0, 1.45, 0], [0, 2.1, 0]], [H, [0.36, 1.27, 0], [0.7, 0.5, 0], [0.88, -0.35, 0.12]], [H, [-0.36, 1.27, 0]], [H, [0, 0.4, 0], [0.18, -0.2, 0], [0.25, -1.1, 0], [0.27, -2.15, 0]], [H, [0, 0.4, 0], [-0.18, -0.2, 0], [-0.25, -1.1, 0], [-0.27, -2.15, 0]]].map(p => curve(p as V3[]))
  const down = blend(0.1, armDown(-1)), up = blend(0.1, armUp(-1))
  return new Grains(n, rng(9))
    .add(0.48, 0, surface(blend(0.12, torso, armDown(1)), figureBox))
    .add(0.09, 1, (g, u, r) => {
      surface(down, [[-1.1, -0.65, -0.3], [-0.3, 1.5, 0.35]])(g, u, r)
      const s = onSurface(up, [[-1.05, 1.05, -0.3], [-0.3, 3, 0.35]], r); g.a = s.p
    })
    .add(0.08, 2, (g, _u, r) => { const c = ball(r, [0, 0, 0], 0.13); g.p = [H[0] + c[0], H[1] + c[1] * 1.15, H[2] + c[2]]; g.a = [H[0] + c[0] * 1.35, H[1] + c[1] * 1.5, H[2] + c[2] * 1.35]; g.size = 0.9 })
    .add(0.18, 3, (g, u, r) => { const c = routes[Math.floor(u * routes.length) % routes.length], t = r(); g.p = cloud(r, c(t), 0.012); g.path = t; g.shade = 0.75; g.size = 0.75 })
    .add(1, 4, (g, _u, r) => { g.p = [(r() - 0.5) * 14, (r() - 0.5) * 10, (r() - 0.5) * 8 - 3]; g.shade = 0.15 + r() * 0.3; g.size = 0.8 }).done()
}

/** The watchman at the gate. 0 arch and threshold, 1 watchman, 2 suggestions passing, 3 what is built below (alt: fallen), 4 suggestions turned away. */
const gate: Builder = n => {
  const through = curve([[0.2, 3.4, -5], [0, 1.6, -1.6], [0, 0.75, 0], [0, 0.1, 0.9], [0, -0.9, 0.7], [0, -1.5, 0.2]])
  const away = curve([[-0.4, 3.4, -5], [0, 1.7, -1.6], [0.3, 1, -0.4], [1.7, 1.4, -0.7], [3.6, 2.4, -2]])
  return new Grains(n, rng(10))
    .add(0.24, 0, (g, _u, r) => {
      const k = r(), d = (r() - 0.5) * 0.5
      if (k < 0.5) { const s = r() < 0.5 ? -1 : 1, y = r() * 1.5, b = Math.abs(((y / 0.25) % 1) - 0.5) > 0.42; g.p = [s * (0.8 + r() * 0.34), y, d]; g.shade = (b ? 0.2 : 0.75) * (s < 0 ? 1 : 0.6) }
      else if (k < 0.78) { const a = r() * 3.1416, R = 0.8 + r() * 0.34, b = Math.abs(((a / 0.262) % 1) - 0.5) > 0.42; g.p = [Math.cos(a) * R, 1.5 + Math.sin(a) * R, d]; g.shade = (b ? 0.2 : 0.8) * (1 - 0.3 * Math.cos(a)) * 0.8 }
      else { const x = gauss(r) * 2.4; g.p = [x, 0, (r() - 0.5) * 1.8]; g.shade = 0.4 * r() + 0.1 }
      g.size = 0.7
    })
    .add(0.09, 1, (g, u, r) => { surface(figure, figureBox, 0.25, 0.27, [0.46, 0.64, 0.45])(g, u, r); g.size = 0.55; g.shade = 0.35 + 0.65 * g.shade })
    .add(0.16, 2, (g, _u, r) => { const t = r(); g.p = cloud(r, through(t), 0.05 + 0.25 * (1 - t) ** 2); g.path = t; g.shade = 0.5; g.size = 0.95 })
    .add(0.08, 4, (g, _u, r) => { const t = r(); g.p = cloud(r, away(t), 0.06 + 0.15 * t); g.path = t; g.shade = 0.5; g.size = 0.9 })
    .add(1, 3, (g, _u, r) => {
      const k = r(); let p: V3, s = 0.6
      if (k < 0.6) { const c = Math.floor(r() * 6), x = -1.5 + c * 0.6, a = r() * 6.2832; p = [x + Math.cos(a) * 0.12, -1.85 - r() * 1.35, Math.sin(a) * 0.12]; s = clamp(0.5 - Math.cos(a) * 0.5, 0.1, 1) }
      else if (k < 0.72) { p = [(r() - 0.5) * 3.7, -1.72 - r() * 0.13, (r() - 0.5) * 0.6]; s = 0.85 }
      else if (k < 0.86) { const t = r(); p = [(r() - 0.5) * 3.7 * (1 - t), -1.72 + t * 0.55, 0.28 - r() * 0.05]; s = 0.4 + 0.4 * r() }
      else { const st = Math.floor(r() * 3); p = [(r() - 0.5) * (3.7 + st * 0.3), -3.2 - st * 0.1, 0.35 + st * 0.12 - r() * 0.9]; s = 0.7 - st * 0.12 }
      g.p = p; g.shade = s; g.size = 0.7
      const q = Math.floor(p[0] * 2.5), v = Math.floor(p[1] * 3)
      const tilt = noise(q * 1.7, v * 1.3, 3) * 1.6, fall = -3.35 + (p[1] + 3.2) * 0.32 + Math.abs(noise(q * 2.3, v)) * 0.25
      const dx = p[0] - q / 2.5; g.a = [p[0] + noise(q, v, 7) * 0.7 - dx * tilt * 0.5, fall + dx * tilt * 0.6, p[2] + noise(q, v, 11) * 0.6]
    }).done()
}

/** Two paths worn into one ground. 0 ground, 1 ground along the first path (alt: worn), 2 along the second, 3 and 4 travellers on each. */
const grooves: Builder = n => {
  const A = curve([[-3.3, 0, 0.1], [-1.6, 0, 0.05], [-0.3, 0, -0.5], [1.3, 0, -1.15], [3.3, 0, -1.2]]), B = curve([[-3.3, 0, 0.1], [-1.6, 0, 0.05], [-0.3, 0, 0.6], [1.3, 0, 1.15], [3.3, 0, 1.1]])
  const pa = Array.from({ length: 60 }, (_, i) => A(i / 59)), pb = Array.from({ length: 60 }, (_, i) => B(i / 59))
  const near = (P: V3[], x: number, z: number) => Math.min(...P.map(q => Math.hypot(q[0] - x, q[2] - z)))
  const W = 0.3, D = 0.62, dep = (d: number) => -D * Math.exp(-(d * d) / (W * W)), r0 = rng(11)
  type S = { p: V3; d: number }
  const rest: S[] = [], sa: S[] = [], sb: S[] = []
  const want = Math.floor(n * 0.78)
  for (let i = 0; i < want; i++) { const x = (r0() - 0.5) * 7.6, z = (r0() - 0.5) * 4.4, da = near(pa, x, z), db = near(pb, x, z), p: V3 = [x, noise(x * 1.2, z * 1.2) * 0.05, z]; (da < 0.72 && da <= db ? sa : db < 0.72 ? sb : rest).push({ p, d: Math.min(da, db) }) }
  const G = new Grains(n, r0)
  const lay = (S: S[], grp: number) => { let i = 0; G.add(S.length / n, grp, g => { const s = S[Math.min(i++, S.length - 1)]; g.p = s.p; g.a = [s.p[0], s.p[1] + dep(s.d), s.p[2]]; g.shade = 0.32 + 0.3 * r0() + (s.d > 0.2 && s.d < 0.4 ? 0.12 : 0); g.size = 0.75 }) }
  lay(rest, 0); lay(sa, 1); lay(sb, 2)
  const go = (c: (t: number) => V3, grp: number, share: number) => G.add(share, grp, (g, _u, r) => { const t = r(), q = cloud(r, c(t), [0.02, 0.012, 0.045]); g.p = [q[0], q[1] + 0.07, q[2]]; g.a = [q[0], q[1] - D + 0.09, q[2]]; g.path = t; g.size = 1.05; g.shade = 0.6 })
  go(A, 3, 0.11); go(B, 4, 1)
  return G.done()
}

/** Currents: aimless, or drawn into one direction. 0 streams, 1 where they arrive. Alt pose: directed. */
const currents: Builder = n => {
  const r0 = rng(12)
  const S = Array.from({ length: 150 }, () => {
    let p: V3 = [(r0() - 0.5) * 6.5, (r0() - 0.5) * 4.4, (r0() - 0.5) * 3]; let a = r0() * 6.28, b = (r0() - 0.5) * 1.5; const pts: V3[] = [p]
    for (let i = 0; i < 6; i++) { a += (r0() - 0.5) * 2.1; b += (r0() - 0.5); p = [p[0] + Math.cos(a) * 0.36, p[1] + Math.sin(a) * 0.36, p[2] + Math.sin(b) * 0.2]; pts.push(p) }
    const y = (r0() - 0.5) * 4.2, z = (r0() - 0.5) * 2.6
    return { loose: curve(pts), aim: curve([[-3.8, y, z], [-2, y * 0.8, z * 0.8], [-0.2, y * 0.36, z * 0.36], [1.5, y * 0.07, z * 0.07], [2.7, 0, 0]]) }
  })
  return new Grains(n, rng(13))
    .add(0.88, 0, (g, u, r) => { const s = S[Math.floor(u * S.length) % S.length], t = r(); g.p = s.loose(t); g.a = cloud(r, s.aim(t), 0.008); g.path = t; g.shade = 0.3 + 0.5 * t; g.size = 0.8 })
    .add(1, 1, (g, _u, r) => { g.p = cloud(r, [2.7, 0, 0], 0.16); g.size = 1.1 }).done()
}

/** One filament running down out of the network. 0 filament, 1 side branches, 2 motes. */
const signal: Builder = n => {
  const main = curve([[0.2, 5, 0], [-0.25, 3, 0.2], [0.2, 1, -0.1], [-0.1, -1, 0.1], [0.05, -3, 0], [0, -5, 0]]), r0 = rng(14)
  const B = Array.from({ length: 44 }, () => { const t = r0(), p = main(t), a = r0() * 6.28, l = 0.5 + r0() * 1.4; return curve([p, [p[0] + Math.cos(a) * l * 0.4, p[1] - 0.1, p[2] + Math.sin(a) * l * 0.4], [p[0] + Math.cos(a) * l, p[1] - 0.2 - l * 0.45, p[2] + Math.sin(a) * l]]) })
  return new Grains(n, rng(15))
    .add(0.36, 0, (g, _u, r) => { const t = r(); g.p = cloud(r, main(t), 0.03); g.path = t; g.shade = 0.75; g.size = 0.9 })
    .add(0.36, 1, (g, u, r) => { const c = B[Math.floor(u * B.length) % B.length], t = Math.pow(r(), 1.3); g.p = cloud(r, c(t), 0.012 * (1 - t) + 0.004); g.path = t; g.shade = 0.6 * (1 - t) + 0.08; g.size = 0.75 })
    .add(1, 2, (g, _u, r) => { g.p = [(r() - 0.5) * 12, (r() - 0.5) * 12, (r() - 0.5) * 8 - 2]; g.shade = 0.12 + r() * 0.3; g.size = 0.8 }).done()
}

// ---------------------------------------------------------------- Part 3
/** 0 body, 1 cerebro-spinal, 2 sympathetic, 3 vagus, 4 solar plexus, 5 organs, 6 radiance (pose drawn in, alt spread), 7 cloud. */
const nerves: Builder = n => {
  const P = NERVE_POINTS.plexus
  type Line = { c: (t: number) => V3; from: number; to: number; w: number }
  const L = (pts: V3[], from: number, to: number, w = 1): Line => ({ c: curve(pts), from, to, w })
  const cs: Line[] = [L([[0, 1.85, -0.04], [0, 1.4, -0.12], [0, 0.8, -0.15], [0, 0.05, -0.15]], 0.05, 0.5, 5)]
  const sy: Line[] = []
  for (const s of [1, -1]) {
    cs.push(L([[0, 1.42, -0.12], [s * 0.3, 1.33, -0.05], [s * 0.6, 0.95, 0], [s * 0.72, 0.5, 0], [s * 0.84, -0.1, 0.1], [s * 0.89, -0.45, 0.14]], 0.18, 1, 2.4))
    cs.push(L([[0, 0.05, -0.15], [s * 0.16, -0.12, -0.06], [s * 0.24, -0.6, 0], [s * 0.25, -1.15, 0.02], [s * 0.26, -2.1, -0.04]], 0.5, 1, 3))
    for (let i = 0; i < 9; i++) { const y = 1.28 - i * 0.115; cs.push(L([[0, y, -0.13], [s * 0.24, y - 0.02, -0.12], [s * (0.42 - i * 0.012), y - 0.07, 0.02], [s * 0.26, y - 0.1, 0.2]], 0.2 + i * 0.03, 0.55 + i * 0.03, 0.7)) }
    sy.push(L([[s * 0.09, 1.5, -0.08], [s * 0.12, 1.0, -0.1], [s * 0.1, 0.5, -0.1], [s * 0.05, 0.02, -0.1]], 1, 0.4, 2))
    for (let i = 0; i < 7; i++) { const y = 1.35 - i * 0.18; sy.push(L([P, [s * 0.05, mix(P[1], y, 0.5), -0.05], [s * 0.11, y, -0.1]], 0, 0.45, 0.7)) }
    for (let i = 0; i < 11; i++) { const a = -1.9 + i * 0.36; sy.push(L([P, [s * Math.cos(a) * 0.13, P[1] + Math.sin(a) * 0.14, 0.07], [s * Math.cos(a) * 0.32, P[1] + Math.sin(a) * 0.36, 0.08]], 0, 0.8, 0.8)) }
  }
  const vg = [1, -1].map(s => L([[s * 0.03, 1.88, -0.02], [s * 0.09, 1.6, 0.03], [s * 0.1, 1.3, 0.05], [s * 0.07, 1.02, 0.08], [s * 0.05, 0.84, 0.05], P], 0, 1))
  for (const s of [1, -1]) vg.push(L([[s * 0.1, 1.28, 0.05], [s * 0.2, 1.18, 0.06], [s * 0.27, 1.0, 0.06]], 0.4, 0.6, 0.35), L([[s * 0.08, 1.12, 0.07], [0.09, 1.04, 0.1]], 0.5, 0.65, 0.3))
  const pick = (S: Line[]) => { const tot = S.reduce((a, l) => a + l.w, 0); return (r: Rnd) => { let k = r() * tot; for (const l of S) { k -= l.w; if (k <= 0) return l } return S[0] } }
  const run = (S: Line[], w: number) => { const f = pick(S); return (g: Grain, _u: number, r: Rnd) => { const l = f(r), t = r(); g.p = cloud(r, l.c(t), w); g.path = mix(l.from, l.to, t); g.shade = 0.75; g.size = 0.72 } }
  const heart = blend(0.05, limb([0.05, 1.1, 0.07], [0.15, 0.94, 0.12], 0.075, 0.045)), organs: Sdf[] = [heart, blend(0.05, limb([0.22, 1.28, 0.02], [0.25, 0.88, 0.02], 0.08, 0.13)), blend(0.05, limb([-0.22, 1.28, 0.02], [-0.25, 0.88, 0.02], 0.08, 0.13)), blend(0.08, limb([0.16, 0.74, 0.08], [0.02, 0.5, 0.12], 0.1, 0.055))]
  const body = surface(figure, figureBox)
  return new Grains(n, rng(16))
    .add(0.34, 0, (g, u, r) => { body(g, u, r); g.size = 0.62 })
    .add(0.15, 1, (g, u, r) => {
      if (u < 0.42) { const c = ball(r, [0, 0, 0], 1), l = Math.hypot(...c) || 1, k = 0.9 + 0.1 * noise(c[0] / l * 5, c[1] / l * 5, c[2] / l * 5); g.p = [c[0] / l * 0.15 * k, 2.08 + c[1] / l * 0.14 * k, c[2] / l * 0.18 * k]; g.path = 0.02; g.shade = 0.35 + 0.6 * Math.abs(noise(c[0] / l * 7, c[1] / l * 7, c[2] / l * 7)); g.size = 0.7 }
      else run(cs, 0.006)(g, u, r)
    })
    .add(0.13, 2, run(sy, 0.006))
    .add(0.07, 3, run(vg, 0.007))
    .add(0.04, 4, (g, _u, r) => { g.p = cloud(r, P, 0.045); g.size = 0.95 })
    .add(0.07, 5, (g, u, r) => { const s = onSurface(organs[Math.floor(u * 4) % 4], [[-0.45, 0.4, -0.2], [0.45, 1.45, 0.3]], r); g.p = s.p; g.shade = lit(s.n, 0.2) * 0.8; g.size = 0.6 })
    .add(0.13, 6, (g, u, r) => {
      const ray = Math.floor(u * 72), a = ray / 72 * 6.2832, t = r(), len = ray % 2 ? 2.7 : 2.0, z = Math.sin(ray * 2.4) * 0.35
      const near = 0.12 + t * 0.16, far = 0.16 + t * len; g.p = [P[0] + Math.cos(a) * near, P[1] + Math.sin(a) * near, 0.05]; g.a = [P[0] + Math.cos(a) * far, P[1] + Math.sin(a) * far, z * t]
      g.path = t; g.shade = 1 - t * 0.8; g.size = 0.8
    })
    .add(1, 7, (g, _u, r) => { const a = r() * 6.2832, R = 0.34 + gauss(r) * 0.13; g.p = [P[0] + Math.cos(a) * R * 1.35, P[1] + Math.sin(a) * R * 0.8 + noise(a * 2, R * 4) * 0.12, 0.3 + gauss(r) * 0.1]; g.a = [g.p[0] * 5.5, P[1] + (g.p[1] - P[1]) * 5.5, 0.3]; g.shade = 0.5 + r() * 0.5; g.size = 1.2 }).done()
}

const more = import.meta.glob<Record<string, Builder>>('../world/forms/*.ts', { eager: true, import: 'default' })
export const FORMS: Record<string, Builder> = { ...Object.assign({}, ...Object.values(more)), dark, head, terrain, grove, island, minds, many, door, iceberg, vital, gate, grooves, currents, signal, nerves }

const cache = new Map<string, FormData>()
export function getForm(name: string, n: number): FormData {
  const key = name + n
  let f = cache.get(key)
  if (!f) { const b = FORMS[name]; if (!b) throw new Error(`Unknown form: ${name}`); f = b(n); cache.set(key, f) }
  return f
}
