import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

/** PART FIVE. Inside a drawing of a house that turns to timber as you choose what it is made of. */
export default class House extends Traced {
  bloom = { strength: 0.2, radius: 0.6, threshold: 0.72 }
  post = { grain: 0.045, vig: 0.55, bend: 0 }
  params = { c0: 0, c1: 0, c2: 0, c3: 0, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, b5: 0, own: 0, use: 0.55, lit: 0 }
  rate = { own: 1.2, use: 1.4, b0: 5, b1: 5, b2: 5, b3: 5, b4: 5, b5: 5 }
  keys: Key[] = [
    { u: 0, pos: [24, 21, 32], look: [0, 3, 0], fov: 36 }, { u: 1, pos: [15, 11, 27], look: [0, 3.6, 0], fov: 42 }, { u: 1.7, pos: [3, 4, 18], look: [0, 2.6, 0], fov: 52 },
    { u: 2, pos: [0, 2.6, 11.5], look: [0, 1.9, 0], fov: 54 }, { u: 2.45, pos: [0, 2.3, 7.2], look: [0, 1.35, 0], fov: 60 }, { u: 2.72, pos: [3.6, 2.4, 6.6], look: [1.5, 1.8, 0], fov: 60 },
    { u: 3, pos: [13, 2.6, 7], look: [5, 2.2, 1.6], fov: 52 }, { u: 3.45, pos: [11.4, 1.9, 2.6], look: [6, 1.1, 2], fov: 52 }, { u: 3.75, pos: [14, 4, 9], look: [4, 3, 2], fov: 54 },
    { u: 4, pos: [9, 6.5, 33], look: [0, 3, 4], fov: 52 }, { u: 4.45, pos: [1.2, 3.4, 29], look: [0, 1.6, 8], fov: 54 }, { u: 4.75, pos: [0, 2.3, 14], look: [0, 1.9, -2], fov: 58 },
    { u: 5, pos: [0.6, 1.9, 3.4], look: [-2.6, 1.6, -3], fov: 64 }, { u: 5.45, pos: [0.8, 1.8, 1.9], look: [-2.5, 0.95, -2.8], fov: 64 }, { u: 5.8, pos: [0.4, 1.9, 2.6], look: [-0.6, 1.9, -5], fov: 64 },
    { u: 6.4, pos: [0, 2.6, 9], look: [0, 2.6, 0], fov: 60 }, { u: 7, pos: [15, 5, 12], look: [0, 4.2, 0], fov: 50 }, { u: 7.5, pos: [3, 6, 20], look: [0, 4.4, 0], fov: 50 }, { u: 7.9, pos: [-14, 6, 13], look: [0, 4.4, 0], fov: 50 },
    { u: 8.4, pos: [-10, 8, 21], look: [0, 5, 0], fov: 46 }, { u: 9.1, pos: [-2, 7.4, 16], look: [0, 7.1, 4], fov: 46 }, { u: 9.5, pos: [0, 7.2, 9.5], look: [0, 7.2, 4], fov: 50 }, { u: 10, pos: [0, 7.2, 4.5], look: [0, 7.2, 0], fov: 66 },
  ]
  private spin = 0
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uBuilt: u(0), uSpin: u(0), uGear: u(0) })
    this.field({ steps: 96, far: 130, stride: 0.86,
      extra: /* glsl */`
        float hill(vec2 p) { float r = length(p * vec2(1.0, 0.8)); float k = smoothstep(15.0, 60.0, r); return k * (fbm(p * 0.045) * 13.0 - 2.6) + 0.02; }
        float stream(vec2 p) { return abs(p.x + 24.0 + sin(p.y * 0.09) * 7.0) - 1.6; }
        float b(int i) { return i == 0 ? p_b0 : i == 1 ? p_b1 : i == 2 ? p_b2 : i == 3 ? p_b3 : i == 4 ? p_b4 : p_b5; }
        float wood;`,
      map: /* glsl */`float map(vec3 p) {
        float d = 1e5; M = 0.0;
        put(d, (p.y - hill(p.xz)) * 0.8, 1.0);
        float bound = box(p - vec3(0.0, 4.6, 0.0), vec3(7.6, 6.0, 5.8));
        if (bound < 1.2) {
          vec3 q = p; q.x = p.x - 4.0 * (clamp(floor(p.x / 4.0), -2.0, 1.0) + 0.5); q.z = p.z - 4.0 * clamp(floor(p.z / 4.0 + 0.5), -1.0, 1.0); q.y = p.y - 2.9 * clamp(floor(p.y / 2.9 + 0.5), 0.0, 2.0);
          float f = max(box2(q.xz, vec2(0.12)), abs(p.y - 2.9) - 2.9);
          f = min(f, box(vec3(p.x, q.y - 0.02, q.z), vec3(6.12, 0.12, 0.1))); f = min(f, box(vec3(q.x, q.y - 0.02, p.z), vec3(0.1, 0.12, 4.1)));
          vec2 r = vec2(abs(p.x), p.y - 5.7); float rz = p.z - 1.333 * clamp(floor(p.z / 1.333 + 0.5), -3.0, 3.0);
          vec2 dir = normalize(vec2(-7.0, 4.2)), k = r - vec2(7.0, -0.55); float al = clamp(dot(k, dir), 0.0, 8.2); float raf = length(vec2(length(k - dir * al), 0.0)) - 0.1; f = min(f, max(raf, abs(rz) - 0.07));
          f = min(f, box(p - vec3(0.0, 9.35, 0.0), vec3(0.09, 0.16, 4.3)));
          put(d, f, 2.0);
          put(d, box(p - vec3(0.0, -0.02, 0.0), vec3(6.4, 0.13, 4.4)), 3.0);
          put(d, max(raf - 0.09, max(abs(p.z + 0.2) - 4.2, 0.07 - raf)) + 0.02, 6.0 + 0.0);
          { vec3 w = p - vec3(0.0, 7.2, 4.2); w.xy = rot(uSpin) * w.xy; float a = atan(w.y, w.x), R = length(w.xy), teeth = uGear * 0.13 * smoothstep(-0.25, 0.25, sin(a * 18.0)); float g = max(abs(R - 1.12 - teeth * 0.5) - 0.11 - teeth * 0.5, abs(w.z) - 0.09); float sa = mod(a + 0.3927, 0.7854) - 0.3927; g = min(g, max(max(abs(R * sin(sa)) - 0.045, R - 1.1), abs(w.z) - 0.05)); g = min(g, max(R - 0.22, abs(w.z) - 0.12)); put(d, g, 4.0); }
          if (uU < 3.6) for (int i = 0; i < 4; i++) { float o = i == 0 ? p_c0 : i == 1 ? p_c1 : i == 2 ? p_c2 : p_c3; vec3 c = p - vec3(-4.2 + 2.8 * float(i), 0.62, 0.0); float e = max(box(c, vec3(0.6, 0.5, 0.6)), -box(c - vec3(0.0, 0.12, 0.0), vec3(0.52, 0.52, 0.52))); vec3 l = c - vec3(0.0, 0.52, -0.6); l.yz = rot(-o * 1.9) * l.yz; e = min(e, box(l - vec3(0.0, 0.05, 0.62), vec3(0.64, 0.045, 0.64))); put(d, e, 5.0); }
          for (int i = 0; i < 6; i++) { float v = b(i); if (v > 0.02) { float bad = smoothstep(1.05, 1.9, v), on = min(v, 1.0); vec3 c = p - vec3(6.2 + (1.0 - on) * 2.6, 0.42 + float(i) * 0.47, 2.0); c.y += bad * (0.20 * (1.0 - c.z * c.z / 4.0) + 0.05 * sin(c.z * 4.0)); c.yz = rot(bad * (mod(float(i), 2.0) - 0.5) * 0.1) * c.yz; put(d, box(c, vec3(0.055, 0.215, 1.95)) * 0.9, 7.0 + bad); } }
          if (uU > 3.0) { vec3 c = p - vec3(-3.0, 0.1, -2.6); float e = box(c - vec3(0.0, 0.82, 0.0), vec3(1.1, 0.045, 0.6)); e = min(e, max(box2(abs(c.xz) - vec2(0.95, 0.48), vec2(0.045)), abs(c.y - 0.4) - 0.4)); vec3 h = c - vec3(0.2, 0.0, 1.05); e = min(e, box(h - vec3(0.0, 0.46, 0.0), vec3(0.3, 0.035, 0.28))); e = min(e, box(h - vec3(0.0, 0.85, 0.27), vec3(0.3, 0.32, 0.03))); e = min(e, max(box2(abs(h.xz) - 0.25, vec2(0.03)), abs(h.y - 0.23) - 0.23));
            vec3 s = p - vec3(-5.6, 1.35, -1.4); float sh = box(s, vec3(0.3, 1.25, 1.1)); vec3 sc = s; sc.y = s.y + 1.0 - 0.6 * clamp(floor((s.y + 1.0) / 0.6 + 0.5), 0.0, 3.0) - 0.28; sh = max(sh, -box(vec3(s.x - 0.15, sc.y, s.z), vec3(0.32, 0.25, 1.02))); float bk = floor(s.z / 0.13); sh = min(sh, max(box(vec3(s.x + 0.03, sc.y + 0.06 + 0.05 * hash(vec2(bk, floor(s.y / 0.6))), mod(s.z, 0.13) - 0.065), vec3(0.17, 0.17, 0.052)), abs(s.z) - 0.95)); put(d, e, 9.0); put(d, sh, 10.0); put(d, length(c - vec3(-0.6, 1.08, -0.1)) - 0.15, 11.0); put(d, cyl(c - vec3(-0.6, 0.9, -0.1), 0.05, 0.08), 9.0); }
        } else put(d, bound, 2.0);
        { vec3 g = p - vec3(0.0, 0.0, 19.0); float gb = box(g - vec3(0.0, 1.2, 0.0), vec3(3.4, 1.6, 2.4)); if (gb < 1.0) { float e = box(vec3(abs(g.x) - 2.3, g.y - 1.3, g.z), vec3(0.2, 1.3, 0.2)); e = min(e, length(vec3(abs(g.x) - 2.3, g.y - 2.85, g.z)) - 0.24); vec3 l = vec3(abs(g.x) - 2.1, g.y - 1.15, g.z); l.xz = rot(-1.45 * smoothstep(1.0, 2.0, p_own)) * l.xz; l.x += 1.03; float bars = max(box2(vec2(mod(l.x, 0.26) - 0.13, l.z), vec2(0.022)), abs(l.y) - 0.95); e = min(e, max(min(bars, box(vec3(l.x, abs(l.y) - 0.8, l.z), vec3(1.0, 0.035, 0.03))), abs(l.x) - 1.0)); put(d, e * 0.9, 12.0); } else put(d, gb, 12.0); }
        { vec2 c = floor(p.xz / 11.0); vec2 h = vec2(hash(c), hash(c + 7.0)); vec2 o = (c + 0.3 + 0.4 * h) * 11.0; if (length(o) > 21.0 && abs(o.x) > 5.0 && h.x > 0.35 && stream(o) > 2.0) { vec3 q = p - vec3(o.x, hill(o), o.y); float s = 0.8 + h.y; put(d, (egg(q - vec3(0.0, 2.7 * s, 0.0), vec3(1.25, 1.9, 1.25) * s) + 0.12 * vn3(q * 3.0)) * 0.75, 13.0); put(d, seg(q, vec3(0.0), vec3(0.0, 1.6 * s, 0.0), 0.12), 2.0); } vec2 e = abs(fract(p.xz / 11.0) - 0.5) * 11.0; d = min(d, max(5.9 - max(e.x, e.y), 0.35) + 0.0 * d); }
        return d; }`,
      sky: /* glsl */`
        vec3 paper(vec2 q) { return vec3(0.045, 0.165, 0.375) * (0.86 + 0.28 * fbm(q)); }
        vec3 sky(vec3 rd) { vec2 q = vec2(atan(rd.x, -rd.z), rd.y) * 7.0; vec3 c = paper(q * 0.6); vec2 g = abs(fract(q * 1.5) - 0.5); c += vec3(0.09, 0.14, 0.18) * smoothstep(0.485, 0.499, max(g.x, g.y)) * smoothstep(0.02, 0.1, rd.y) * (1.0 - uBuilt * 0.6); float own = smoothstep(0.0, 3.0, p_own) * step(3.8, uU); c += vec3(0.42, 0.40, 0.30) * exp(-max(rd.y, 0.0) * 6.0) * (0.14 + 0.6 * own); c += vec3(0.35, 0.42, 0.48) * smoothstep(0.55, 0.95, fbm(q * vec2(0.5, 1.6) + uTime * 0.01)) * 0.5; return c; }`,
      shade: /* glsl */`
        const vec3 L = vec3(0.52, 0.62, 0.59);
        vec3 wide(vec3 p, float t) { float e = 0.022 + t * 0.0030; vec3 g = vec3(1e-6); for (int i = ZERO; i < 4; i++) { vec3 k = 2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0; g += k * map(p + k * e); } return normalize(g); }
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) {
          float edge = smoothstep(0.10, 0.42, length(n - wide(p, t))), own = p_own * step(3.8, uU);
          float s = 1.0; vec3 pap = paper(p.xz * 0.3 + p.y), ink = vec3(0.80, 0.90, 1.0), c, k;
          float lit = max(dot(n, L), 0.0), sh = sunlit(p + n * 0.03, L, m < 1.5 ? 14.0 : 9.0);
          if (m < 1.5) { vec2 g = abs(fract(p.xz) - 0.5), G = abs(fract(p.xz / 5.0) - 0.5); float w = 0.012 + t * 0.0012; float lines = smoothstep(0.5 - w, 0.5, max(g.x, g.y)) * 0.20 * exp(-t * 0.03) + smoothstep(0.5 - w * 0.3, 0.5, max(G.x, G.y)) * 0.34 * exp(-t * 0.018); float h = hill(p.xz); lines = max(lines, smoothstep(0.40, 0.5, abs(fract(h * 0.8) - 0.5)) * 0.35 * smoothstep(0.2, 1.0, h));
            float path = smoothstep(1.5, 1.35, abs(p.x)) * step(4.3, p.z) * step(p.z, 60.0); lines += path * 0.13 + smoothstep(0.08, 0.0, abs(abs(p.x) - 1.42)) * step(4.3, p.z) * 0.5; float st = stream(p.xz); lines += smoothstep(0.3, 0.0, abs(st)) * 0.5;
            c = pap * (0.75 + 0.45 * lit) + ink * lines;
            float gr = smoothstep(2.0, 3.0, own) * smoothstep(-6.0, 6.0, own * 24.0 - 40.0 - length(p.xz) + 20.0 * fbm(p.xz * 0.1)); vec2 f = floor(p.xz / vec2(16.0, 12.0)); float rows = 0.85 + 0.15 * sin((hash(f) > 0.5 ? p.x : p.z) * 5.0) * exp(-t * 0.03); k = mix(vec3(0.26, 0.44, 0.24), vec3(0.72, 0.60, 0.26), step(0.55, hash(f + 2.0)) * smoothstep(14.0, 18.0, length(p.xz))) * rows; k = mix(k, vec3(0.62, 0.54, 0.40), path); k = mix(k, vec3(0.30, 0.55, 0.72), smoothstep(0.2, -0.2, st)); k *= 0.35 + 0.95 * lit * sh; c = mix(c, k, gr); return mix(sky(rd), c, exp(-t * 0.011)); }
          float front = smoothstep(-0.5, 0.5, uBuilt * 13.0 - 1.2 - p.y - (fbm(p.xz * 0.9 + p.y) - 0.5) * 2.4);
          if (m > 4.5 && m < 5.5) front = 0.0; if (m > 6.5 && m < 8.5) front = 1.0; if (m > 8.5 && m < 11.5) front = smoothstep(0.2, 0.75, p_use + (hash(floor(p.xz * 3.0) + floor(p.y * 3.0)) - 0.5) * 0.25); if (m > 11.5) front = smoothstep(2.0, 3.0, own);
          float ha = smoothstep(0.35, 0.5, abs(fract((p.x + p.y + p.z) * 5.0) - 0.5)) * (1.0 - lit) * 0.13 * exp(-t * 0.06);
          vec3 drawn = pap * (0.72 + 0.35 * lit) + ink * (edge * mix(0.62, 0.9, smoothstep(6.0, 26.0, t)) + ha);
          float gr = vn(vec2(dot(p, vec3(0.7, 0.3, 0.7)) * 2.0, (p.y + p.x * 0.2 + p.z * 0.1) * 26.0)); k = mix(vec3(0.80, 0.56, 0.32), vec3(0.62, 0.40, 0.21), gr);
          if (m > 5.5 && m < 6.5) k = vec3(0.36, 0.42, 0.50) * (0.8 + 0.3 * step(0.5, fract(p.y * 2.4))); if (m > 7.05 && m < 8.5) k = mix(k, mix(vec3(0.22, 0.26, 0.22), vec3(0.12, 0.13, 0.12), gr), smoothstep(7.0, 7.9, m) * (0.6 + 0.4 * fbm(p.yz * 5.0)));
          if (m > 9.5 && m < 10.5) { float bk = hash(vec2(floor((p.z + 1.4) / 0.13), floor(p.y / 0.6))); k = mix(k, mix(vec3(0.62, 0.22, 0.18), vec3(0.18, 0.35, 0.42), bk), step(-5.62, p.x)); } if (m > 12.5) k = vec3(0.26, 0.42, 0.24);
          vec3 li = vec3(1.18, 1.02, 0.80) * lit * sh + vec3(0.26, 0.34, 0.48) * (0.55 + 0.45 * n.y); vec3 q = p - vec3(-3.6, 1.18, -2.7); li += vec3(1.0, 0.66, 0.32) * p_use * step(4.7, uU) * 1.3 / (1.0 + dot(q, q) * 0.7);
          vec3 real = k * li * (0.55 + 0.45 * open(p, n, 0.5)); if (m > 10.5 && m < 11.5) real = vec3(1.0, 0.86, 0.58) * (0.4 + p_use);
          c = mix(drawn, real + ink * edge * 0.10, front); float rim = smoothstep(0.0, 0.5, front) * smoothstep(1.0, 0.5, front); c += vec3(0.5, 0.75, 1.0) * rim * 0.5;
          return mix(sky(rd), c, exp(-t * 0.009)); }` }, high)
    this.mote(420, 24, '#cfe3ff', { size: 0.035, gain: 0.3, wander: 0.4 })
    this.ten(Array.from({ length: 10 }, (_, i) => { const a = i % 5, b = Math.floor(i / 5); return [-6 + a * 3, 3.35 + b * 2.95, b ? 4.15 : 4.2] as V3 }), '#ffdca0', 1.5)
    this.add('crates', new Swarm('crates', { tint: ['#dbe9ff', '#dbe9ff', '#dbe9ff', '#ffd894'], gain: 0.9, pulse: [0, 0, 0.8, 0], pace: 0.25, pulseWidth: 30 }, 1, 0.8, 0.5, 0.4), [0, 0.15, 0])
  }
  live(f: Frame) {
    const x = f.u; this.U.uBuilt.value = smooth(2.75, 4.95, x) * 0.98
    const g = smooth(9.05, 9.5, x); this.U.uGear.value = g; this.spin = f.still ? 0 : this.spin + f.dt * (0.03 + g * 0.5); this.U.uSpin.value = this.spin
    this.here('crates', x, 2.1, 2.75); this.swarms.crates.show({ pose: [f.p.c0, f.p.c1, f.p.c2, f.p.c3], gain: [f.p.c0, f.p.c1, f.p.c2, f.p.c3].map(v => clamp(v * 1.4) * 0.95) })
    this.wash.color = '#0b1a2c'; this.wash.amount = smooth(9.75, 10, x) * 0.85; void near
  }
  /** Drafted left to right, and rubbed out the same way. */
  words({ go }: Phase) {
    const a = clamp(1 + go) * 100, b = clamp(go) * 100
    return { opacity: Math.abs(go) >= 0.999 ? 0 : 1, transform: 'none', clip: `inset(-20% ${go < 0 ? 104 - a * 1.12 : -12}% -20% ${go > 0 ? -8 + b * 1.12 : -12}%)` }
  }
}
