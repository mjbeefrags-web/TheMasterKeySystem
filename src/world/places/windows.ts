import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const S1 = -36, S2 = -70, S3 = -100, S4 = -138, END = S4 - 84
/** PART EIGHTEEN. Between tall houses at the blue hour, at the height of the third floor. Somebody lives behind every light. */
export default class Windows extends Traced {
  bloom = { strength: 0.42, radius: 0.7, threshold: 0.72 }
  post = { grain: 0.034, vig: 0.6, bend: 0 }
  params = { t0: 1, t1: 1, t2: 1, t3: 1, t4: 1, lens: 0, give: 1, take: 1, att: 0, lit: 0 }
  rate = { lens: 1.4, give: 2, take: 2, att: 1.1 }
  keys: Key[] = [
    { u: 0, pos: [0, 3.4, 10], look: [0, 4.4, -20], fov: 54 }, { u: 1, pos: [-2.4, 3.2, -4], look: [1.4, 3.6, -24], fov: 54 }, { u: 1.75, pos: [1.6, 3.6, -18], look: [0.4, 3.4, S1], fov: 54 },
    { u: 2, pos: [0, 3.6, S1 + 15], look: [0, 3.9, S1], fov: 50 }, { u: 2.45, pos: [0, 3.4, S1 + 14], look: [0, 1.0, S1], fov: 50 }, { u: 2.76, pos: [9.3, 3.8, S1 + 1], look: [8.6, 5, S2 + 8], fov: 58 },
    { u: 3, pos: [2, 4, S2 + 10], look: [0, 12, S2 - 10], fov: 54 }, { u: 3.45, pos: [0, 4, S2 + 8], look: [0, 11, S2 - 10], fov: 54 }, { u: 3.76, pos: [-2, 3.8, S2 - 6], look: [0, 4, S3 - 6], fov: 56 },
    { u: 4, pos: [0, 3.8, S3 + 17], look: [0, 4.2, S3], fov: 52 }, { u: 4.45, pos: [0, 4, S3 + 17], look: [0, 1.2, S3], fov: 52 }, { u: 4.76, pos: [0.8, 3.4, S3 - 2], look: [0, 3.6, S4 + 6], fov: 56 },
    { u: 5, pos: [0, 3.4, S4 + 14], look: [0, 3.6, S4], fov: 50 }, { u: 5.45, pos: [0, 3.2, S4 + 13], look: [0, 1.2, S4], fov: 50 }, { u: 5.8, pos: [-9.3, 3.6, S4 + 1], look: [-8.4, 4.2, S4 - 20], fov: 58 },
    { u: 7, pos: [-1.4, 3.6, S4 - 24], look: [0.8, 4.2, S4 - 50], fov: 56 }, { u: 7.95, pos: [1.4, 3.6, S4 - 46], look: [0, 4, END], fov: 56 }, { u: 8.7, pos: [0, 3.4, S4 - 56], look: [0, 3.6, END], fov: 54 },
    { u: 9.3, pos: [0, 3.0, END + 16], look: [0, 0.9, END], fov: 52 }, { u: 10, pos: [0, 3, END + 3], look: [0, 2.9, END], fov: 48 },
  ]
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uOut: u(0) })
    this.field({ steps: 88, far: 130, stride: 0.9,
      extra: /* glsl */`
        const vec2 G = vec2(2.25, 2.8);
        /* a wall of windows: a.x along it, a.y up it, a.z out of it */
        float wall(vec3 a) { vec2 c = (fract(a.xy / G + 0.5) - 0.5) * G; float w = -a.z; w = max(a.z, -max(box2(c, vec2(0.52, 0.82)), a.z - 1.0) * step(-0.35, a.z)); float hole = max(box2(c, vec2(0.52, 0.82)), -0.28 - a.z); w = max(a.z, -hole); w = min(w, max(box2(c + vec2(0.0, 0.90), vec2(0.66, 0.07)), a.z - 0.14)); w = min(w, max(min(abs(c.x), abs(c.y - 0.2)) - 0.03, max(box2(c, vec2(0.52, 0.82)), max(a.z + 0.10, -0.2 - a.z)))); return w; }
        float wave(vec2 p) { return 0.04 * sin(p.x * 1.3 + uTime * 0.6) * sin(p.y * 0.8 - uTime * 0.4) + 0.05 * (vn(p * 1.5 + uTime * 0.2) - 0.5); }
        float house(vec3 q, float w, float H) { float s = wall(vec3(q.x + 1.125 * 0.0, q.y - 3.0, q.z)); float top = q.y - H - (w - abs(q.x)) * 0.75; return max(max(s, abs(q.x) - w), max(top * 0.8, -q.z - 6.0)); }`,
      map: /* glsl */`float map(vec3 p) { float d = 1e5; M = 1.0; vec3 q; put(d, p.y + 6.0 - wave(p.xz), 1.0);
        float ax = 12.0 - abs(p.x), s = sign(p.x), k = floor(p.z / 9.0), h = hash(vec2(k, s + 4.0)), zz = p.z - (k + 0.5) * 9.0, H = 7.5 + 6.5 * h;
        if (ax < 4.0) { float off = 0.8 * (hash(vec2(k, s + 9.0)) - 0.5); vec3 a = vec3(zz + 1.125, p.y - 3.0, ax * -1.0 + 0.0); a.z = ax + off; float w = wall(vec3(a.x, a.y, a.z)); w = max(w, (p.y - H - (4.5 - abs(zz)) * 0.8) * 0.75); put(d, w, 2.0 + 0.5 * h); put(d, max(abs(p.y - H - (4.5 - abs(zz)) * 0.8) * 0.75 - 0.12, a.z - 0.35), 3.0); d = min(d, max(4.5 - abs(zz), 0.0) + 0.16); } else d = min(d, ax - 3.2);
        if (abs(p.z - ${S1.toFixed(1)} + 3.0) < 8.0) { q = p - vec3(0.0, 0.0, ${S1.toFixed(1)}); q.x *= 1.0; float w = 7.0; vec3 a = vec3(q.x * 1.125, q.y - 3.0, q.z); float e = max(max(wall(a), abs(q.x) - w), max((q.y - 9.0 - (w - abs(q.x)) * 0.75) * 0.8, -q.z - 6.0)); put(d, e * 0.88, 2.2); }
        if (abs(p.z - ${S4.toFixed(1)} + 3.0) < 8.0) { q = p - vec3(0.0, 0.0, ${S4.toFixed(1)}); float w = 7.0; float base = max(max(q.z, abs(q.x) - w), max((q.y - 8.4 - (w - abs(q.x)) * 0.75) * 0.8, -q.z - 6.0)); float hole = box(q - vec3(0.0, 3.0, -1.4), vec3(1.7, 1.55, 1.7)); put(d, max(base, -hole), hole < 0.03 ? 6.0 : 2.6); put(d, max(min(abs(abs(q.x) - 0.85), abs(q.y - 3.7)) - 0.035, max(hole, abs(q.z + 0.12) - 0.05)), 3.0); put(d, box(q - vec3(0.0, 1.32, 0.08), vec3(2.0, 0.08, 0.22)), 3.0);
          put(d, box(q - vec3(0.55, 2.02, -1.5), vec3(0.75, 0.05, 0.4)), 4.0); put(d, box(q - vec3(0.55, 1.7, -1.5), vec3(0.06, 0.3, 0.06)), 4.0); vec3 g = q - vec3(0.62, 2.72, -1.42); g.xy = rot(0.35) * g.xy; put(d, max(abs(g.x) * 0.82 + abs(g.y - 0.1) * 0.57 - 0.36, abs(g.z) - 0.015), 7.0); put(d, seg(q, vec3(0.75, 2.2, -1.42), vec3(1.25, 2.08, -1.2), 0.02), 7.6); put(d, seg(q, vec3(0.1, 4.55, -1.4), vec3(0.1, 4.0, -1.4), 0.015), 3.0); put(d, cyl(q - vec3(0.1, 3.95, -1.4), 0.22, 0.07), 8.0); }
        if (p.z < ${(END + 6).toFixed(1)}) { q = p - vec3(0.0, 0.0, ${END.toFixed(1)}); vec3 a = vec3(q.x * 1.125, q.y - 3.0, q.z); put(d, max(wall(a), (q.y - 9.5 - (13.0 - abs(q.x)) * 0.5) * 0.85) * 0.88, 2.9); }
        { float a = abs(p.z - ${S1.toFixed(1)} + 3.0), b = abs(p.z - ${S4.toFixed(1)} + 3.0), e = p.z - ${END.toFixed(1)}; if (a >= 8.0) d = min(d, a - 7.0); if (b >= 8.0) d = min(d, b - 7.0); if (e >= 6.0) d = min(d, e - 5.0); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float h = max(rd.y, 0.0); vec3 c = mix(vec3(0.44, 0.52, 0.70), vec3(0.055, 0.10, 0.28), smoothstep(0.0, 0.65, h)); c = mix(c, vec3(0.80, 0.56, 0.52), 0.45 * smoothstep(0.22, 0.0, h)); c *= 1.0 - 0.72 * uOut; vec2 g = vec2(atan(rd.x, -rd.z), rd.y) * 60.0, i = floor(g); float w = hash(i); c += vec3(0.9, 0.95, 1.0) * step(0.965, w) * smoothstep(0.35, 0.05, length(fract(g) - 0.5)) * smoothstep(0.18, 0.5, h) * (0.5 + 0.2 * sin(uTime * 0.7 + w * 90.0)); return c; }`,
      shade: /* glsl */`
        vec4 pane(vec3 p, vec3 n, float m) { vec2 a; float id; if (m > 2.15 && m < 2.25) { a = vec2(p.x * 1.125, p.y - 3.0); id = 1.0; } else if (m > 2.85) { a = vec2(p.x * 1.125, p.y - 3.0); id = 2.0; } else if (m > 2.55 && m < 2.65) return vec4(0.0); else { float k = floor(p.z / 9.0); a = vec2(p.z - (k + 0.5) * 9.0 + 1.125, p.y - 3.0); id = 5.0 + k * 3.7 + sign(p.x); }
          vec2 j = floor(a / G + 0.5), c = a - j * G; if (box2(c, vec2(0.50, 0.80)) > 0.0) return vec4(0.0); float h = hash(j + id * 1.7), on = step(0.50, h); vec3 hue = mix(vec3(1.0, 0.62, 0.24), vec3(1.0, 0.82, 0.50), hash(j + id + 7.0));
          if (id == 1.0) { on = max(abs(j.x), abs(j.y)) < 0.5 ? 1.0 : j == vec2(-2.0, 1.0) ? p_t0 : j == vec2(2.0, 1.0) ? p_t1 : j == vec2(-2.0, -1.0) ? p_t2 : j == vec2(2.0, 0.0) ? p_t3 : j == vec2(-3.0, 0.0) ? p_t4 : 0.0; } else if (id == 2.0) on = length(j) < 0.5 ? 1.6 : 0.0; else { on *= smoothstep(h * 1.9 - 0.95, h * 1.9 - 0.9, 1.02 - uOut) ; if (abs(p.z - ${S3.toFixed(1)}) < 1.4 && j.y == 0.0) on = p.x < 0.0 ? 0.25 + 0.9 * p_give : 0.25 + 0.9 * p_take; }
          float cur = smoothstep(0.50, 0.34, abs(c.x) + 0.05 * sin(c.y * 9.0 + h * 20.0)) * 0.45 + 0.55, fig = smoothstep(0.19, 0.16, length((c - vec2(0.18 * sin(uTime * 0.1 + h * 40.0), -0.18)) * vec2(1.0, 1.0))) + smoothstep(0.02, 0.0, box2(c - vec2(0.18 * sin(uTime * 0.1 + h * 40.0), -0.62), vec2(0.22, 0.28))); if (id < 1.5 || id == 2.0 || hash(j + id + 3.0) < 0.55) fig = 0.0; return vec4(hue * (0.75 + 0.35 * smoothstep(-0.8, 0.8, c.y)) * cur * (1.0 - 0.8 * min(fig, 1.0)), on); }
        vec3 paint(vec3 p, vec3 n, float t, float m) { vec3 c; if (m < 2.99) { c = mix(vec3(0.26, 0.24, 0.36), vec3(0.44, 0.32, 0.36), fract(m * 2.0)); if (m > 2.55 && m < 2.65) c = vec3(0.34, 0.32, 0.46); float b = fract(p.y * 3.0); c *= 0.86 + 0.14 * smoothstep(0.0, 0.1, b) * (0.7 + 0.6 * vn3(p * 2.0)); } else if (m < 3.5) c = vec3(0.15, 0.15, 0.24); else c = vec3(0.4, 0.28, 0.2);
          vec3 li = vec3(0.34, 0.42, 0.70) * (0.55 + 0.45 * n.y) * (1.0 - 0.75 * uOut) + vec3(0.55, 0.36, 0.34) * max(-n.z, 0.0) * 0.12 + vec3(0.50, 0.28, 0.10) * 0.28 * (1.0 - uOut); vec3 o = c * li * 1.25; if (m > 1.9 && m < 2.99) { vec4 w = pane(p, n, m); if (w.a > 0.0 || length(w.rgb) > 0.0) { bool sill = abs(n.y) > 0.5; o = mix(vec3(0.05, 0.07, 0.15), w.rgb * 1.05, clamp(w.a, 0.0, 1.0)) * (sill ? 0.6 : 1.0); if (w.a > 1.0) o *= 1.15; } } return mix(o, vec3(0.30, 0.36, 0.56) * (1.0 - 0.78 * uOut), 1.0 - exp(-t * 0.011)); }
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { if (m < 1.5) { vec2 e = vec2(0.06, 0.0); n = normalize(vec3(wave(p.xz) - wave(p.xz + e), 0.06, wave(p.xz) - wave(p.xz + e.yx))); vec3 r = reflect(rd, n); r.y = abs(r.y) + 0.01; r = normalize(r); vec3 rf = sky(r), ro = p + r * 0.1; float s = 0.1; for (int i = 0; i < 24; i++) { vec3 w = ro + r * s; float d1 = map(w), mm = M; if (mm > 1.5 && d1 < 0.03 + 0.005 * s) { rf = paint(w, vec3(0.0, 0.0, 1.0), t + s, mm); break; } s += max(d1, 0.06); if (s > 50.0) break; } float fr = 0.25 + 0.75 * pow(1.0 - max(dot(n, -rd), 0.0), 3.0); return mix(vec3(0.03, 0.06, 0.13), rf, fr); }
          if (m > 5.5 || (m > 3.9 && m < 5.0)) { vec3 L = vec3(0.1, 3.75, ${(S4 - 1.4).toFixed(1)}) - p; float q = dot(L, L); vec3 c = m > 7.9 ? vec3(1.0, 0.86, 0.5) : m > 7.5 ? vec3(0.9, 0.3, 0.2) : m > 6.9 ? (sign(p.x - 0.62) * sign(p.y - 2.75) > 0.0 ? vec3(0.86, 0.24, 0.20) : vec3(0.16, 0.50, 0.62)) : m > 5.5 ? mix(vec3(0.72, 0.48, 0.30), vec3(0.62, 0.40, 0.26), step(0.5, fract(p.x * 2.0))) : vec3(0.46, 0.28, 0.16); return c * (vec3(1.2, 0.86, 0.48) * (0.35 + 0.9 * max(dot(n, normalize(L)), 0.0)) / (0.6 + 0.35 * q) + (m > 7.9 ? 0.9 : 0.0)) * (0.55 + 0.75 * p_att); }
          return paint(p, n, t, m) * (0.5 + 0.5 * open(p, n, 0.5)); }` }, high)
    this.mote(160, 16, '#cfdcff', { size: 0.035, gain: 0.3, wander: 0.5, drift: [0.03, -0.04, 0] })
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 3.6 : -3.6, 2.4 + (i % 3) * 0.7, S4 - 32 - i * 3.6] as V3), '#ffc36a', 2)
    this.add('ties', new Swarm('ties', { tint: ['#241a3a', '#ffd58a'], gain: [1, 0.7], pulse: 0.5, pace: 0.16 }, 1, 1, 0.35), [0, 3, S1 + 0.1])
    this.add('cluster', new Swarm('cluster', { tint: ['#dfe8ff'], gain: 0.9 }, 2, 0.9, 0.7), [0, 15, S2 - 14])
    this.add('link', new Swarm('link', { tint: ['#8fa4d8', '#ffc870', '#9fe0ff'], gain: 0.8, pulse: 0.8, pace: 0.2 }, 2.34, 0.6, 0.5), [0, 3.1, S3])
    this.add('some', new Swarm('muse', { tint: ['#3a1c22'], gain: 1 }, 0.66, 1.5, 0), [0.5, 1.5, S4 - 2.1])
  }
  eye(k: { pos: V3; look: V3 }, f: Frame) { const w = smooth(5.25, 5.42, f.u) * (1 - smooth(5.5, 5.62, f.u)) * f.p.att; k.pos[2] -= w * 5.2; k.look[1] += w * 0.3 }
  live(f: Frame) {
    const x = f.u, P = f.p; this.U.uOut.value = smooth(8.8, 9.6, x)
    const T = [P.t0, P.t1, P.t2, P.t3, P.t4], n = T.reduce((a, b) => a + b, 0) / 5
    this.here('ties', x, 1.9, 2.8).show({ gain: [1, ...T.map(v => 0.75 * v)], pose: [clamp(0.75 - n * 1.5), 0] })
    this.here('cluster', x, 2.9, 3.78).show({ pose: 1 - P.lens, gain: 0.12 + 0.55 * P.lens })
    this.here('link', x, 3.9, 4.76).show({ gain: [0.7, P.give * 0.8, P.take * 0.8] })
    this.here('some', x, 4.85, 5.8); this.wash.color = '#06070c'; this.wash.amount = smooth(9.72, 10, x); void near
  }
  /** Curtains: words are opened from the middle, and drawn again. */
  words({ go }: Phase) { const a = Math.abs(go), s = clamp(a * 1.25 - 0.12) * 62; return { opacity: clamp(1.5 - a * 1.5), transform: `translateY(${(go * -2.2).toFixed(2)}vh)`, clip: `inset(-30% ${(s - 20).toFixed(1)}% -30% ${(s - 20).toFixed(1)}%)` } }
}
