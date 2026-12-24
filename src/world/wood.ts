import { gauss, mix3, noise, rng } from '../engine/grains'
import type { V3 } from '../engine/types'
import { land } from './land'

/** a, b: a limb in leaf and upright. A, B: the same limb bent by a harsh mood. */
export interface Limb { a: V3; b: V3; A: V3; B: V3; ra: number; rb: number }
export function wood() {
  const r = rng(201), limbs: Limb[] = [], tips: { p: V3; root: V3; s: number }[] = []
  for (let i = 0; i < 96; i++) {
    const side = i % 2 ? 1 : -1, x = side * (3.3 + Math.pow(r(), 1.3) * 23), z = 17 - (i + r()) / 96 * 64, H = 6 + r() * 6.5, root: V3 = [x, land(x, z) - 0.25, z]
    const lean = (p: V3): V3 => { const h = Math.max(0, (p[1] - root[1]) / H); return [p[0] + Math.sin(h * 8 + z) * 0.85 * h + noise(p[0] * 0.8, p[1] * 0.8, p[2]) * 1.5 * h, root[1] + (p[1] - root[1]) * 0.8 + noise(p[2], p[0]) * 1.1 * h, p[2] + Math.cos(h * 9 + x) * 0.8 * h] }
    const put = (a: V3, b: V3, ra: number, rb: number) => { limbs.push({ a, b, A: lean(a), B: lean(b), ra, rb }); return b }
    const top: V3 = [x + gauss(r) * 0.35, root[1] + H * 0.72, z + gauss(r) * 0.35], R = H * 0.026, trunk: V3[] = [root]
    for (let k = 1; k <= 5; k++) { const p = mix3(root, top, k / 5); p[0] += Math.sin(k * 1.7 + i) * 0.13; p[2] += Math.cos(k * 1.3 + i) * 0.13; trunk.push(put(trunk[k - 1], p, R * (1.15 - (k - 1) * 0.19) + (k === 1 ? R * 0.5 : 0), R * (1.15 - k * 0.19))) }
    for (let b = 0; b < 9; b++) {
      const t = 0.42 + 0.56 * (b / 8), k = Math.min(4, Math.floor(t * 5)), s = mix3(trunk[k], trunk[k + 1], t * 5 - k), an = b * 2.4 + r(), l = H * (0.27 - t * 0.12) * (0.8 + r() * 0.5)
      const mid: V3 = [s[0] + Math.cos(an) * l * 0.55, s[1] + l * 0.32, s[2] + Math.sin(an) * l * 0.55], end: V3 = [s[0] + Math.cos(an) * l, s[1] + l * 0.85, s[2] + Math.sin(an) * l]
      put(s, mid, R * 0.42, R * 0.28); put(mid, end, R * 0.28, R * 0.1); tips.push({ p: end, root, s: 0.5 + r() * 0.5 })
      for (let q = 0; q < 3; q++) { const m = mix3(mid, end, r()), a2 = an + (r() - 0.5) * 2.6, h = l * (0.35 + r() * 0.4); tips.push({ p: put(m, [m[0] + Math.cos(a2) * h, m[1] + h * (0.3 + r() * 0.7), m[2] + Math.sin(a2) * h], R * 0.17, R * 0.05), root, s: 0.4 + r() * 0.5 }) }
    }
  }
  return { limbs, tips }
}
