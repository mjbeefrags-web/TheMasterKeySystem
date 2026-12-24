import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const S1 = -34, S2 = -72, S3 = -108, S4 = -146
/** PART THIRTEEN. Dawn on sand. A town that somebody imagined is coming up out of it. */
export default class Dunes extends Traced {
  bloom = { strength: 0.16, radius: 0.6, threshold: 0.9 }
  post = { grain: 0.03, vig: 0.3, bend: 0 }
  params = { odd: 0, cut: 0, w0: 0, w1: 0, w2: 0, nearer: 0, dig: 0, flow: 0, lit: 0 }
  rate = { odd: 60, cut: 1.8, dig: 1.6, w0: 2.4, w1: 2.4, w2: 2.4, nearer: 1.4 }
  keys: Key[] = [
    { u: 0, pos: [0, 3.2, 12], look: [0, 4.6, -40], fov: 46 }, { u: 1, pos: [-2, 2.4, -4], look: [1, 3.2, -40], fov: 50 }, { u: 1.75, pos: [1.6, 2.4, -16], look: [0, 2, S1], fov: 52 },
    { u: 2, pos: [0, 3, S1 + 15], look: [0, 2.4, S1], fov: 50 }, { u: 2.45, pos: [0, 3.2, S1 + 13], look: [0, 0.6, S1], fov: 50 }, { u: 2.76, pos: [6, 3.6, S1 - 6], look: [2, 2.4, S2 + 6], fov: 54 },
    { u: 3, pos: [0, 2.8, S2 + 15], look: [0, 3.2, S2], fov: 50 }, { u: 3.45, pos: [0, 2.9, S2 + 13.4], look: [0, 1.4, S2], fov: 50 }, { u: 3.76, pos: [-6, 3.4, S2 - 6], look: [-1, 2.2, S3 + 6], fov: 54 },
    { u: 4, pos: [0, 6.6, S3 + 11], look: [0, 1, S3], fov: 50 }, { u: 4.45, pos: [0, 9.6, S3 + 6.6], look: [0, -1.2, S3 + 1.7], fov: 50 }, { u: 4.76, pos: [5, 3.4, S3 - 7], look: [1, 2.4, S4 + 6], fov: 54 },
    { u: 5, pos: [0, 5.4, S4 + 15], look: [0, 2, S4], fov: 50 }, { u: 5.45, pos: [0, 9, S4 + 11], look: [0, -1.2, S4 + 1.2], fov: 50 }, { u: 5.8, pos: [-3, 3, S4 - 9], look: [0, 4, S4 - 40], fov: 54 },
    { u: 7, pos: [-1, 2.6, S4 - 30], look: [0, 4.6, S4 - 70], fov: 54 }, { u: 7.95, pos: [1, 2.4, S4 - 52], look: [0, 5, S4 - 90], fov: 54 }, { u: 8.7, pos: [0, 2.4, S4 - 66], look: [0, 4, S4 - 100], fov: 52 },
    { u: 9.2, pos: [0, 2.6, S4 - 74], look: [0, 1.4, S4 - 86], fov: 48 }, { u: 9.7, pos: [0.2, 1.5, S4 - 82.6], look: [0, 0.5, S4 - 86], fov: 44 }, { u: 10, pos: [0, 1.0, S4 - 85.0], look: [0, 0.6, S4 - 86.2], fov: 40 },
  ]
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uCity: u(0), uSun: u(0) })
    this.field({ steps: 100, far: 240, stride: 0.82,
      extra: /* glsl */`float dune(vec2 p) { float k = smoothstep(5.0, 34.0, abs(p.x)); float w = p.x * 0.06 + p.y * 0.045 + 1.3 * vn(p * 0.03); float s = fract(w); float r = s < 0.72 ? smoothstep(0.0, 0.72, s) : 1.0 - smoothstep(0.72, 1.0, s); return r * 5.5 * k + 0.35 * vn(p * 0.16) - 0.1; }
        vec3 town(vec2 c) { return vec3(hash(c), hash(c + 7.0), hash(c + 13.0)); }`,
      map: /* glsl */`float map(vec3 p) { float g = p.y - dune(p.xz); vec3 q; float d = 1e5; M = 1.0;
        if (abs(p.z - ${S1.toFixed(1)}) < 14.0) { q = p - vec3(0.0, 0.0, ${S1.toFixed(1)}); g = p.y - (dune(p.xz) + 3.6 * exp(-dot(q.xz, q.xz) * 0.035) - 0.9 * p_cut * step(p_odd, 0.5) * exp(-dot(q.xz, q.xz) * 1.2)); g *= 0.8; if (p_cut > 0.01) g = max(g, -box(q - vec3(0.0, 0.0, 6.0 - 0.2), vec3(6.2 * p_cut, 6.0, 6.0))); }
        if (abs(p.z - ${S3.toFixed(1)}) < 9.0) { q = p - vec3(0.0, 0.0, ${S3.toFixed(1)}); float D = p_dig * 1.6, lay = 2.2 - 0.32 * floor(clamp(-q.y, 0.0, 6.0) / 1.6); g = max(g, -(max(length(q.xz) - lay, -q.y - D))); put(d, max(length(q.xz) - 2.6, abs(q.y + 6.2 + 0.03 * sin(length(q.xz) * 7.0 - uTime * 2.0)) - 0.12), 4.0); if (p_dig < 3.85) g = min(g, max(q.y + D, length(q.xz) - 2.3)); }
        if (abs(p.z - ${S4.toFixed(1)}) < 12.0) { q = p - vec3(0.0, 0.0, ${S4.toFixed(1)}); float R = length(q.xz * vec2(0.72, 1.0)); float ch = max(abs(R - 3.2) - 0.42, -q.y - 0.55); g = max(g, -ch); float pool = max(length(q.xz - vec2(0.0, 3.2)) - 1.05, -q.y - 0.6); g = max(g, -pool); float on = p_flow * 6.6; float a = abs(atan(q.x, q.z)) * 2.1; float wet = clamp(on - a, 0.0, 1.0); wet = max(wet, step(length(q.xz - vec2(0.0, 3.2)), 1.2)); put(d, max(max(min(abs(R - 3.2) - 0.55, length(q.xz - vec2(0.0, 3.2)) - 1.2), p.y + 0.62 - 0.40 * wet), -1.0 - q.y), 4.0); float gate = box(vec3(abs(q.x) - 1.15, q.y + 0.1 - 0.95 * clamp(p_flow * 3.0, 0.0, 1.0), q.z - 3.0), vec3(0.09, 0.5, 0.6)); put(d, gate, 6.0); }
        put(d, g, 1.0);
        if (abs(p.z - ${S2.toFixed(1)}) < 12.0) { for (int i = 0; i < 3; i++) { float w = i == 0 ? p_w0 : i == 1 ? p_w1 : p_w2; if (w > 0.01) { q = p - vec3(0.0, 2.5 - 5.4 * (1.0 - w), ${(S2 + 1).toFixed(1)}); float b = box(q, vec3(4.4, 2.5, 0.28)) - 0.04; if (i == 1) b = max(b, length(q.xy + vec2(0.0, 1.9)) - 4.5); if (i == 2) for (int k = 0; k < 1; k++) { b = max(b, -(abs(fract(q.x * 1.1) - 0.5) * 0.9 - 0.16)); b = min(b, box(q - vec3(0.0, 1.7, 0.0), vec3(4.4, 0.2, 0.3))); } put(d, b * 0.8, 7.0 + float(i)); } } }
        if (p.z < ${(S4 - 24).toFixed(1)}) { vec2 c = floor(p.xz / 7.0); for (int i = 0; i < 2; i++) { vec2 k = c + (i == 0 ? vec2(0.0) : vec2(sign(fract(p.x / 7.0) - 0.5), 0.0)); vec2 o = (k + 0.5) * 7.0; vec3 h = town(k); if (abs(o.x) > 6.0 && abs(o.x) < 46.0 && o.y > -330.0 && o.y < ${(S4 - 27).toFixed(1)}) { float H = 3.0 + 9.0 * h.x * h.x + 5.0 * smoothstep(-200.0, -290.0, o.y) * h.y; float up = smoothstep(h.z * 0.7, h.z * 0.7 + 0.3, uCity); q = p - vec3(o.x + (h.y - 0.5) * 1.2, (up - 1.0) * (H + 4.0), o.y); float b;
            if (h.y < 0.55) { b = box(q - vec3(0.0, H * 0.5, 0.0), vec3(2.3 + 0.8 * h.z, H * 0.5, 2.6)); float in1 = box(q - vec3(0.0, H, 0.0), vec3(2.0 + 0.8 * h.z, 0.4, 2.3)); b = max(b, -in1); } else { b = cyl(q - vec3(0.0, H * 0.5, 0.0), 2.2, H * 0.5); b = min(b, length(q - vec3(0.0, H, 0.0)) - 2.05); b = min(b, seg(q, vec3(0.0, H, 0.0), vec3(0.0, H + 3.2, 0.0), 0.06)); }
            float sx = -sign(o.x); vec3 a = q - vec3(sx * 2.5, 1.0, 0.0); float door = max(max(abs(a.z) - 0.75, abs(a.x) - 0.9), length(vec2(a.z, max(a.y, 0.0))) - 0.75); b = max(b, -door); vec2 wi = vec2(fract(q.z / 1.7 + 0.5) - 0.5, fract(q.y / 2.1) - 0.5) * vec2(1.7, 2.1); if (h.y < 0.55 && q.y > 3.0 && q.y < H - 0.8 && abs(q.z) < 2.2) b = max(b, -box(vec3(q.x - sx * 2.7, wi.y, wi.x), vec3(0.9, 0.42, 0.26))); put(d, b, 2.0 + 0.8 * h.x); } }
          vec2 e = min(fract(p.xz / 7.0), 1.0 - fract(p.xz / 7.0)) * 7.0; d = min(d, max(e.y, 0.0) + 0.6); }
        if (p.z < ${(S4 - 80).toFixed(1)}) { q = p - vec3(0.0, dune(vec2(0.0, ${(S4 - 86).toFixed(1)})), ${(S4 - 86).toFixed(1)}); put(d, seg(q, vec3(0.0, -0.2, 0.0), vec3(0.03, 0.42, 0.0), 0.022), 5.0); for (int i = 0; i < 2; i++) { vec3 w = q - vec3(0.02, 0.40 - 0.08 * float(i), 0.0); w.xz = rot(float(i) * 2.8 + 0.3) * w.xz; w.xy = rot(-0.5) * w.xy; put(d, egg(w - vec3(0.30, 0.0, 0.0), vec3(0.32, 0.035, 0.15)) * 0.7, 5.0); } }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float h = max(rd.y, 0.0); vec3 lo = mix(vec3(0.98, 0.72, 0.60), vec3(1.0, 0.90, 0.76), uSun), hi = mix(vec3(0.46, 0.44, 0.66), vec3(0.42, 0.66, 0.86), uSun); vec3 c = mix(lo, hi, smoothstep(0.0, 0.55, h)); vec3 s = normalize(vec3(0.55, 0.05 + 0.40 * uSun, -0.83)); float k = max(dot(rd, s), 0.0); c += vec3(1.0, 0.80, 0.56) * (0.30 * pow(k, 14.0) + 0.7 * smoothstep(0.9982, 0.9990, k)); float b = fbm(vec2(rd.x * 2.0 / (h + 0.25) + uTime * 0.006, h * 11.0)); return mix(c, vec3(1.0, 0.86, 0.78), smoothstep(0.5, 0.8, b) * smoothstep(0.02, 0.15, h) * 0.45); }`,
      shade: /* glsl */`vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 L = normalize(vec3(0.62, 0.22 + 0.45 * uSun, -0.50)), c; float gl = 0.0;
          if (m < 1.5) { float rip = sin(p.x * 3.0 + p.z * 5.5 + 5.0 * vn(p.xz * 0.35)); c = mix(vec3(0.86, 0.62, 0.48), vec3(0.97, 0.79, 0.62), 0.5 + 0.4 * vn(p.xz * 0.12)); if (n.y > 0.5) { n = normalize(n + vec3(0.10, 0.0, 0.18) * rip * exp(-t * 0.05)); } else { float ly = p.y + 0.25 * vn(p.xz) ; c = mix(vec3(0.70, 0.42, 0.32), vec3(0.90, 0.68, 0.50), step(0.5, fract(ly * 1.1))) * (0.85 + 0.2 * vn3(p * 5.0)); if (abs(p.z - ${S1.toFixed(1)}) < 1.0 && p_odd < 0.5) { vec3 q = p - vec3(0.0, -1.6, ${S1.toFixed(1)}); float heat = exp(-dot(q * vec3(0.7, 1.0, 1.0), q * vec3(0.7, 1.0, 1.0)) * 0.5) + 0.9 * smoothstep(0.42, 0.18, abs(q.x + 0.15 * sin(q.y * 2.0))) * step(0.0, q.y); c = mix(c, vec3(1.0, 0.45, 0.14) + 0.3 * vn3(p * 2.0 - vec3(0.0, uTime * 0.6, 0.0)), clamp(heat, 0.0, 1.0) * p_cut); gl = clamp(heat, 0.0, 1.0) * 0.7 * p_cut; } } }
          else if (m < 2.9) { c = mix(vec3(0.98, 0.84, 0.70), vec3(0.88, 0.58, 0.46), fract(m * 5.7) * 0.8) * (0.93 + 0.1 * vn3(p * 2.0)); } else if (m < 4.5) { vec3 r = reflect(rd, normalize(n + 0.05 * vec3(sin(p.x * 5.0 + uTime), 0.0, cos(p.z * 6.0 - uTime)))); return mix(vec3(0.12, 0.40, 0.46), sky(vec3(r.x, abs(r.y), r.z)), 0.35 + 0.5 * pow(1.0 - max(dot(n, -rd), 0.0), 3.0)); } else if (m < 5.5) { c = vec3(0.30, 0.62, 0.22); gl = 0.12; } else if (m < 6.5) c = vec3(0.56, 0.30, 0.24); else if (m < 7.5) c = vec3(0.62, 0.60, 0.60); else if (m < 8.5) c = vec3(0.56, 0.44, 0.66); else c = vec3(0.44, 0.24, 0.22);
          float sh = sunlit(p + n * 0.05, L, 26.0); vec3 li = mix(vec3(1.05, 0.68, 0.48), vec3(1.08, 0.94, 0.76), uSun) * max(dot(n, L), 0.0) * sh + mix(vec3(0.46, 0.42, 0.56), vec3(0.42, 0.50, 0.60), uSun) * (0.65 + 0.35 * n.y) * (0.4 + 0.6 * open(p, n, 0.9)) + vec3(0.20, 0.11, 0.06) * max(0.4 - n.y, 0.0);
          return mix(c * li + c * gl, sky(vec3(rd.x, 0.015, rd.z)), 1.0 - exp(-t * 0.0085)); }` }, high)
    this.mote(260, 24, '#fff0dc', { size: 0.05, gain: 0.3, wander: 0.5, drift: [0.7, 0, 0.1] })
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 3.4 : -3.4, 2.2, S4 - 40 - i * 4.6] as V3), '#ff8a4c', 1.8)
    const sk = this.add('sketch', new Swarm('sketch', { tint: ['#7a3b4a'], gain: 0.9, pulse: 0.5, pulseWidth: 14, pace: 0.1 }, 1, 1, 0.02), [0, 0.5, -44]); sk.light = 1
    this.add('beneath', new Swarm('beneath', { tint: ['#fff0c0', '#ffe9cf'], gain: 0 }, 1, 1, 0.2), [0, 0, S1 + 0.1])
    this.add('mirage', new Swarm('mirage', { tint: ['#55306e', '#fff3da'], gain: 0.9 }, 1, 1, 0.1), [0, 2.9, S2 - 3])
  }
  live(f: Frame) {
    const x = f.u, P = f.p; this.U.uSun.value = smooth(0, 7, x); this.U.uCity.value = smooth(1, 7.6, x) * 1.05
    const s = this.here('sketch', x, -1, 1.7, 0.5); s.show({ gain: 0.9 })
    const b = this.here('beneath', x, 1.95, 2.8); b.show({ gain: [Math.round(P.odd) === 1 ? P.cut : 0, Math.round(P.odd) === 2 ? P.cut : 0] })
    const m = this.here('mirage', x, 2.95, 3.76), hid = Math.max(P.w0, P.w1, P.w2); m.show({ pose: [P.nearer, P.nearer], gain: [1, 0.22], pace: 0.1, pulse: 0.3 }); m.light = 1 - 0.0 * hid; m.object.position.x = f.still ? 0 : Math.sin(f.t * 0.4) * 0.15; m.object.scale.set(1, 1 + (f.still ? 0 : 0.05 * Math.sin(f.t * 1.3)) * (1 - P.nearer), 1)
    this.wash.color = '#dff0c4'; this.wash.amount = smooth(9.8, 10, x) * 0.9; void clamp; void near
  }
  eye(k: { pos: V3; look: V3 }, f: Frame) { k.pos[2] -= f.p.nearer * 3.2 * smooth(3.2, 3.42, f.u) * (1 - smooth(3.5, 3.7, f.u)) }
  /** Words shimmer into place like something seen over hot sand. */
  words({ go, t, still }: Phase) { const a = Math.abs(go), w = still ? 0 : Math.sin(t * 2.1) * a; return { opacity: clamp(1.2 - a * 1.25), blur: a * 5, transform: `translateY(${(a * (go < 0 ? -9 : 9)).toFixed(2)}vh) scaleY(${(1 + a * 0.7 + w * 0.12).toFixed(3)}) skewX(${(w * 5).toFixed(2)}deg)` } }
}
