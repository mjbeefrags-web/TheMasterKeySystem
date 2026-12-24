import * as THREE from 'three'
import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const BRASS = '#f0bd6c', BLUE = '#8fb8f2'
/** PART SIX. Riding through a clockwork so large that its far wheels are lost in the dark. */
export default class Works extends Traced {
  bloom = { strength: 0.45, radius: 0.65, threshold: 0.6 }
  post = { grain: 0.035, vig: 0.75, bend: 0 }
  params = { d0: 0, d1: 0, d2: 0, d3: 0, cur: 0, hold: 0, tune: 0.1, lit: 0 }
  rate = { d0: 5, d1: 2.5, d2: 4, d3: 6, tune: 4 }
  keys: Key[] = [
    { u: 0, pos: [0, 0.5, 14], look: [0, 0.2, -20], fov: 50 }, { u: 0.9, pos: [2.2, 1.6, 2], look: [-1, 0, -24], fov: 54, roll: 0.07 }, { u: 1.6, pos: [-2.2, -0.8, -12], look: [1, 0, -40], fov: 56, roll: -0.08 },
    { u: 2, pos: [0, 0.8, -21], look: [0, 0.2, -34], fov: 54 }, { u: 2.45, pos: [0, 0.2, -24.6], look: [0, -0.9, -34], fov: 56 }, { u: 2.74, pos: [3.4, 1.6, -28], look: [-1, 0, -44], fov: 58, roll: 0.08 },
    { u: 3, pos: [1.8, 0.6, -50], look: [0, 0.2, -64], fov: 54 }, { u: 3.45, pos: [0, 0, -57.2], look: [0, -0.75, -64], fov: 54 }, { u: 3.74, pos: [-3.6, 0.6, -61], look: [-1, 0, -80], fov: 60, roll: -0.08 },
    { u: 4, pos: [-1.6, 1.8, -83], look: [0, 0.2, -94], fov: 54 }, { u: 4.45, pos: [0, 1.9, -88], look: [0, -0.9, -94], fov: 56 }, { u: 4.74, pos: [3.6, 2.4, -92], look: [1.4, 0.4, -112], fov: 60, roll: 0.08 },
    { u: 5, pos: [1, 1, -111], look: [0, 0.4, -126], fov: 54 }, { u: 5.45, pos: [0, 0.4, -115], look: [0, -1.2, -126], fov: 56 }, { u: 5.8, pos: [0, 3.6, -121], look: [0, 1, -140], fov: 62 }, { u: 6.5, pos: [0, 0.4, -138], look: [0, 0, -158], fov: 56 },
    { u: 7, pos: [-2.4, 0.8, -150], look: [0, 0, -172], fov: 54, roll: -0.05 }, { u: 7.9, pos: [2.4, -0.4, -182], look: [0, 0, -204], fov: 54, roll: 0.05 }, { u: 8.4, pos: [0, 0.2, -194], look: [0, 0, -214], fov: 54 },
    { u: 9.1, pos: [0, 0.2, -204], look: [0, 0.6, -226], fov: 54 }, { u: 9.6, pos: [0, 0.4, -213], look: [0, 2, -236], fov: 58 }, { u: 10, pos: [0, 0.8, -220], look: [0, 3, -244], fov: 62 },
  ]
  private a = 0; private b = 0; private heat = 0; private held = new THREE.Vector2(); private lens = new THREE.Vector2(); private run = 0
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uA: u(0), uB: u(0), uLens: u(new THREE.Vector2()), uSpot: u(new THREE.Vector2()), uHeat: u(0), uTurn: u(0) })
    this.field({ steps: 78, far: 75, stride: 0.88,
      extra: /* glsl */`
        float gear(vec3 p, float R, float N, float ph, float w) { float r = length(p.xy); if (r > R + 0.9 || abs(p.z) > w + 0.9) return max(r - R - 0.3, abs(p.z) - w); float a = atan(p.y, p.x) + ph;
          float tooth = smoothstep(-0.45, 0.45, sin(a * N)) * 0.19 - 0.095; float d = max(abs(r - R * 0.9 - tooth * 0.5) - R * 0.1 - tooth * 0.5, abs(p.z) - w); float k = 6.2832 / (R > 3.0 ? 7.0 : 5.0), sa = mod(a + k * 0.5, k) - k * 0.5; d = min(d, max(max(abs(r * sin(sa)) - 0.05 * R - 0.02, r - R * 0.85), abs(p.z) - w * 0.55)); return min(d, max(r - R * 0.2, abs(p.z) - w * 1.5)); }
        float dev(int i) { return i == 0 ? p_d0 : i == 1 ? p_d1 : i == 2 ? p_d2 : p_d3; }`,
      map: /* glsl */`float map(vec3 p) {
        float d = 1e5; M = 0.0; float z = -p.z;
        if (z < 214.0) { float k = clamp(floor(p.z / 8.0), -26.0, 1.0); vec3 q = p; q.z = p.z - (k + 0.5) * 8.0;
          for (int i = 0; i < 3; i++) { float f = float(i), h = hash(vec2(k, f * 3.1)), a = (f + h * 0.55 + mod(k, 2.0) * 0.5) * 2.0944, R = 2.6 + 2.6 * hash(vec2(k + 9.0, f)); vec3 c = q - vec3(vec2(cos(a), sin(a) * 0.8) * (R + 4.4), (hash(vec2(k, f + 20.0)) - 0.5) * 4.0); float s = mod(k + f, 2.0) * 2.0 - 1.0; put(d, gear(c, R, floor(R * 8.0), s * uTurn / R, 0.16), 1.0); put(d, max(length(c.xy) - 0.16, abs(q.z) - 3.9), 2.0); }
          put(d, length(abs(p.xy) - vec2(10.5, 7.0)) - 0.35, 2.0); }
        if (z > 14.0 && z < 46.0) { vec3 q = p - vec3(0.0, 0.0, -32.0); float b = box(q - vec3(0.0, 0.2, 0.0), vec3(6.4, 1.7, 1.2)); if (b < 1.0) {
          put(d, box(q - vec3(0.0, -1.1, 0.0), vec3(5.9, 0.08, 0.6)), 1.0); put(d, length(vec2(q.y + 0.92, q.z - 0.42)) - 0.045 + step(5.9, abs(q.x)), 6.0);
          vec3 a = q - vec3(-4.2, 0.1, 0.0); put(d, length(a - vec3(0.0, 0.25, 0.0)) - 0.62, 3.0); put(d, cyl(a - vec3(0.0, -0.62, 0.0), 0.27, 0.36), 1.0);
          a = q - vec3(-1.4, -0.95, 0.0); float cy = a.y - 0.24 * clamp(floor(a.y / 0.24 + 0.5), 1.0, 6.0); put(d, ring(vec3(a.x, cy, a.z), 0.5, 0.07), 4.0); put(d, cyl(a - vec3(0.0, 0.8, 0.0), 0.08, 0.85), 2.0);
          a = q - vec3(1.4, -0.05, 0.0); put(d, gear(a, 0.82, 12.0, uTurn * 0.0 + uTime * 7.0 * p_d2, 0.2), 1.0); put(d, box(a - vec3(0.0, -0.75, -0.35), vec3(0.34, 0.3, 0.1)), 2.0);
          a = q - vec3(4.2 + 0.02 * p_d3 * sin(uTime * 40.0), 0.05, 0.0); float be = max(abs(length(a * vec3(1.0, 0.85, 1.0) - vec3(0.0, -0.25, 0.0)) - 0.72) - 0.04, -a.y - 0.38); put(d, be * 0.85, 5.0); put(d, seg(q - vec3(4.2, 0.05, 0.0), vec3(0.0, -1.1, 0.0), vec3(0.0, -0.2, 0.0), 0.06), 2.0); put(d, length(a - vec3(0.95 - 0.17 * p_d3 * (0.5 + 0.5 * sin(uTime * 16.0)), -0.05, 0.0)) - 0.13, 2.0);
        } else put(d, b, 1.0); }
        if (z > 46.0 && z < 80.0) put(d, gear((p - vec3(0.0, 0.2, -66.5)).xyz, 5.4, 60.0, uTurn * 0.12, 0.22), 1.0);
        if (z > 78.0 && z < 108.0) { vec3 q = p - vec3(0.0, 0.0, -94.0); put(d, box(q - vec3(0.0, -1.75, 0.0), vec3(4.2, 0.1, 2.6)), 2.0); put(d, box(q - vec3(0.0, -1.63, 0.0), vec3(2.7, 0.012, 1.7)), 7.0);
          vec3 l = q - vec3(uLens.x, 0.9, uLens.y); put(d, ring(l, 1.05, 0.075), 1.0); put(d, egg(l, vec3(1.0, 0.13, 1.0)) , 8.0); put(d, seg(l, vec3(1.1, 0.0, -0.1), vec3(3.4, 0.35, -2.8), 0.07), 1.0); put(d, seg(q, vec3(3.8, -1.7, -2.3), vec3(3.8, 2.0, -2.3), 0.13), 2.0); }
        if (z > 108.0 && z < 140.0) { vec3 q = p - vec3(0.0, 0.7, -126.0); float off = (p_tune - 0.62) * 5.0; put(d, gear(q - vec3(-4.0, 0.0, 0.0), 2.4, 24.0, uA, 0.25), 1.0); put(d, gear(q - vec3(0.0, off, 0.0), 1.6, 16.0, uB, 0.25), 5.0); put(d, gear(q - vec3(4.0, 0.0, 0.0), 2.4, 24.0, uB / -1.5, 0.25), 1.0); put(d, box(q - vec3(0.0, 0.0, -0.8), vec3(0.18, 3.6, 0.1)), 2.0); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { vec3 c = mix(vec3(0.022, 0.045, 0.110), vec3(0.030, 0.085, 0.190), smoothstep(-0.4, 0.7, rd.y)); float end = smoothstep(196.0, 214.0, -uEye.z); c += vec3(0.16, 0.30, 0.52) * exp(-length(rd.xy) * 4.5) * (0.7 + 0.35 * uBreath) * (1.0 - end * 0.8); c += vec3(0.35, 0.19, 0.06) * smoothstep(0.1, -0.9, rd.y) * 0.5 * (1.0 - end); return c; }`,
      shade: /* glsl */`
        vec3 room(vec3 r) { return mix(vec3(0.05, 0.08, 0.16), vec3(0.42, 0.62, 0.92), smoothstep(0.2, 0.9, r.y)) + vec3(1.0, 0.72, 0.38) * pow(max(dot(r, normalize(vec3(-0.45, 0.35, 0.82))), 0.0), 6.0) * 1.5 + vec3(0.9, 0.42, 0.14) * smoothstep(-0.2, -0.9, r.y) * 0.38 + vec3(0.12) * smoothstep(0.7, 1.0, vn(r.xy * 6.0)); }
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c, r = reflect(rd, n); float ao = 0.35 + 0.65 * open(p, n, 0.7), dif = max(dot(n, normalize(vec3(-0.45, 0.6, 0.65))), 0.0);
          float wear = fbm(p.xy * 2.3 + p.z);
          if (m < 1.5) { c = vec3(0.86, 0.60, 0.28) * (0.75 + 0.45 * wear) * (room(r) * 0.75 + dif * 0.35 + 0.03) ; }
          else if (m < 2.5) c = vec3(0.20, 0.27, 0.40) * (room(r) * 0.7 + dif * 0.5 + 0.05);
          else if (m < 3.5) { float f = pow(1.0 - max(dot(n, -rd), 0.0), 2.0); c = vec3(0.10, 0.15, 0.24) + room(r) * (0.12 + 0.6 * f) + vec3(1.0, 0.78, 0.42) * p_d0 * (0.75 * (1.0 - f) + 0.3); }
          else if (m < 4.5) { c = vec3(0.30, 0.22, 0.20) * (room(r) * 0.6 + dif * 0.4) + vec3(1.0, 0.42, 0.16) * p_d1 * (0.75 + 0.15 * sin(p.y * 9.0 - uTime * 2.0)); }
          else if (m < 5.5) c = vec3(0.95, 0.74, 0.40) * (room(r) * 0.95 + dif * 0.4 + 0.04 + 0.15 * p_d3);
          else if (m < 6.5) { float s = fract(p.x * 0.35 - uTime * 0.6); c = vec3(0.75, 0.38, 0.22) * (room(r) * 0.6 + 0.12) + vec3(0.55, 0.80, 1.0) * p_cur * smoothstep(0.35, 0.0, abs(s - 0.5)) * 1.1; }
          else if (m < 7.5) { vec2 q = p.xz - vec2(0.0, -94.0) - uSpot; float e = length(q) + (fbm(p.xz * 7.0) - 0.5) * 0.16, R = uHeat * 0.42; float lines = smoothstep(0.46, 0.5, abs(fract(p.z * 4.0) - 0.5)) * step(0.35, vn(vec2(p.x * 9.0, floor(p.z * 4.0)))) * step(abs(p.x), 2.2);
            c = vec3(0.80, 0.77, 0.68) * (0.25 + 0.35 * dif) * (1.0 - 0.45 * lines); c = mix(c, vec3(0.30, 0.17, 0.08), smoothstep(R + 0.35, R, e) * smoothstep(0.02, 0.3, uHeat) * 0.85); c = mix(c, vec3(0.02), smoothstep(R, R - 0.06, e) * smoothstep(0.5, 0.75, uHeat)); c += vec3(1.0, 0.48, 0.14) * smoothstep(0.07, 0.0, abs(e - R)) * smoothstep(0.6, 0.9, uHeat) * 1.2;
            vec2 f = p.xz - vec2(0.0, -94.0) - uLens; c += vec3(1.0, 0.93, 0.72) * (exp(-dot(f, f) * 260.0) * 1.6 + exp(-dot(f, f) * 12.0) * 0.25); float sh = length(f); c *= 1.0 - 0.5 * smoothstep(1.12, 1.02, sh) * smoothstep(0.12, 0.3, sh); }
          else { float f = pow(1.0 - max(dot(n, -rd), 0.0), 3.0); vec3 q = refract(rd, n, 0.7); c = sky(q) * 1.8 + vec3(0.32, 0.40, 0.50) * 0.35 + room(r) * (0.1 + 0.7 * f); }
          c *= ao; float d1 = length(p - vec3(-4.2, 0.3, -32.0)); c += vec3(1.0, 0.70, 0.35) * p_d0 * 0.5 / (1.0 + d1 * d1) * step(3.5, m); return mix(sky(rd), c, exp(-t * 0.030)); }`,
      air: `{ vec3 q = p - vec3(uLens.x, 0.0, uLens.y - 94.0); if (abs(q.z) < 3.0 && q.y > -1.63 && q.y < 9.0) { float R = q.y < 0.9 ? 1.0 * (q.y + 1.63) / 2.53 + 0.015 : 1.0; float e = length(q.xz); air += vec3(1.0, 0.86, 0.58) * smoothstep(R, R * 0.6, e) * min(d, 0.5) * (q.y < 0.9 ? 0.022 / (R + 0.12) : 0.035); } if (p_d0 > 0.01) air += vec3(1.0, 0.7, 0.35) * p_d0 * min(d, 1.0) * 0.05 / (0.3 + dot(p - vec3(-4.2, 0.35, -32.0), p - vec3(-4.2, 0.35, -32.0))); if (p_d1 > 0.01) air += vec3(1.0, 0.38, 0.12) * p_d1 * min(d, 1.0) * 0.03 / (0.3 + dot(p - vec3(-1.4, -0.1, -32.0), p - vec3(-1.4, -0.1, -32.0))); }` }, high)
    this.mote(500, 18, '#ffd59a', { size: 0.03, gain: 0.45, wander: 0.5 })
    this.ten(Array.from({ length: 10 }, (_, i) => { const a = i * 0.9; return [Math.cos(a) * 3.4, Math.sin(a) * 2, -160 - i * 3.6] as V3 }), '#ffd694', 1.4)
    this.add('exchange', new Swarm('exchange', { tint: ['#c9d8f5', BRASS, BLUE, '#f2dcae', '#ffb37a', BRASS], gain: [0.55, 0.12, 0.12, 0.12, 0.12, 0.35], pulse: [0, 0, 0, 0, 0, 0.7], pace: 0.4, pulseWidth: 24 }, 1.12, 0.72, 0.55), [0, 0.3, -64])
    this.add('smoke', new Swarm('smoke', { tint: ['#c8d2e2'], gain: 0, pulse: 0.8, pace: 0.2, pulseWidth: 12 }, 1, 0.8, 0.3, 0.2), [0, -1.6, -94])
    this.add('sparks', new Swarm('sparks', { tint: ['#ffe0a8'], gain: 1, pose: 1 }, 1, 1.7, 1), [0, 0, -214])
  }
  live(f: Frame) {
    const x = f.u, U = this.U, dt = f.still ? 0 : f.dt; this.run += dt * 0.9; U.uTurn.value = this.run
    // the burning-glass: it follows the hand, and heat gathers only while it is held still
    const on = x > 3.9 && x < 4.8, tx = f.p.hold > 0.5 ? 0 : clamp(f.x, -1, 1) * 1.7, tz = f.p.hold > 0.5 ? 0.3 : -clamp(f.y, -1, 1) * 0.9 + 0.2
    this.lens.x = near(this.lens.x, tx, 5, f.dt); this.lens.y = near(this.lens.y, tz, 5, f.dt); (U.uLens.value as THREE.Vector2).copy(this.lens)
    if (this.lens.distanceTo(this.held) > 0.16) { this.heat = near(this.heat, 0, 5, f.dt); if (this.heat < 0.05) this.held.copy(this.lens) } else if (on) this.heat = Math.min(1, this.heat + f.dt / 9)
    ;(U.uSpot.value as THREE.Vector2).copy(this.held); U.uHeat.value = this.heat; this.out.heat = this.heat
    // three wheels: the middle one turns only when its teeth meet the others
    const off = Math.abs(f.p.tune - 0.62), free = clamp(1 - off / 0.035); this.out.free = free; const jam = off < 0.2 && free < 0.5 ? Math.sin(f.t * 5) * 0.012 : 0
    this.a += dt * (free > 0.5 ? 0.45 : 0.25); if (free > 0.5) this.b = -this.a * 1.5; else this.b += jam * dt; U.uA.value = this.a; U.uB.value = this.b + jam
    this.here('exchange', x, 2.95, 3.72); this.here('smoke', x, 4, 4.75); const s = this.swarms.smoke; s.object.position.set(this.held.x, -1.6, -94 + this.held.y); s.show({ gain: smooth(0.45, 0.9, this.heat) * 1.2 })
    const k = this.here('sparks', x, 9.02, 11, 0.12); k.show({ pose: 1 - smooth(9.0, 9.7, x), gain: 0.22 + 0.78 * smooth(9.15, 9.5, x) }); this.wash.color = '#050d24'; this.wash.amount = smooth(9.3, 10, x) * 0.35
  }
  /** Words come round on an arc, as if fixed to the rim of a wheel. */
  words({ go, tall }: Phase) { const a = go * (tall ? 30 : 38), r = a * Math.PI / 180; return { opacity: clamp(1.25 - Math.abs(go) * 1.35), transform: `translate(${(-Math.sin(r) * 95).toFixed(2)}vw, ${((1 - Math.cos(r)) * 120).toFixed(2)}vh) rotate(${(-a).toFixed(2)}deg)` } }
}
