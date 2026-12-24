import type { Builder } from '../../engine/forms'
import { Grains, cloud, curve, gauss, line, person, rng, some, threads, type Put } from '../../engine/kit'
import type { V3 } from '../../engine/types'

type C = (t: number) => V3
/** Gold that lay about on the floor: coins and a cup. */
const haul: Builder = n => new Grains(n, rng(200)).add(1, 0, (g, _u, r) => { const k = Math.floor(r() * 160), a = k * 2.39996, l = 0.42 * Math.sqrt(k % 80), b = r() * 6.283, R = 0.13 * Math.sqrt(0.35 + 0.65 * r()); g.p = [Math.cos(a) * l * 1.3 + Math.cos(b) * R, 0.03 + 0.9 * Math.max(0, 1 - l / 2.2) * ((k * 7) % 11) / 11 + Math.sin(b) * R * 0.2, Math.sin(a) * l * 0.7 + Math.sin(b) * R]; g.shade = 0.55 + 0.45 * r() }).done()
/** Lights scattered over a globe of radius 1. Alt: all of them handed to one. 1 the ways they went. */
const lend: Builder = n => {
  const r0 = rng(201), S = Array.from({ length: 900 }, () => { const y = r0() * 1.7 - 0.8, a = r0() * 6.283, q = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.cos(a) * q, y, Math.sin(a) * q] as V3 }), top: V3 = [0, 1.36, 0.25]
  const ways = threads(some(110, 202, () => { const s = S[Math.floor(r0() * 900)]; return curve([s, [s[0] * 1.25, s[1] * 1.2 + 0.1, s[2] * 1.25], top]) }), 0.004, 0.5)
  return new Grains(n, rng(203)).add(0.6, 0, (g, _u, r) => { const s = S[Math.floor(r() * 900)]; g.p = cloud(r, s, 0.0045); g.a = cloud(r, top, 0.05); g.shade = 0.8 + 0.2 * r() }).add(1, 1, ways).done()
}
/** Somebody to whom something is said. 0 body, 1 face and neck (blood), 2 tears, 3 laughter in the air. Alt of 0: shaking. */
const moved: Builder = n => {
  const p = person([0, 0, 0], 0.95), H = 4.35
  return new Grains(n, rng(204)).add(0.62, 0, (g, u, r) => { p(g, u, r); const a = 0.05 + 0.09 * Math.max(0, g.p[1] - 1) ; g.a = [g.p[0] + Math.sin(g.p[1] * 9) * a, g.p[1] + 0.05, g.p[2]] })
    .add(0.78, 1, (g, u, r) => { for (let i = 0; i < 80; i++) { p(g, r(), r); if (g.p[1] > H * 0.82) break } void u; g.p[2] += 0.02 })
    .add(0.86, 2, (g, u, r) => { const s = r() < 0.5 ? -1 : 1; g.p = [s * 0.09 + gauss(r) * 0.026, H * 0.9 - u * 1.9, 0.5 + gauss(r) * 0.012]; g.path = u; g.shade = 1 })
    .add(1, 3, threads(some(26, 205, r => { const a = r() * 6.283, l = 0.5 + r() * 0.3; return line([Math.cos(a) * l, H * 0.9 + Math.sin(a) * l, 0.1], [Math.cos(a) * (l + 0.35), H * 0.9 + Math.sin(a) * (l + 0.35), 0.1]) }), 0.012, 0.9)).done()
}
/** Lamps on water. 0 the one in the story, 1 the others. */
const fleet: Builder = n => {
  const r0 = rng(206), S = Array.from({ length: 170 }, () => [gauss(r0) * 3.6, 0, -r0() * 17 + 4] as V3).filter(s => Math.abs(s[0]) < 7.4 && Math.hypot(s[0], s[2]) > 1.1)
  const boat = (s: V3, k: number): Put => (g, u, r) => { const a = r() * 6.283; if (u < 0.55) g.p = [s[0] + Math.cos(a) * 0.17 * k, s[1] + 0.05 + r() * 0.34 * k, s[2] + Math.sin(a) * 0.17 * k]; else { const l = Math.sqrt(r()) * 0.27 * k; g.p = [s[0] + Math.cos(a) * l, s[1] + 0.03, s[2] + Math.sin(a) * l] } g.shade = 0.65 + 0.35 * r() }
  return new Grains(n, rng(207)).add(0.08, 0, boat([0, 0, 0], 1.5)).add(1, 1, (g, u, r) => boat(S[Math.floor(r() * S.length)], 1)(g, u, r)).done()
}
/** A string between two walls: how fast it goes is up to you. */
const wavee: C = t => [t * 8 - 4, 0, 0]
const string: Builder = n => new Grains(n, rng(208)).add(1, 0, (g, u, r) => { const q = wavee(u); g.p = [q[0], gauss(r) * 0.012, gauss(r) * 0.012]; const e = Math.sin(u * 3.14159); g.a = [q[0], (r() * 2 - 1) * 0.55 * e, gauss(r) * 0.02]; g.path = u; g.shade = 0.8 }).done()
export default { haul, lend, moved, fleet, string } as Record<string, Builder>
