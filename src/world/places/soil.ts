import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const GOLD = '#ffd98a', GREEN = '#a9dc7c', ROSE = '#f2a48e', BLUE = '#9fd0ea'
/** PART NINE. The size of a seed, under a garden, on the way up. */
export default class Soil extends Traced {
  bloom = { strength: 0.35, radius: 0.7, threshold: 0.88 }
  post = { grain: 0.04, vig: 0.7, bend: 0 }
  params = { hollow: 0, rings: 0, others: 0, lit: 0 }
  rate = { rings: 3, hollow: 1.6 }
  keys: Key[] = [
    { u: 0, pos: [1, -47, 7.4], look: [0, -46.4, -1], fov: 52 }, { u: 1, pos: [-2.6, -43, 6.6], look: [0, -41, -2], fov: 58 }, { u: 1.7, pos: [2.4, -37.4, 6.6], look: [0, -35, -2], fov: 60 },
    { u: 2, pos: [0, -33, 7.4], look: [0, -32.6, 0], fov: 56 }, { u: 2.45, pos: [0, -33.2, 7.2], look: [0, -33, 0], fov: 58 }, { u: 2.74, pos: [-3.4, -29, 6.4], look: [0, -27, -1], fov: 62 },
    { u: 3, pos: [0.6, -22, 7.4], look: [0, -22, 0], fov: 56 }, { u: 3.45, pos: [0, -22.3, 7.2], look: [0, -22.2, 0], fov: 58 }, { u: 3.74, pos: [3.4, -18, 6.4], look: [0, -15, -1], fov: 62 },
    { u: 4, pos: [-0.8, -11.4, 7.4], look: [0, -11, 0], fov: 56 }, { u: 4.45, pos: [0, -11.3, 7.2], look: [0, -11.2, 0], fov: 58 }, { u: 4.72, pos: [2, -7.4, 6.6], look: [0, -3.4, -1], fov: 64 },
    { u: 4.9, pos: [0.5, -1, 6.4], look: [0, 3, -8], fov: 66 }, { u: 5.05, pos: [0, 2.6, 6.6], look: [0, 3, -10], fov: 60 }, { u: 5.45, pos: [0, 3, 3.6], look: [0, 2.3, -11], fov: 56 }, { u: 5.75, pos: [-3, 4, 6], look: [0, 4.4, -2], fov: 58 },
    { u: 6.5, pos: [-5, 4.4, 5], look: [0, 6, 0], fov: 58 }, { u: 7, pos: [4.6, 6, 5], look: [0, 8, 0], fov: 58 }, { u: 7.5, pos: [4, 11, -5], look: [0, 12.6, 0], fov: 58 }, { u: 7.95, pos: [-5, 15.6, 4], look: [0, 17.4, 0], fov: 58 },
    { u: 8.5, pos: [2.4, 19.6, 7.4], look: [0, 18.4, 0], fov: 54 }, { u: 9.12, pos: [3, 17, 11.5], look: [0.4, 15.6, 0], fov: 54 }, { u: 9.6, pos: [14, 5, 13], look: [15, 3.4, 0], fov: 52 }, { u: 10, pos: [15, 3.6, 6], look: [15, 3.4, 0], fov: 50 },
  ]
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uTop: u(-40), uDay: u(0) })
    this.field({ steps: 96, far: 85, stride: 0.72,
      extra: /* glsl */`
        vec2 axis(float y) { return vec2(sin(y * 0.33) * 0.45 + sin(y * 0.9) * 0.10, cos(y * 0.27) * 0.4) * smoothstep(19.0, 4.0, abs(y - 0.0) * 0.45 + 4.0 * step(y, 0.0)); }
        float clod(vec3 p) { return fbm3(p * 0.55) * 2.6 + vn3(p * 2.3) * 0.28; }`,
      map: /* glsl */`float map(vec3 p) {
        float d = 1e5; M = 0.0; vec2 ax = axis(p.y); float r = length(p.xz);
        if (p.y < 2.2) { float shaft = 9.0 - r - clod(p) * 1.3; float pit = length(p - vec3(-3.4, -24.0, -1.8)) - 3.0 * p_hollow; float g = max(max(shaft, p.y + 0.35 * vn(p.xz * 0.6) - 0.2), -pit); g = max(g, 2.6 - length(p - uEye)); put(d, g, 1.0);
          if (p.y < -1.5) { vec3 c = floor(p / 3.4), q = p - (c + 0.5) * 3.4; float h = hash3(c); q += (vec3(hash3(c + 1.0), hash3(c + 2.0), hash3(c + 3.0)) - 0.5) * 1.5; float R = 0.35 + 0.65 * h; put(d, max(egg(q, vec3(R, R * 0.72, R * 0.9)), shaft - 0.75) , 2.0); }
          else d = min(d, max(1.5 + p.y + 1.6, 0.4)); }
        if (p.y < uTop + 1.0) { float w = p.y < 0.0 ? mix(0.17, 0.42, smoothstep(-46.0, 0.0, p.y)) : mix(0.42, 0.16, p.y / 19.0); put(d, max(length(p.xz - ax) - w - 0.025 * vn3(p * vec3(9.0, 1.2, 9.0)), p.y - uTop) * 0.85, 3.0); }
        else put(d, length(p - vec3(axis(uTop), 0.0).xzy - vec3(0.0, uTop, 0.0)) - 0.35, 3.0);
        { vec3 q = p - vec3(axis(uTop).x, uTop + 0.25, axis(uTop).y); if (uTop < 17.0) { put(d, egg(q, vec3(0.3, 0.55, 0.3)), 8.0); vec3 w = vec3(abs(q.x), q.yz); w.xy = rot(-0.7) * w.xy; put(d, egg(w - vec3(0.55, 0.1, 0.0), vec3(0.55, 0.09, 0.27)) * 0.8, 8.0); } }
        if (p.y > -48.0 && p.y < -44.0) put(d, egg(p - vec3(axis(-46.0).x, -46.4, axis(-46.0).y), vec3(0.75, 1.05, 0.62)), 6.0);
        if (p.y > -30.0 && p.y < -22.0 && r < 9.0) { float a = uTime * 0.07; vec3 q = p - vec3(3.6, -26.6, -2.6); float s = clamp(q.x, -2.6, 2.6); vec3 c = vec3(s, 0.35 * sin(s * 1.5 - uTime * 0.7), 0.3 * cos(s * 1.2 - uTime * 0.7)); put(d, (length(q - c) - 0.24 - 0.02 * sin(s * 26.0)) * 0.8, 7.0); }
        if (p.y > -15.0 && p.y < -8.0) { vec3 q = p - vec3(0.0, -11.0, 0.6); float R = 0.42 + p_rings * 0.165; put(d, max(length(q.xy) - R - 0.03 * sin(atan(q.y, q.x) * 7.0), abs(q.z) - 0.2), 5.0); }
        if (p.y > -1.0) {
          vec2 c = floor(p.xz / 2.1); for (int i = 0; i < 2; i++) { vec2 k = c + (i == 0 ? vec2(0.0) : sign(fract(p.xz / 2.1) - 0.5) * vec2(1.0, 0.0)); float h = hash(k), h2 = hash(k + 5.0); vec2 o = (k + 0.2 + 0.6 * vec2(h, h2)) * 2.1; if (length(o) > 8.6 && (o.x < 10.0 || o.y < -3.0) && h2 > 0.22) { float H = 3.0 + 6.0 * h; vec3 q = p - vec3(o.x, 0.0, o.y); float y = clamp(q.y / H, 0.0, 1.0); q.x -= (h2 - 0.5) * 1.9 * y * y + 0.12 * sin(uTime * 0.9 + h * 20.0) * y; q.z -= (h - 0.5) * 1.4 * y * y; q.xz = rot(h * 6.0) * q.xz; float w = 0.30 * (1.0 - y * y) + 0.02; put(d, max(box2(vec2(q.x, q.z + q.x * q.x * 0.5), vec2(w, 0.035)), q.y - H) * 0.6, 4.0); } }
          for (int i = 0; i < 5; i++) { float y = 3.0 + float(i) * 2.9; if (y < uTop && abs(p.y - y - 0.6) < 2.6) { vec3 q = p - vec3(axis(y).x, y, axis(y).y); q.xz = rot(float(i) * 2.4) * q.xz; q.xy = rot(-0.5) * q.xy; put(d, egg(q - vec3(2.0, 0.0, 0.0), vec3(2.0, 0.11 + 0.05 * abs(q.z), 0.95)) * 0.7, 8.0); } }
          if (uTop > 17.5) { vec3 q = p - vec3(axis(18.6).x, 18.6, axis(18.6).y); q.yz = rot(-0.5) * q.yz; if (length(q) < 5.5) { put(d, egg(q - vec3(0.0, 0.25, 0.0), vec3(0.85, 0.5, 0.85)), 9.0); for (int l = 0; l < 2; l++) { float a = atan(q.z, q.x) + float(l) * 0.3927, s = 0.7854, k = mod(a + s * 0.5, s) - s * 0.5, R = length(q.xz); vec3 w = vec3(R * cos(k), q.y - 0.22 * float(l), R * sin(k)); w.xy = rot(-0.28 - 0.22 * float(l)) * w.xy; put(d, egg(w - vec3(1.75, 0.0, 0.0), vec3(1.35, 0.13, 0.62)) * 0.75, 10.0); } } else d = min(d, length(q) - 4.6); }
          vec3 q = p - vec3(15.0, 3.2, 0.0); put(d, box(q, vec3(1.7, 3.6, 0.2)) - 0.03, 11.0); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float g = uEye.y > 0.0 ? 1.0 : 0.0; vec3 c = mix(vec3(0.86, 0.76, 0.50), vec3(0.20, 0.50, 0.62), smoothstep(-0.05, 0.6, rd.y)); vec3 s = normalize(vec3(0.6, 0.42, -0.68)); c += vec3(1.0, 0.75, 0.40) * pow(max(dot(rd, s), 0.0), 16.0) * 0.45; return c; }`,
      shade: /* glsl */`const vec3 L = vec3(0.60, 0.62, 0.50);
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) {
          float deep = smoothstep(1.5, -4.0, p.y), down = exp(min(p.y, 0.0) * 0.085); vec3 c;
          if (m < 1.5) { float f = fbm3(p * 1.7); c = mix(vec3(0.17, 0.095, 0.058), vec3(0.42, 0.26, 0.15), f); c = mix(c, vec3(0.62, 0.50, 0.34), smoothstep(0.80, 0.86, vn3(p * 6.0))); if (n.y > 0.6 && p.y > -0.6) c = mix(c, vec3(0.30, 0.34, 0.14), 0.6 * fbm(p.xz)); }
          else if (m < 2.5) { float h = hash3(floor(p / 3.4)); c = mix(vec3(0.42, 0.38, 0.36), vec3(0.62, 0.52, 0.42), h) * (0.75 + 0.4 * fbm3(p * 3.0)); }
          else if (m < 3.5) c = mix(vec3(0.86, 0.74, 0.52), vec3(0.42, 0.62, 0.24), smoothstep(-6.0, 2.0, p.y)) * (0.85 + 0.2 * vn3(p * vec3(12.0, 1.0, 12.0)));
          else if (m < 4.5) c = mix(vec3(0.16, 0.34, 0.10), vec3(0.52, 0.68, 0.22), clamp(p.y / 7.0, 0.0, 1.0)); else if (m < 5.5) { float r = length((p - vec3(0.0, -11.0, 0.6)).xy) / 0.165, k = fract(r - 0.42 / 0.165); c = mix(vec3(0.90, 0.78, 0.52), vec3(0.58, 0.40, 0.20), smoothstep(0.55, 0.95, k)); float edge = smoothstep(1.2, 0.0, abs(r - 0.42 / 0.165 - p_rings + 0.5)); c += vec3(1.0, 0.80, 0.36) * edge * 0.7; }
          else if (m < 6.5) c = vec3(0.78, 0.58, 0.34) * (0.9 + 0.2 * sin(p.y * 20.0)); else if (m < 7.5) c = vec3(0.80, 0.46, 0.40) * (0.85 + 0.15 * sin((p.x) * 26.0)); else if (m < 8.5) { c = vec3(0.34, 0.58, 0.20); } else if (m < 9.5) c = vec3(0.62, 0.34, 0.10) * (0.7 + 0.6 * vn3(p * 9.0)); else if (m < 10.5) c = vec3(0.98, 0.93, 0.84); else c = vec3(0.90, 0.66, 0.30) * (0.9 + 0.15 * vn(vec2(p.x * 1.4, p.y * 14.0)));
          float thin = (m > 3.5 && m < 4.5) || (m > 7.5 && m < 8.5) || (m > 9.5 && m < 10.5) ? 1.0 : 0.0; float ao = open(p, n, 0.9), dif = max(dot(n, L), 0.0); vec3 day = c * (vec3(1.35, 1.12, 0.80) * dif * (deep < 0.5 ? sunlit(p + n * 0.05, L, 12.0) : 0.0) + vec3(0.40, 0.50, 0.50) * (0.55 + 0.45 * n.y) * ao + thin * vec3(0.42, 0.44, 0.24) * max(-dot(n, L), 0.0));
          if (m > 3.5 && m < 4.5 || m > 7.5 && m < 8.5 || m > 9.5 && m < 10.5) day += c * vec3(0.7, 0.75, 0.35) * pow(max(dot(rd, L), 0.0), 2.0) * 0.6;
          vec3 e = p - uEye; float near1 = 1.0 / (1.0 + dot(e, e) * 0.022); vec3 q = p - vec3(axis(p.y).x, 0.0, axis(p.y).y); float glow = exp(-abs(length(q.xz) - 0.2) * 0.55);
          vec3 un = c * (vec3(1.0, 0.86, 0.62) * (1.5 * down * (0.55 + 0.45 * n.y) + 2.3 * near1 * (0.25 + 0.75 * max(dot(n, -rd), 0.0)) + 1.0 * glow * (0.8 + 0.4 * uBreath)) + 0.10) * (0.35 + 0.65 * ao);
          c = mix(day, un, deep); vec3 fog = mix(sky(rd), vec3(0.075, 0.042, 0.028) + vec3(0.65, 0.52, 0.28) * down * smoothstep(0.1, 1.0, rd.y), deep); return mix(fog, c, exp(-t * mix(0.0065, 0.030, deep))); }` }, high)
    this.mote(420, 16, '#ffe2a6', { size: 0.045, gain: 0.35, wander: 0.4, drift: [0, 0.12, 0] })
    this.ten(Array.from({ length: 10 }, (_, i) => { const a = i * 0.95 + 0.6; return [Math.cos(a) * 1.7, 5.6 + i * 1.15, Math.sin(a) * 1.7] as V3 }), GOLD, 1.3)
    this.add('trio', new Swarm('trio', { tint: [ROSE, GOLD, BLUE], gain: 0.4, pulse: 0.2, pace: 0.25, pulseWidth: 22 }, 1, 0.8, 0.6), [0, -33, 0.4])
    this.add('stand', new Swarm('stand', { tint: [GREEN, GOLD], gain: 0.75 }, 1, 0.8, 0.5), [-3.0, -21.4, 0.6])
    this.add('patients', new Swarm('patients', { tint: ['#fff3d2', GOLD, '#7a4a3a'], gain: [0.95, 0, 0] }, 1.2, 1, 0.15), [0, 0.2, -9])
  }
  live(f: Frame) {
    const x = f.u; this.U.uTop.value = x < 2 ? -46 + 11 * smooth(0.3, 2, x) : x < 5 ? -35 + (x - 2) * 11.7 : 0.1 + 18.7 * smooth(5, 8, x)
    this.here('trio', x, 1.95, 2.76); this.here('stand', x, 2.95, 3.76).show({ pose: [f.p.hollow, f.p.hollow] })
    const o = f.p.others, p = this.here('patients', x, 5, 5.8); p.show({ gain: [0.95, clamp(o) * 0.8, clamp(o - 1) * 0.95] })
    this.wash.color = '#d9a24a'; this.wash.amount = smooth(9.75, 10, x) * 0.8; void near
  }
  /** Words push up out of the ground, and are left below. */
  words({ go }: Phase) { const a = clamp(-go), b = clamp(go); return { opacity: b ? clamp(1 - b * 1.3) : 1 - clamp(a * 2 - 1), transform: `translateY(${(a * 16 - b * 6).toFixed(2)}vh) scaleY(${(1 - a * 0.25).toFixed(3)})`, clip: `inset(-25% -25% ${(a * 108 - 25 * (1 - a)).toFixed(1)}% -25%)` } }
}
