import type { Builder } from '../../engine/forms'
import { Grains, ball, cloud, curve, gauss, headAt, noise, person, rng, threads, some, surface, turnY, type Put } from '../../engine/kit'
import { blend, ellipsoid, limb } from '../../engine/sdf'
import type { V3 } from '../../engine/types'

/** Where the six images stand, behind six panes on an arc. */
export const SELF = Array.from({ length: 6 }, (_, i) => { const a = (i - 2.5) * 0.4; return { x: Math.sin(a) * 9.4, z: -Math.cos(a) * 9.4, a } })
/** Six things a person has. 0 body, 1 personality, 2 memory, 3 habit, 4 feeling, 5 role, 6 the one who has them. */
const selves: Builder = n => {
  const at = (i: number, f: Put): Put => (g, u, r) => { f(g, u, r); const s = SELF[i], q = turnY(g.p, -s.a); g.p = [q[0] + s.x, q[1], q[2] + s.z] }
  const mask = headAt([0, 0.55, 0], 0.95, -0.35), hat = surface(blend(0.05, ellipsoid([0, 2.32, 0], [0.42, 0.05, 0.42]), limb([0, 2.34, 0], [0, 2.72, 0], 0.25, 0.23), limb([0, 1.2, 0], [0, -1.6, 0], 0.42, 0.75)), [[-0.95, -2.2, -0.95], [0.95, 2.95, 0.95]], 0, 0.72, [0, 0.1, 0])
  const old = some(26, 41, r => { const c: V3 = [gauss(r) * 0.5, gauss(r) * 0.8 + 0.2, gauss(r) * 0.3], R = 0.12 + r() * 0.35; return t => [c[0] + Math.cos(t * 6.283) * R, c[1] + Math.sin(t * 6.283) * R * 0.75, c[2]] })
  const track = threads([t => [Math.cos(t * 12.566) * 0.85, -1.5 + t * 0.05, Math.sin(t * 12.566) * 0.6], t => [Math.cos(t * 6.283) * 0.85, -1.2 + Math.abs(Math.sin(t * 50)) * 0.5, Math.sin(t * 6.283) * 0.6]], 0.035)
  const storm = some(40, 43, (r, i) => { const h = i / 40 * 3 - 1.4, R = 0.25 + r() * 0.7, k = r() * 6.28; return t => [Math.cos(k + t * 4) * R * (1 - t * 0.4), h + t * 0.5, Math.sin(k + t * 4) * R * 0.6] })
  const body = person([0, -1.6, 0], 0.76), child = person([-0.35, -1.6, 0.2], 0.42)
  return new Grains(n, rng(40))
    .add(0.17, 0, at(0, body)).add(0.17, 1, at(1, mask))
    .add(0.08, 2, at(2, child)).add(0.09, 2, at(2, threads(old, 0.01, 0.6)))
    .add(0.14, 3, at(3, track)).add(0.15, 4, at(4, threads(storm, 0.015, 0.7))).add(0.16, 5, at(5, hat))
    .add(1, 6, (g, _u, r) => { const s = r(); g.p = cloud(r, [0, 0.4, 0], 0.03 + 0.5 * s * s * s); g.shade = 0.2 + 0.7 * (1 - s) }).done()
}
/** A figure as a whole, for the wall of panes and the single glass. 0 body (alt: scattered and unclear), 1 light. */
const whole: Builder = n => { const b = person([0, -2, 0], 1.02); return new Grains(n, rng(44)).add(0.86, 0, (g, u, r) => { b(g, u, r); g.a = [g.p[0] * 1.5 + gauss(r) * 0.75, g.p[1] + gauss(r) * 0.75, g.p[2] + gauss(r) * 0.7] }).add(1, 1, (g, _u, r) => { g.p = cloud(r, [0, 1.25, 0.15], 0.13); g.a = cloud(r, [0, 1.25, 0.15], 0.5) }).done() }
/** Light that comes in, passes through a person, and goes out. 0 in, 1 out, 2 the person, 3 pooled and going nowhere. */
const channel: Builder = n => {
  const fan = (s: number, seed: number) => some(70, seed, r => { const a = r() * 6.283, R = 1 + r() * 3.6, y = Math.sin(a) * R * 0.7, z = Math.cos(a) * R; return curve(s < 0 ? [[-9, y, z], [-5, y * 0.7, z * 0.7], [-1.6, y * 0.15 + 0.4, z * 0.15], [0, 0.55, 0]] : [[0, 0.55, 0], [1.6, y * 0.15 + 0.4, z * 0.15], [5, y * 0.7, z * 0.7], [9, y, z]]) })
  return new Grains(n, rng(45)).add(0.32, 0, threads(fan(-1, 46), 0.012)).add(0.32, 1, threads(fan(1, 47), 0.012)).add(0.24, 2, person([0, -1.6, 0], 0.72)).add(1, 3, (g, _u, r) => { g.p = ball(r, [-0.9, 0.3, 0], 1.3); g.shade = 0.5 }).done()
}
/** The last image, broken into a running stream. 0 shell (alt: carried off), 1 the stream. */
const breaking: Builder = n => { const h = headAt([0, 0, 0], 1.5, 0), S = some(90, 48, r => { const a = r() * 6.283, R = 0.3 + r() * 1.6; return curve([[Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(a) * R * 1.4, Math.sin(a) * R * 0.8 + 0.4, 6], [Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.6, 14], [Math.cos(a) * R * 1.8, Math.sin(a) * R, 26]]) })
  return new Grains(n, rng(49)).add(0.6, 0, (g, u, r) => { h(g, u, r); g.a = S[Math.floor(r() * 90)](Math.pow(r(), 0.7)); g.path = r() }).add(1, 1, threads(S, 0.03, 0.6)).done() }
