import type { V3 } from './types'
/** Small signed-distance toolkit used to sculpt the figure and head without model files. */
export type Sdf = (x: number, y: number, z: number) => number

export const ellipsoid = (c: V3, r: V3): Sdf => (x, y, z) => {
  const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2]
  const k0 = Math.sqrt(a * a + b * b + d * d)
  const e = a / r[0], f = b / r[1], g = d / r[2], k1 = Math.sqrt(e * e + f * f + g * g)
  return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1
}
/** Capsule tapering from radius ra to rb */
export const limb = (a: V3, b: V3, ra: number, rb: number): Sdf => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2]
    const h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l2))
    return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h)
  }
}
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
export const blend = (k: number, ...f: Sdf[]): Sdf => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k); return d }
export const carve = (k: number, base: Sdf, ...cut: Sdf[]): Sdf => (x, y, z) => { let d = base(x, y, z); for (const c of cut) d = -smin(-d, c(x, y, z), k); return d }

/** A point on the surface with its normal. */
export function onSurface(f: Sdf, [min, max]: [V3, V3], rnd: () => number): { p: V3; n: V3 } {
  for (let tries = 0; tries < 400; tries++) {
    let x = min[0] + (max[0] - min[0]) * rnd(), y = min[1] + (max[1] - min[1]) * rnd(), z = min[2] + (max[2] - min[2]) * rnd()
    let d = f(x, y, z)
    if (Math.abs(d) > 0.09) continue
    let nx = 0, ny = 0, nz = 0
    for (let k = 0; k < 3; k++) {
      const e = 0.004
      nx = f(x + e, y, z) - f(x - e, y, z); ny = f(x, y + e, z) - f(x, y - e, z); nz = f(x, y, z + e) - f(x, y, z - e)
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l
      if (k < 2) { x -= nx * d; y -= ny * d; z -= nz * d; d = f(x, y, z) }
    }
    return { p: [x, y, z], n: [nx, ny, nz] }
  }
  return { p: [0, 0, 0], n: [0, 0, 1] }
}

const both = (f: (s: number) => Sdf[]): Sdf[] => [...f(1), ...f(-1)]

/** Head and shoulders, facing +z. Crown at about y = 1.25. */
export const bust: Sdf = blend(0.22,
  carve(0.16,
    blend(0.1,
      blend(0.35, ellipsoid([0, 0.36, -0.12], [0.74, 0.86, 0.93]), ellipsoid([0, -0.16, 0.2], [0.55, 0.82, 0.66])),
      ellipsoid([0, -0.76, 0.56], [0.25, 0.17, 0.27]),
      ellipsoid([0, 0.3, 0.68], [0.46, 0.13, 0.2]),
      limb([0, 0.24, 0.74], [0, -0.14, 0.9], 0.08, 0.115),
      ellipsoid([0, -0.38, 0.78], [0.19, 0.055, 0.13]), ellipsoid([0, -0.52, 0.75], [0.17, 0.055, 0.13]),
      ...both(s => [ellipsoid([s * 0.72, -0.03, -0.08], [0.09, 0.22, 0.14])])),
    ...both(s => [ellipsoid([s * 0.25, 0.09, 0.95], [0.17, 0.12, 0.17])])),
  limb([0, -0.5, -0.22], [0, -1.55, -0.34], 0.42, 0.44),
  limb([-1.15, -2.0, -0.4], [1.15, -2.0, -0.4], 0.42, 0.42),
  ellipsoid([0, -2.45, -0.34], [1.25, 0.95, 0.6]))
export const bustBox: [V3, V3] = [[-1.7, -2.5, -1.15], [1.7, 1.35, 1.25]]

/** Standing figure, facing +z, feet at y = -2.35, crown at 2.3 */
const arm = (s: number, raised: boolean): Sdf => raised
  ? blend(0.1, limb([s * 0.5, 1.28, 0], [s * 0.86, 1.92, 0.04], 0.15, 0.11), limb([s * 0.86, 1.92, 0.04], [s * 0.78, 2.62, 0.1], 0.11, 0.07), ellipsoid([s * 0.77, 2.78, 0.1], [0.08, 0.15, 0.05]))
  : blend(0.1, limb([s * 0.5, 1.28, 0], [s * 0.72, 0.5, 0.0], 0.15, 0.115), limb([s * 0.72, 0.5, 0.0], [s * 0.86, -0.22, 0.12], 0.115, 0.07), ellipsoid([s * 0.89, -0.4, 0.14], [0.07, 0.16, 0.09]))
export const torso: Sdf = blend(0.16,
  blend(0.1, ellipsoid([0, 1.98, 0.02], [0.23, 0.31, 0.27]), ellipsoid([0, 1.83, 0.09], [0.17, 0.2, 0.18])),
  limb([0, 1.7, -0.02], [0, 1.38, -0.04], 0.12, 0.14),
  limb([-0.38, 1.3, -0.02], [0.38, 1.3, -0.02], 0.15, 0.15),
  ellipsoid([0, 0.98, 0], [0.48, 0.52, 0.27]),
  ellipsoid([0, 0.42, 0], [0.37, 0.5, 0.23]),
  ellipsoid([0, 0.02, -0.01], [0.42, 0.32, 0.26]),
  ...both(s => [limb([s * 0.22, -0.1, 0], [s * 0.25, -1.15, 0.03], 0.22, 0.14), limb([s * 0.25, -1.15, 0.03], [s * 0.26, -2.12, -0.05], 0.135, 0.075), ellipsoid([s * 0.28, -2.26, 0.08], [0.1, 0.08, 0.23])]))
export const armDown = (s: number) => arm(s, false)
export const armUp = (s: number) => arm(s, true)
export const figure: Sdf = blend(0.12, torso, arm(1, false), arm(-1, false))
export const figureBox: [V3, V3] = [[-1.1, -2.4, -0.42], [1.1, 2.35, 0.45]]
