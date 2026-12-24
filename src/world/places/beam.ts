import * as THREE from 'three'
import type { V3 } from '../../engine/types'
import { Swarm, clamp, lerp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const A = [0, 1.7, 3.4, 5.1], turn = (a: number, p: V3): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)], foot = (a: number) => turn(a, [0, 0, -4])
const key = (x: number, a: number, pos: V3, look: V3, fov = 54): Key => ({ u: x, pos: turn(a, pos), look: turn(a, look), fov })
/** PART TWELVE. A dark round hall with a hole in the roof. The day turns, and the beam goes round with it. */
export default class Beam extends Traced {
  bloom = { strength: 0.42, radius: 0.75, threshold: 0.86 }
  post = { grain: 0.045, vig: 0.75, bend: 0 }
  params = { l0: 0, l1: 0, l2: 0, ka: 0, kb: 0, kc: 0, which: -1, lamp: 1, clear: 0, held: 0, lit: 0 }
  rate = { l0: 2.4, l1: 2.4, l2: 2.4, which: 60, clear: 2, lamp: 2.4 }
  keys: Key[] = [
    key(0, 0, [0, 3, 11.5], [0, 6.4, -4], 62), key(0.6, 0, [-1, 2.6, 10], [0, 8, -4], 62), key(1.2, 0, [-3.6, 2.4, 8], [0, 3.2, -4], 58), key(2, A[0], [0, 3, 8.4], [0, 3.4, -4]), key(2.45, A[0], [0, 4.2, 7.6], [0, 1.9, -4], 52), key(2.76, A[0] + 0.5, [2, 2.2, 9], [0, 4, -4], 58),
    key(3, A[1], [0, 2.8, 5.6], [0, 2.6, -4]), key(3.45, A[1], [0, 3.7, 6.6], [0, 1.0, -4], 48), key(3.76, A[1] + 0.5, [2, 2.2, 9], [0, 4, -4], 58),
    key(4, A[2], [0, 2.6, 7.4], [0, 3, -4]), key(4.45, A[2], [0, 3.5, 7.6], [0, 1.6, -4], 52), key(4.76, A[2] + 0.5, [2, 2.2, 9], [0, 4, -4], 58),
    key(5, A[3], [0, 2.8, 6.6], [0, 3, -4]), key(5.45, A[3], [0, 3.4, 6.2], [0, 1.0, -4], 50), key(5.8, A[3] + 0.5, [1.6, 2.2, 9], [0, 4.4, -4], 58),
    key(7, 6.5, [0, 2.6, 9.5], [0, 3, -4], 58), key(7.95, 7.5, [0, 2.6, 9.5], [0, 3, -4], 58), key(8.7, 8, [0, 3, 8], [0, 2.6, -4], 56), key(9.2, 8.2, [0, 4.6, 3.4], [0, 0, -4], 52), key(9.7, 8.2, [0, 2.6, -0.4], [0, 0, -4], 48), key(10, 8.2, [0, 1.3, -2.6], [0, 0, -4.4], 46),
  ]
  private ang = 0
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uFoot: u(new THREE.Vector3()), uR: u(1.3), uSand: u(0), uFire: u(0), uPlace: u(0) })
    this.field({ steps: 96, far: 70,
      extra: /* glsl */`vec3 local(vec3 p) { vec3 q = p - uFoot; float a = atan(-uFoot.x, -uFoot.z); q.xz = rot(-a) * q.xz; return q; }
        float star(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566; a = mod(a + k * 0.5, k) - k * 0.5; vec2 q = length(p) * vec2(sin(abs(a)), cos(a)); vec2 A1 = vec2(0.0, r), B1 = vec2(r * 0.45 * sin(0.6283), r * 0.45 * cos(0.6283)); vec2 e = B1 - A1; return dot(q - A1, normalize(vec2(-e.y, e.x))); }`,
      map: /* glsl */`float map(vec3 p) { float r = length(p.xz), free = p.y < 12.0 ? 14.0 - r : max(14.0 - length(p - vec3(0.0, 12.0, 0.0)), 2.5 - r); M = 1.0;
          if (p.y < 9.0 && r > 10.0) { float k = 0.7854, a = mod(atan(p.x, p.z) + k * 0.5, k) - k * 0.5; vec2 q = r * vec2(sin(a), cos(a)); free = max(free, min(1.75 - length(q - vec2(0.0, 13.6)), 5.4 - p.y + 0.0)); float col = max(length(vec2(abs(q.x) - 2.3, q.y - 13.1)) - 0.34 - 0.02 * cos(atan(abs(q.x) - 2.3, q.y - 13.1) * 14.0), p.y - 8.0); free = min(free, col); free = min(free, max(abs(p.y - 8.3) - 0.35, 13.0 - r)); }
          float d = free; put(d, p.y - uSand * 0.05 * (sin(p.x * 5.0 + 2.0 * vn(p.xz)) + 1.0), 2.0); if (length(p - uFoot) > 9.5) return d; vec3 q = local(p), w;
          if (uPlace < 1.5 && uPlace > 0.5) { put(d, max(length(q - vec3(0.0, 0.95, 0.0)) - 0.62, 0.54 - length(q - vec3(0.0, 1.12, 0.0))), 3.0); d = min(d, max(d, 0.0)); put(d, cyl(q - vec3(0.0, 0.2, 0.0), 0.16, 0.24), 3.0);
            for (int i = 0; i < 3; i++) { float on = i == 0 ? p_l0 : i == 1 ? p_l1 : p_l2, h = 2.5 + float(i) * 1.05; w = q - vec3(0.0, h, h * 0.154); float side = i == 1 ? -1.0 : 1.0; w.x -= side * 1.35; w.xz = rot(side * 1.7 * (1.0 - on)) * w.xz; w.x += side * 1.35; float R = 1.28 - 0.2 * float(i); put(d, ring(w, R, 0.07), 3.0); put(d, egg(w, vec3(R, 0.10, R)), 4.0); put(d, seg(q, vec3(side * 1.35, 0.0, h * 0.154), vec3(side * 1.35, h, h * 0.154), 0.05), 3.0); } }
          else if (uPlace > 1.5 && uPlace < 2.5) { w = q - vec3(0.0, 1.75, 0.0); float b = box(w, vec3(1.05, 1.3, 0.85)) - 0.04; float body = smin(egg(w - vec3(0.0, -0.45, 0.0), vec3(0.62, 0.95, 0.5)), egg(w - vec3(0.0, 0.82, 0.02), vec3(0.32, 0.4, 0.34)), 0.25); body = smin(body, seg(vec3(abs(w.x), w.yz), vec3(0.45, 0.25, 0.0), vec3(0.42, -0.45, 0.34), 0.13), 0.15); float ball = length(w - vec3(0.0, -0.4, 0.0)) - 0.82; float st = max(star(w.xy, 1.25), abs(w.z) - 0.28); float rough = 0.05 * vn3(w * 7.0);
            b = max(b, body - (1.0 - p_ka) * 1.7 - rough * step(0.01, p_ka) * step(p_ka, 0.99)); b = max(b, ball - (1.0 - p_kb) * 1.5 - rough * step(0.01, p_kb) * step(p_kb, 0.99)); b = max(b, st - (1.0 - p_kc) * 1.3 - rough * step(0.01, p_kc) * step(p_kc, 0.99)); put(d, b * 0.8, 5.0); put(d, cyl(q - vec3(0.0, 0.2, 0.0), 1.5, 0.2), 2.5);
            float chips = max(max(p_ka, p_kb), p_kc) + min(p_ka + p_kb, 1.0) * 0.5; if (q.y < 0.7 && length(q.xz) < 2.6) { vec2 c = floor(q.xz / 0.34); float h = hash(c); if (h < chips * 0.55 && length(c * 0.34) > 1.0) { w = q - vec3((c.x + 0.5) * 0.34, 0.07, (c.y + 0.5) * 0.34); w.xy = rot(h * 9.0) * w.xy; put(d, box(w, vec3(0.05 + 0.06 * h, 0.05, 0.08)) * 0.7, 5.0); } else d = min(d, max(0.05, q.y)); } }
          else if (uPlace > 2.5 && uPlace < 3.5) { put(d, cyl(q - vec3(0.0, 0.05, 0.0), 1.9, 0.05), 2.5); } else if (uPlace > 3.5 && uPlace < 4.5) { put(d, cyl(q - vec3(0.0, 0.12, 0.0), 1.1, 0.12) - 0.02, 2.5); }
          return d; }`,
      sky: `vec3 sky(vec3 rd) { return vec3(1.0, 0.97, 0.86) * 1.1; }`,
      shade: /* glsl */`vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c = vec3(0.30, 0.38, 0.35); float r = length(p.xz);
          if (m < 1.5) { c = mix(vec3(0.24, 0.32, 0.30), vec3(0.38, 0.45, 0.41), fbm3(p * 0.6)); if (p.y > 12.5) { vec3 q = p - vec3(0.0, 12.0, 0.0); float la = asin(clamp(q.y / 14.0, 0.0, 1.0)), lo = atan(q.x, q.z); vec2 g = vec2(fract(lo / 6.28318 * 28.0), fract(la * 5.2)); vec2 e = min(g, 1.0 - g); float k = min(e.x * 1.1, e.y); c *= mix(1.0, 0.55, smoothstep(0.10, 0.14, k)) * mix(1.0, 0.7, smoothstep(0.22, 0.25, k)); } else c *= 0.92 + 0.08 * step(0.03, fract(p.y * 0.8)); }
          else if (m < 2.6) { float a = atan(p.x, p.z); float ring1 = step(0.04, abs(fract(r / 2.0) - 0.5) * 2.0 - 0.0), spoke = smoothstep(0.0, 0.03, abs(fract(a / 6.28318 * 16.0 + 0.5 * floor(r / 2.0)) - 0.5) * r * 0.3); c = mix(vec3(0.30, 0.36, 0.33), vec3(0.46, 0.49, 0.43), hash(vec2(floor(r / 2.0), floor(a / 6.28318 * 16.0 + 0.5 * floor(r / 2.0))))) * mix(0.6, 1.0, spoke) * (0.85 + 0.25 * fbm(p.xz * 2.0)); c = mix(c, mix(vec3(0.80, 0.58, 0.46), vec3(0.96, 0.80, 0.64), 0.5 + 0.5 * sin(p.x * 5.0 + 2.0 * vn(p.xz))), uSand); }
          else if (m < 3.5) c = vec3(0.72, 0.52, 0.26); else if (m < 4.5) c = vec3(0.60, 0.82, 0.80); else c = vec3(0.90, 0.88, 0.82);
          vec3 ax = normalize(vec3(0.0, 26.0, 0.0) - uFoot), a = p - uFoot; float q = length(a - ax * dot(a, ax)); float inb = smoothstep(uR * 1.12, uR * 0.92, q); float dir = 0.0; if (inb > 0.0) dir = inb * max(dot(n, ax), 0.0) * (m > 3.5 && m < 4.5 ? 1.0 : sunlit(p + n * 0.03, ax, 7.0));
          vec3 b = uFoot + vec3(0.0, 0.8, 0.0) - p; float bd = dot(b, b); vec3 bl = b / sqrt(bd); float bounce = (0.35 + 0.65 * max(dot(n, bl), 0.0)) * (3.2 / (3.0 + bd)) * 1.0 + 0.16 * exp(-bd * 0.006); float ao = open(p, n, 0.7);
          vec3 li = vec3(1.0, 0.95, 0.80) * (dir * mix(0.82, 0.5, uSand) + bounce * ao * mix(1.0, 0.55, uSand)) + vec3(0.27, 0.37, 0.35) * (0.6 + 0.4 * n.y) * ao; li += vec3(1.0, 0.55, 0.2) * uFire * 2.2 / (1.0 + dot(p - uFoot - vec3(0.0, 1.6, 0.0), p - uFoot - vec3(0.0, 1.6, 0.0)));
          vec3 o = c * li; if (m > 2.6 && m < 4.6) { vec3 rf = reflect(rd, n); o += vec3(1.0, 0.95, 0.8) * (pow(max(dot(rf, ax), 0.0), 18.0) * inb + 0.10 * pow(1.0 - max(dot(n, -rd), 0.0), 3.0)); } return o; }`,
      depth: /* glsl */`{ vec3 ax = normalize(vec3(0.0, 26.0, 0.0) - uFoot), o = ro - uFoot; float R = uR * 1.1; vec3 a1 = rd - ax * dot(rd, ax), b1 = o - ax * dot(o, ax); float A1 = dot(a1, a1), B1 = dot(a1, b1), C1 = dot(b1, b1) - R * R, D1 = B1 * B1 - A1 * C1; if (D1 > 0.0) { float s = sqrt(D1), t0 = max((-B1 - s) / A1, 0.0), t1 = min((-B1 + s) / A1, hit ? t : 60.0); if (t1 > t0) { float sum = 0.0, st = (t1 - t0) / 6.0; for (int i = 0; i < 6; i++) { vec3 p = ro + rd * (t0 + (float(i) + 0.5) * st); vec3 e = p - uFoot; float q = length(e - ax * dot(e, ax)); float lens = uPlace > 0.5 && uPlace < 1.5 ? 1.0 : 1.0; sum += smoothstep(uR * 1.1, uR * 0.4, q) * (0.35 + 1.1 * vn3(p * 1.3 + vec3(0.0, -uTime * 0.10, uTime * 0.05))) * lens; } air += vec3(1.0, 0.95, 0.80) * sum * st * mix(0.20, 0.05, uSand) * (0.9 + 0.2 * uBreath); } }
        if (uFire > 0.01) { vec3 c1 = uFoot + vec3(0.0, 1.55, 0.0) - ro; float k = max(dot(c1, rd), 0.0); vec3 e = c1 - rd * k; e.y *= 0.5; air += vec3(1.0, 0.62, 0.24) * uFire * exp(-dot(e, e) * (22.0 + 6.0 * sin(uTime * 3.0))) * 1.4; } }` }, high)
    this.mote(300, 13, '#fff3d0', { size: 0.035, gain: 0.3, wander: 0.5, drift: [0, -0.03, 0] })
    this.ten(Array.from({ length: 10 }, (_, i) => turn(6.9 - 0.75 + i * 0.17, [0, 1.4 + (i % 2) * 0.5, -9.4])), '#ffe9b0', 1.5)
    const g = this.add('ghosts', new Swarm('ghosts', { tint: ['#bfe9dc', '#cfe0ff', '#f0d7ff'], gain: 0 }, 1, 1, 0.8), foot(A[2])); g.object.rotation.y = A[2]
    const k = this.add('keyed', new Swarm('keyed', { tint: ['#ffe6a6'], gain: 0.85, pose: 1 }, 0.9, 0.95, 0.35, 1), [foot(A[3])[0], 0.2, foot(A[3])[2]]); k.object.rotation.y = A[3]
  }
  live(f: Frame) {
    const x = f.u, st = (a: number, b: number) => smooth(a, b, x), P = f.p
    this.ang = A[0] + (A[1] - A[0]) * st(2.76, 3) + (A[2] - A[1]) * st(3.76, 4) + (A[3] - A[2]) * st(4.76, 5) + 1.4 * st(5.8, 7) + 1.7 * st(7.2, 8.9)
    ;(this.U.uFoot.value as THREE.Vector3).set(...foot(this.ang)); this.U.uPlace.value = x < 2.88 ? 1 : x < 3.88 ? 2 : x < 4.88 ? 3 : x < 5.95 ? 4 : 5
    const all = x < 2.9 && x > 1.5 ? (P.l0 + P.l1 + P.l2) / 3 : 0; this.U.uR.value = lerp(1.45, 0.42, all * all) - 0.5 * st(4.9, 5.1) * (1 - st(5.7, 6)) * P.clear + st(9, 9.8) * 1.6; this.U.uFire.value = smooth(0.9, 1, all); this.U.uSand.value = st(8.9, 9.5)
    const w = Math.round(P.which), g = this.here('ghosts', x, 3.95, 4.72); g.show({ gain: [0, 1, 2].map(i => i === w ? [0.8, 0.7, 0.16][i] : 0), pose: 1 - P.lamp, pulse: w === 2 ? [0, 0, 0.8] : 0.2, pulseWidth: 12, pace: 0.12 })
    const k = this.here('keyed', x, 4.95, 5.8); k.show({ pose: 1 - P.clear }); k.light = 0.45 + 0.55 * P.clear
    this.wash.color = '#f3c7a4'; this.wash.amount = smooth(9.8, 10, x); void clamp; void near
  }
  /** Words come into focus, and go out of it. */
  words({ go }: Phase) { const a = Math.abs(go); return { opacity: clamp(1.25 - a * 1.35), blur: a * a * 16, transform: `scale(${(1 - go * 0.13).toFixed(3)})` } }
}