/** What comes out of the four crates. Each group rises from its own crate (pose) into what it is. */
const crates: Builder = n => {
  const X = [-4.2, -1.4, 1.4, 4.2], from = (i: number, f: Put): Put => (g, u, r) => { f(g, u, r); g.a = [g.p[0] + X[i], g.p[1] + 2.05, g.p[2]]; g.p = [X[i] + (r() - 0.5) * 0.7, 0.35 + r() * 0.4, (r() - 0.5) * 0.7] }
  const kin = [headAt([-0.42, 0.1, -0.1], 0.42, -1.1), headAt([0.4, 0.05, 0], 0.38, 1.1), headAt([0, -0.35, 0.25], 0.28, -0.4)]
  const clock = threads([t => [Math.cos(t * 6.283) * 0.7, Math.sin(t * 6.283) * 0.7, 0], t => [Math.cos(t * 6.283) * 0.62, Math.sin(t * 6.283) * 0.62, 0], t => { const k = Math.floor(t * 12) / 12 * 6.283, q = 0.5 + (t * 12 % 1) * 0.1; return [Math.cos(k) * q, Math.sin(k) * q, 0] }, t => [0, t * 0.5, 0], t => [t * 0.36, -t * 0.12, 0]], 0.012)
  const said = threads(some(9, 61, (_r, i) => { const R = 0.14 + i * 0.12; return t => [-0.7 + Math.cos((t - 0.5) * 1.7) * R * 1.4, Math.sin((t - 0.5) * 1.7) * R, 0] }), 0.012)
  return new Grains(n, rng(60)).add(0.27, 0, from(0, (g, u, r) => kin[Math.floor(r() * 3) % 3](g, u, r))).add(0.25, 1, from(1, clock)).add(0.25, 2, from(2, said)).add(1, 3, from(3, (g, _u, r) => { const s = r(); g.p = ball(r, [0, 0, 0], 0.05 + 0.65 * s * s); g.shade = 0.3 + 0.7 * (1 - s) })).done()
}
/** A brain as an exchange of lines. 0 cortex, 1 hearing, 2 sight, 3 words, 4 movement, 5 the cord and its wires. */
const exchange: Builder = n => {
  const skin = (r: () => number): V3 => { const z = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - z * z), d: V3 = [q * Math.cos(a), z, q * Math.sin(a)], w = Math.abs(noise(d[0] * 3.2 + 5, d[1] * 3.2, d[2] * 3.2)), k = 1 - 0.09 * Math.pow(1 - w, 6) - 0.05 * Math.exp(-d[2] * d[2] * 90) * (d[1] > 0 ? 1 : 0); return [d[0] * 1.75 * k, (d[1] > 0 ? d[1] * 1.22 : d[1] * 0.78) * k + 0.1, d[2] * 1.28 * k] }
  const way = (from: V3, to: V3, then: V3[], seed: number) => { const S = some(46, seed, r => { const j = (p: V3, w: number): V3 => [p[0] + gauss(r) * w, p[1] + gauss(r) * w, p[2] + gauss(r) * w], e = then[Math.floor(r() * then.length)]; return curve([from, j([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.1, 0.2], 0.1), j(to, 0.16), j([(to[0] + e[0]) / 2, (to[1] + e[1]) / 2 + 0.18, 0.3], 0.18), j(e, 0.2)]) }); const t = threads(S, 0.006, 0.8); return ((g, u, r) => { if (u < 0.25) { g.p = cloud(r, to, 0.17); g.path = 0.4; g.shade = 0.9; g.size = 0.9 } else t(g, r(), r) }) as Put }
  const cord = some(30, 71, r => { const x = gauss(r) * 0.12, z = gauss(r) * 0.12; return curve([[0.35, -0.3, 0], [0.42 + x * 0.4, -1, z * 0.4], [0.5 + x, -2.2, z], [0.55 + x * 6, -4.6, z * 7]]) })
  return new Grains(n, rng(70))
    .add(0.44, 0, (g, _u, r) => { g.p = skin(r); const w = Math.abs(noise(g.p[0] * 1.9 + 5, g.p[1] * 2.6, g.p[2] * 2.5)); g.shade = 0.15 + 0.85 * Math.min(1, w * 3) * (0.5 + 0.5 * g.p[1]); g.size = 0.7 })
    .add(0.11, 1, way([-0.1, -0.35, 1.1], [0.15, -0.18, 0.95], [[-1.1, 0.5, 0.5], [0.4, 0.9, 0.5]], 72)).add(0.11, 2, way([-1.7, -0.3, 0.35], [1.5, 0.15, 0.3], [[0.6, 0.9, 0.6], [0.4, -0.3, 0.9]], 73))
    .add(0.11, 3, way([1.5, 0.15, 0.3], [0.75, 0.2, 0.95], [[-0.95, 0.15, 0.85], [-1.3, 0.6, 0.3]], 74)).add(0.11, 4, way([-1.2, 0.7, 0.3], [-0.15, 1.1, 0.35], [[0.35, -0.3, 0], [0.42, -1, 0], [0.5, -2.2, 0]], 75))
    .add(1, 5, threads(cord, 0.01, 0.6)).done()
}
/** Sparks off the wheels. 0 hung as stars (alt: flying from the works). */
const sparks: Builder = n => new Grains(n, rng(76)).add(1, 0, (g, u, r) => { g.a = cloud(r, [0, -1, 0], 1.6); const s = u < 0.02; g.p = [gauss(r) * 26, gauss(r) * 15, -30 - r() * 46]; g.shade = s ? 1.2 : 0.12 + r() * 0.6; g.size = s ? 4.4 : 0.8 + r() * 1.3 }).done()
/** Smoke from the paper. */
const smoke: Builder = n => { const S = some(24, 77, r => { const k = r() * 6.28; return t => [Math.sin(k + t * 5) * t * 0.35, t * 2.6, Math.cos(k + t * 4) * t * 0.35] }); return new Grains(n, rng(78)).add(1, 0, (g, u, r) => { threads(S, 0.03, 0.4)(g, u, r); g.shade *= 1 - g.path }).done() }
export default { exchange, sparks, smoke, crates, selves, whole, channel, breaking } as Record<string, Builder>
