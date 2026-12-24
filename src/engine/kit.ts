import { cloud, curve, gauss, mix3, rng, type Grain } from './grains'
import { lit, surface, turnY } from './forms'
import { bust, bustBox, figure, figureBox } from './sdf'
import type { V3 } from './types'

export { Grains, ball, clamp, cloud, curve, gauss, mix, mix3, noise, rng } from './grains'
export { lit, surface, turnY } from './forms'
type R = () => number
export type Put = (g: Grain, u: number, r: R) => void
/** A standing figure, feet at `at`, `s` high for each unit of its own 4.65. */
export const person = (at: V3, s = 1, turn = 0): Put => surface(figure, figureBox, turn, s, [at[0], at[1] + 2.35 * s, at[2]])
export const headAt = (at: V3, s = 1, turn = 0): Put => surface(bust, bustBox, turn, s, at)
/** Grains strewn along lines. Longer lines get their fair share if they are listed with a weight. */
export const threads = (cs: ((t: number) => V3)[], w = 0.01, shade = 0.7): Put => (g, u, r) => { const c = cs[Math.floor(u * cs.length * 0.99999)], t = r(); g.p = cloud(r, c(t), w); g.path = t; g.shade = shade; g.size = 0.8 }
export const line = (a: V3, b: V3) => (t: number): V3 => mix3(a, b, t)
export const loop = (c: V3, R: number, tilt = 0, spin = 0) => (t: number): V3 => { const a = t * 6.28318, p: V3 = [Math.cos(a) * R, Math.sin(a) * R * Math.sin(tilt), Math.sin(a) * R * Math.cos(tilt)], q = turnY(p, spin); return [c[0] + q[0], c[1] + q[1], c[2] + q[2]] }
/** The twelve edges of a box. */
export const edges = (c: V3, h: V3) => { const E: ((t: number) => V3)[] = []; for (let k = 0; k < 3; k++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const p: V3 = [0, 0, 0], q: V3 = [0, 0, 0], i = (k + 1) % 3, j = (k + 2) % 3; p[k] = -h[k]; q[k] = h[k]; p[i] = q[i] = a * h[i]; p[j] = q[j] = b * h[j]; E.push(line([c[0] + p[0], c[1] + p[1], c[2] + p[2]], [c[0] + q[0], c[1] + q[1], c[2] + q[2]])) } return E }
/** Somewhere on the faces of a box, lit from the upper left. */
export const slab = (c: V3, h: V3): Put => (g, _u, r) => { const A = [h[1] * h[2], h[0] * h[2], h[0] * h[1]], k = r() * (A[0] + A[1] + A[2]), i = k < A[0] ? 0 : k < A[0] + A[1] ? 1 : 2, s = r() < 0.5 ? -1 : 1, p: V3 = [(r() * 2 - 1) * h[0], (r() * 2 - 1) * h[1], (r() * 2 - 1) * h[2]]; p[i] = s * h[i]; const n: V3 = [0, 0, 0]; n[i] = s; g.p = [c[0] + p[0], c[1] + p[1], c[2] + p[2]]; g.shade = lit(n); g.size = 0.8 }
export const some = (n: number, seed: number, f: (r: R, i: number) => (t: number) => V3) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => f(r, i)) }
export const wander = (r: R, p: V3, step: number, n = 5) => { const pts: V3[] = [p]; for (let i = 0; i < n; i++) { p = [p[0] + gauss(r) * step, p[1] + gauss(r) * step, p[2] + gauss(r) * step]; pts.push(p) } return curve(pts) }
