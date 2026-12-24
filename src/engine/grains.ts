import type { V3 } from './types'

/** Deterministic random numbers, so a form is identical on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface FormData { pos: Float32Array; alt: Float32Array; meta: Float32Array }
export interface Grain { p: V3; a: V3 | null; path: number; shade: number; size: number }
type Rnd = () => number

/** Fills a fixed budget of grains. Shares are fractions of the whole; the last call may take the rest. */
export class Grains {
  pos: Float32Array; alt: Float32Array; meta: Float32Array
  private i = 0
  constructor(readonly n: number, readonly rnd: Rnd) {
    this.pos = new Float32Array(n * 3); this.alt = new Float32Array(n * 3); this.meta = new Float32Array(n * 4)
  }
  add(share: number, group: number, fn: (g: Grain, u: number, rnd: Rnd) => void) {
    const count = share >= 1 ? this.n - this.i : Math.min(this.n - this.i, Math.round(this.n * share))
    for (let k = 0; k < count; k++) {
      const g: Grain = { p: [0, 0, 0], a: null, path: 0, shade: 1, size: 1 }
      fn(g, count > 1 ? k / (count - 1) : 0, this.rnd)
      const j = this.i++
      const a = g.a ?? g.p
      this.pos.set(g.p, j * 3); this.alt.set(a, j * 3)
      this.meta.set([group, g.path, g.shade, g.size], j * 4)
    }
    return this
  }
  done(): FormData {
    if (this.i < this.n) this.add(1, 7, (g, _u, r) => { g.p = [gauss(r) * 9, gauss(r) * 9, gauss(r) * 9 - 6]; g.shade = 0.12; g.size = 0.7 })
    return { pos: this.pos, alt: this.alt, meta: this.meta }
  }
}

export const gauss = (r: Rnd) => Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(6.28318 * r())
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ball = (r: Rnd, c: V3, rad: number): V3 => {
  const u = r() * 2 - 1, t = r() * 6.28318, k = Math.sqrt(1 - u * u), d = rad * Math.cbrt(r())
  return [c[0] + k * Math.cos(t) * d, c[1] + u * d, c[2] + k * Math.sin(t) * d]
}
export const cloud = (r: Rnd, c: V3, s: number | V3): V3 => {
  const k = typeof s === 'number' ? [s, s, s] : s
  return [c[0] + gauss(r) * k[0], c[1] + gauss(r) * k[1], c[2] + gauss(r) * k[2]]
}

/** Smooth value noise, good enough for hills and drift. */
export function noise(x: number, y: number, z = 0) {
  const h = (i: number, j: number, k: number) => {
    let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483647 ^ 0x5bd1e995)
    n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 * 2 - 1
  }
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const f = (t: number) => t * t * (3 - 2 * t)
  const u = f(x - xi), v = f(y - yi), w = f(z - zi)
  const l = (k: number) => mix(mix(h(xi, yi, k), h(xi + 1, yi, k), u), mix(h(xi, yi + 1, k), h(xi + 1, yi + 1, k), u), v)
  return mix(l(zi), l(zi + 1), w)
}

/** Catmull-Rom through points, t in 0..1 */
export function curve(pts: V3[]) {
  const n = pts.length - 1
  return (t: number): V3 => {
    const x = clamp(t) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)]
    const q = (k: 0 | 1 | 2) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)
    return [q(0), q(1), q(2)]
  }
}
