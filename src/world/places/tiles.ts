import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const way = (z: number) => Math.sin(z * 0.045) * 7 * smooth(-4, -30, z) * (1 - smooth(-228, -262, z)), at = (z: number, x: number, y: number, dz = 0): V3 => [way(z + dz) + x, y, z + dz]
/** PART TEN. An ochre plain under full sun, and one long line of tiles going over. You ride the wave. */
export default class Tiles extends Traced {
  bloom = { strength: 0.12, radius: 0.5, threshold: 0.92 }
  post = { grain: 0.03, vig: 0.35, bend: 0 }
  params = { x0: 0, x1: 0, x2: 0, chain: 0, alive: 0, run: 0, gap: 0, joint: 0, shut: 0, lit: 0 }
  rate = { x0: 6, x1: 6, x2: 6, chain: 30, run: 30, gap: 6, shut: 9 }
  keys: Key[] = [
    { u: 0, pos: [5.4, 2.1, 9], look: [0, 1.4, -8], fov: 46 }, { u: 0.9, pos: at(-6, 3.4, 2.6), look: at(-26, 0, 0.6), fov: 52 }, { u: 1.4, pos: at(-22, -2.8, 2.2), look: at(-42, 0, 0.8), fov: 54 }, { u: 1.8, pos: at(-40, 2.6, 3), look: [0, 0.6, -64], fov: 52 },
    { u: 2, pos: [0, 2.6, -48], look: [0, 1.4, -62], fov: 48 }, { u: 2.45, pos: [0, 2.8, -51], look: [0, 0.6, -62], fov: 48 }, { u: 2.74, pos: at(-72, -3.4, 3.4), look: at(-92, 0, 0.8), fov: 56 },
    { u: 3, pos: [1.4, 2.6, -97.5], look: [0, 2.4, -114], fov: 48 }, { u: 3.45, pos: [0, 2.8, -99.4], look: [0, 1.7, -112], fov: 48 }, { u: 3.74, pos: at(-124, 3.4, 3.4), look: at(-146, 0, 0.8), fov: 56 },
    { u: 4, pos: [0, 5.4, -151], look: [0, 0.8, -165], fov: 48 }, { u: 4.45, pos: [0, 6, -153.4], look: [0, -1, -164], fov: 48 }, { u: 4.74, pos: at(-178, -3.2, 3.2), look: at(-198, 0, 0.8), fov: 56 },
    { u: 5, pos: [1.6, 4, -201], look: [0, 0.9, -214], fov: 48 }, { u: 5.45, pos: [0, 4.6, -203.5], look: [0, -0.4, -214], fov: 48 }, { u: 5.8, pos: at(-226, 3.4, 3.4), look: at(-246, 0, 0.8), fov: 56 }, { u: 6.5, pos: [2.6, 2.6, -262], look: [0, 0.9, -282], fov: 52 },
    { u: 7, pos: [-2.8, 2.2, -286], look: [0, 0.9, -304], fov: 52 }, { u: 7.95, pos: [2.8, 2.2, -314], look: [0, 0.9, -334], fov: 52 }, { u: 8.6, pos: [3.4, 3.4, -326], look: [0, 1, -344], fov: 50 },
    { u: 9.1, pos: [2, 6, -338], look: [0, 0, -350], fov: 50 }, { u: 9.5, pos: [0, 34, -346], look: [0, 0, -352], fov: 48 }, { u: 10, pos: [0, 78, -350], look: [0, 0, -352], fov: 42 },
  ]
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uFront: u(0), uField: u(0) })
    this.field({ steps: 90, far: 230, stride: 0.9,
      extra: /* glsl */`
        float way(float z) { return sin(z * 0.045) * 7.0 * smoothstep(-4.0, -30.0, z) * (1.0 - smoothstep(-228.0, -262.0, z)); }
        float tile(vec3 q, float a) { q.z += 0.11; q.yz = rot(a) * q.yz; return box(q - vec3(0.0, 0.95, 0.11), vec3(0.5, 0.93, 0.10)) - 0.02; }
        float lean(float s) { return 1.12 * smoothstep(-0.2, 2.6, s); }`,
      map: /* glsl */`float map(vec3 p) {
        float d = 1e5; M = 0.0; put(d, p.y, 1.0); vec3 q;
        bool stop = (p.z < -54.0 && p.z > -70.0) || (p.z < -107.0 && p.z > -121.0) || (p.z < -155.5 && p.z > -175.0) || (p.z < -207.0 && p.z > -221.0);
        if (p.z < 1.0 && p.z > -346.0) { float x = way(p.z); if (abs(p.x - x) < 4.0 && p.y < 3.6) { float k = floor(-p.z / 0.92); for (int i = -2; i < 2; i++) { float j = k + float(i); float z = -(j + 0.5) * 0.92; bool s = (z < -54.0 && z > -70.0) || (z < -107.0 && z > -121.0) || (z < -155.5 && z > -175.0) || (z < -207.0 && z > -221.0); if (s || j < 0.0) continue; q = p - vec3(way(z), 0.0, z); float sl = cos(z * 0.045) * 0.315 * smoothstep(-4.0, -30.0, z) * (1.0 - smoothstep(-228.0, -262.0, z)); q.xz = rot(sl) * q.xz; put(d, tile(q, lean(uFront - j)), 2.0 + 0.4 * hash(vec2(j, 1.0))); } } else d = min(d, max(abs(p.x - x) - 3.0, max(p.y - 3.0, 0.3))); }
        if (p.z < -52.0 && p.z > -72.0) { for (int i = 0; i < 3; i++) { q = p - vec3(-4.2 + float(i) * 1.5, 0.0, -59.0 - float(i) * 0.8); q.xz = rot(-0.5) * q.xz; float f = i == 0 ? p_x0 : i == 1 ? p_x1 : p_x2; put(d, tile(q, 1.545 * f), 3.0); }
          float k = clamp(floor((p.x - 0.4) / 0.86 + 0.5), 0.0, 6.0); for (int i = -1; i < 2; i++) { float j = clamp(k + float(i), 0.0, 6.0); q = p - vec3(0.4 + j * 0.86, 0.0, -61.0); q = vec3(q.z, q.y, -q.x); float a = lean(p_chain - j); if (j > 5.5) { q.y /= 1.45; a = 1.545 * smoothstep(-0.2, 2.6, p_chain - j); } put(d, tile(q, a), j > 5.5 ? 4.0 : j < 0.5 ? 5.0 : 2.0); } }
        if (p.z < -104.0 && p.z > -124.0) { q = p - vec3(0.0, 1.35, -114.0); float R = length(q.xz) - 5.0; put(d, max(max(R, abs(q.y) - 1.5), q.z - 1.5 - 0.1 * vn(p.xy * 2.0)) , 6.0); }
        if (p.z < -153.0 && p.z > -178.0) { vec3 c = p - vec3(0.0, 0.0, -165.0); float a = atan(c.x, c.z), N = 36.0, k = floor((a + 3.14159) / 6.28318 * N); for (int i = -1; i < 2; i++) { float j = mod(k + float(i), N), b = (j + 0.5) / N * 6.28318 - 3.14159; if (j > N - 2.5) continue; q = c; q.xz = rot(-b) * q.xz; q = q - vec3(0.0, 0.0, 5.2); q = vec3(q.z, q.y, -q.x); float f = lean(p_run - j); if (p_gap > 0.01 && j > 17.5) f = j < 18.5 ? 1.545 * p_gap : 0.0; put(d, tile(q, f), j < 0.5 ? 5.0 : 2.0 + 0.4 * hash(vec2(j, 2.0))); }
          float ring1 = smoothstep(34.0, 36.0, p_run) * (1.0 - step(0.01, p_gap)); q = c - vec3(0.0, 2.6, 0.0); put(d, max(abs(length(q * vec3(1.0, 0.8, 1.0)) - 1.1) - 0.07, -q.y - 0.75), 7.0); put(d, seg(c, vec3(-2.0, 0.0, 0.0), vec3(-2.0, 4.2, 0.0), 0.1), 8.0); put(d, seg(c, vec3(2.0, 0.0, 0.0), vec3(2.0, 4.2, 0.0), 0.1), 8.0); put(d, seg(c, vec3(-2.2, 4.2, 0.0), vec3(2.2, 4.2, 0.0), 0.12), 8.0); put(d, length(q - vec3(ring1 * 0.5 * sin(uTime * 5.0), -0.9, 0.0)) - 0.2, 8.0); }
        if (p.z < -206.0 && p.z > -222.0) { q = p - vec3(0.0, 0.14, -214.0); vec2 h = abs(q.xz) - vec2(3.8, 2.4); float w = abs(max(h.x, h.y)) ; float loop1 = length(vec2(w, q.y)) - 0.10; for (int i = 0; i < 4; i++) { float jx = i == 0 ? -2.2 : i == 1 ? 2.2 : i == 2 ? -2.2 : 2.2, jz = i < 2 ? 2.4 : -2.4; vec3 e = q - vec3(jx, 0.0, jz); bool open1 = abs(p_joint - float(i)) < 0.5; if (open1) loop1 = max(loop1, 0.42 - abs(e.x) + step(0.6, abs(e.z)) * -9.0); put(d, cyl(vec3(abs(e.x) - 0.5, e.y, e.z), 0.17, 0.2), 8.0); if (open1) { vec3 s = e - vec3(-0.5, 0.24, 0.0); s.xy = rot(0.8 * (1.0 - p_shut)) * s.xy; put(d, box(s - vec3(0.5, 0.0, 0.0), vec3(0.56, 0.045, 0.1)), 7.0); } else put(d, box(e - vec3(0.0, 0.24, 0.0), vec3(0.56, 0.045, 0.1)), 7.0); } put(d, loop1, 7.0);
          vec3 b = q - vec3(-3.8, 0.35, 0.0); b = b.xzy; put(d, cyl(b, 0.42, 0.8), 9.0); put(d, cyl(b - vec3(0.0, 0.88, 0.0), 0.15, 0.1), 7.0); b = q - vec3(3.8, 0.0, 0.0); put(d, cyl(b - vec3(0.0, 0.25, 0.0), 0.4, 0.3), 8.0); put(d, length(b - vec3(0.0, 1.15, 0.0)) - 0.72, 10.0); }
        if (uField > 0.01 && p.z < -330.0) { vec2 c = floor(p.xz / 1.7); for (int i = 0; i < 1; i++) { vec2 o = (c + 0.5) * 1.7; vec2 v = o - vec2(0.0, -352.0); float a = mix(0.0, atan(v.x, v.y) * 2.0 + 0.5 * sin(length(v) * 0.12), uField); q = vec3(p.x - o.x, p.y, p.z - o.y); q.xz = rot(a) * q.xz; if (length(v) > 3.0) put(d, box(q - vec3(0.0, 0.1 * uField, 0.0), vec3(0.09, 0.1, 0.72) * uField) - 0.01, 2.1); } vec2 e = 0.85 - abs(p.xz - (c + 0.5) * 1.7); if (p.y < 0.5) d = min(d, min(e.x, e.y) + 0.12); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float h = max(rd.y, 0.0); vec3 c = mix(vec3(0.93, 0.86, 0.70), vec3(0.16, 0.46, 0.76), pow(smoothstep(0.0, 0.5, h), 0.6)); float cl = fbm(rd.xz / (h + 0.12) * 0.7 + uTime * 0.012); c = mix(c, vec3(1.0, 0.97, 0.90), smoothstep(0.55, 0.85, cl) * smoothstep(0.03, 0.22, h) * 0.75); return c; }`,
      shade: /* glsl */`const vec3 L = vec3(-0.55, 0.62, 0.56);
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c;
          if (m < 1.5) { float f = fbm(p.xz * 0.16), g = fbm(p.xz * 2.2); c = mix(vec3(0.80, 0.55, 0.24), vec3(0.92, 0.70, 0.36), f) * (0.86 + 0.22 * g); vec2 w = p.xz + vec2(fbm(p.xz * 0.35), fbm(p.zx * 0.35)) * 3.0; vec2 cr = abs(fract(w / 3.3) - 0.5); c *= 1.0 - 0.30 * smoothstep(0.485, 0.498, max(cr.x, cr.y)) * exp(-t * 0.03); if (p_shut > 0.9 && abs(p.z + 214.0) < 9.0) c += vec3(1.0, 0.75, 0.3) * 0.5 / (1.0 + dot(p - vec3(3.8, 1.0, -214.0), p - vec3(3.8, 1.0, -214.0)) * 0.5); }
          else if (m < 2.5) { float k = fract(m * 7.3); c = mix(vec3(0.96, 0.90, 0.76), vec3(0.86, 0.74, 0.56), k); } else if (m < 3.5) c = vec3(0.56, 0.60, 0.62); else if (m < 4.5) c = vec3(0.16, 0.24, 0.36); else if (m < 5.5) c = vec3(0.82, 0.30, 0.16); else if (m < 6.5) c = vec3(0.60, 0.42, 0.24) * (0.8 + 0.35 * fbm(p.xz * 3.0 + p.y * 4.0)); else if (m < 7.5) { c = vec3(0.86, 0.50, 0.24); c += vec3(1.0, 0.8, 0.5) * 0.5 * pow(max(dot(reflect(rd, n), L), 0.0), 20.0); } else if (m < 8.5) c = vec3(0.24, 0.20, 0.18); else if (m < 9.5) c = p.z > -213.6 ? vec3(0.80, 0.30, 0.16) : vec3(0.20, 0.26, 0.34); else { float f = pow(1.0 - max(dot(n, -rd), 0.0), 2.0); c = mix(vec3(0.62, 0.66, 0.66), vec3(1.0), f) ; if (p_shut > 0.5) return mix(vec3(1.0, 0.86, 0.50), vec3(1.0, 0.98, 0.88), 1.0 - f) * (0.7 + 0.4 * p_shut); }
          float sh = sunlit(p + n * 0.02, L, 14.0); vec3 li = vec3(1.22, 1.06, 0.80) * max(dot(n, L), 0.0) * sh + vec3(0.34, 0.40, 0.50) * (0.6 + 0.4 * n.y) * (0.45 + 0.55 * open(p, n, 0.6)) + vec3(0.30, 0.18, 0.06) * max(-n.y * 0.5 + 0.3, 0.0); c *= li; return mix(c, sky(vec3(rd.x, 0.02, rd.z)), 1.0 - exp(-t * 0.0042)); }` }, high)
    this.mote(260, 22, '#fff0c8', { size: 0.05, gain: 0.35, wander: 0.5, drift: [0.5, 0, 0.1] })
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 2.3 : -2.3, 1.1, -296 - i * 4.4] as V3), '#ff9d3c', 1.6)
    this.add('profusion', new Swarm('profusion', { tint: ['#fff6de'], gain: 0.9, pulse: 0.6, pace: 0.07, pulseWidth: 9 }, 1.4, 1.1, 0.1), [0, 0, -14])
    this.add('lily', new Swarm('lily', { tint: ['#7a5230', '#fff0c4', '#fffdf2'], gain: [0.95, 0, 0], pose: [0, 1, 1] }, 1.12, 1.05, 0.1), [0, 2.95, -110.7])
  }
  eye(k: { pos: V3; look: V3 }) { k.pos[1] = Math.max(k.pos[1], 1.1) }
  live(f: Frame) {
    const x = f.u, z = this.at.z; this.U.uFront.value = x < 0.02 ? 0.4 : (-z + 8 * smooth(0, 0.4, x)) / 0.92 - 5 * (1 - smooth(0, 0.3, x)); if (x > 8.95) this.U.uFront.value = 400
    this.U.uField.value = smooth(9.02, 9.7, x)
    const s = this.here('profusion', x, -1, 1.5); s.object.position.set(f.still ? 0 : (f.t * 0.35) % 8 - 4, 0, this.at.z - 14); s.light = 0.16
    this.here('lily', x, 2.95, 3.76); const a = f.p.alive; this.swarms.lily.show({ pose: [a, 1 - smooth(0, 0.55, a), 1 - smooth(0.35, 1, a)], gain: [0.95, a > 0.02 ? 0.9 : 0.5, smooth(0.3, 0.6, a) * 0.95] })
    this.wash.color = '#5a3a22'; this.wash.amount = smooth(9.8, 10, x) * 0.7; void clamp; void near
  }
  /** Words stand up like a tile and are knocked flat by what follows. */
  words({ go }: Phase) { const a = Math.abs(go); return { opacity: clamp(1.4 - a * 1.5), transform: `perspective(1100px) translateY(${(a * 22).toFixed(1)}vh) rotateX(${(go < 0 ? -go * 82 : -go * 82).toFixed(1)}deg)` } }
}
