import * as THREE from 'three'
import type { V3 } from '../../engine/types'
import { Swarm, clamp, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const S1 = -40, S2 = -74, S3 = -108, S4 = -142
/** PART NINETEEN. Under the ground. There is no light here except the one you are carrying. */
export default class Cave extends Traced {
  bloom = { strength: 0.4, radius: 0.7, threshold: 0.7 }
  post = { grain: 0.045, vig: 0.75, bend: 0 }
  params = { lift: 0, cut: 0, age: 0, conn: 0, lit: 0 }
  rate = { lift: 2.4, cut: 60, age: 2, conn: 1.2 }
  keys: Key[] = [
    { u: 0, pos: [0, 2, 10], look: [0, 2.3, -10], fov: 56 }, { u: 0.9, pos: [0.2, 1.7, -5], look: [0, 1.7, -16], fov: 60 }, { u: 1.45, pos: [0, 1.6, -16], look: [0, 1.8, -28], fov: 60 }, { u: 1.8, pos: [0, 1.8, -25], look: [0, 2.4, S1], fov: 56 },
    { u: 2, pos: [0, 2.2, S1 + 9.5], look: [0, 3.2, S1 - 4], fov: 54 }, { u: 2.45, pos: [0, 2.4, S1 + 9], look: [0, 1.5, S1 - 4], fov: 54 }, { u: 2.76, pos: [3.4, 2, S1 + 0], look: [2, 2, S1 - 12], fov: 58 },
    { u: 3, pos: [0, 2.3, S2 + 10], look: [0, 2.7, S2], fov: 52 }, { u: 3.45, pos: [0, 2.6, S2 + 9.4], look: [0, 0.8, S2], fov: 52 }, { u: 3.76, pos: [-3.4, 2, S2 + 0.5], look: [-2, 2, S2 - 12], fov: 58 },
    { u: 4, pos: [0, 2.4, S3 + 11], look: [0, 3.3, S3], fov: 52 }, { u: 4.45, pos: [0, 2.6, S3 + 11.4], look: [0, 1.6, S3], fov: 52 }, { u: 4.76, pos: [3.6, 2, S3 + 0.5], look: [2, 2, S3 - 12], fov: 58 },
    { u: 5, pos: [0, 2.6, S4 + 12], look: [0, 3, S4], fov: 52 }, { u: 5.45, pos: [0, 3, S4 + 11.4], look: [0, 1.2, S4], fov: 52 }, { u: 5.8, pos: [0, 2.2, S4 - 4], look: [0, 2.2, S4 - 18], fov: 58 },
    { u: 7, pos: [0, 2, S4 - 18], look: [0, 2.3, S4 - 40], fov: 58 }, { u: 7.95, pos: [0, 2, S4 - 38], look: [0, 2.4, S4 - 60], fov: 58 }, { u: 8.7, pos: [0, 2, S4 - 48], look: [0, 3, S4 - 70], fov: 58 },
    { u: 9.3, pos: [0, 2, S4 - 56], look: [0, 4, S4 - 78], fov: 60 }, { u: 10, pos: [0, 2.2, S4 - 72], look: [0, 6, S4 - 94], fov: 62 },
  ]
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uLamp: u(new THREE.Vector3(0, 2, 8)), uHall: u(0) })
    const S = [S1, S2, S3, S4]
    this.field({ steps: 96, far: 60, stride: 0.82,
      extra: /* glsl */`
        float vault(float z) { return smoothstep(${(S4 - 52).toFixed(1)}, ${(S4 - 66).toFixed(1)}, z); }
        float wide(float z) { float w = 2.7 - 1.25 * exp(-pow((z + 15.0) / 7.0, 2.0)); ${S.map(s => `w += 3.9 * exp(-pow((z - ${(s + 1).toFixed(1)}) / 9.0, 4.0));`).join(' ')} return w + 3.4 * vault(z); }
        vec3 flame() { return vec3(0.0, mix(0.75, 5.2, p_lift), ${(S1 + 1.05).toFixed(2)} + 0.8 * p_lift); }
        float frog(vec3 q) { float d = egg(q - vec3(0.0, 0.17, 0.0), vec3(0.17, 0.15, 0.21)); q.x = abs(q.x); d = smin(d, egg(q - vec3(0.0, 0.27, 0.12), vec3(0.13, 0.09, 0.13)), 0.06); d = smin(d, length(q - vec3(0.075, 0.36, 0.13)) - 0.045, 0.03); d = smin(d, egg(q - vec3(0.17, 0.10, -0.06), vec3(0.07, 0.10, 0.15)), 0.04); d = min(d, seg(q, vec3(0.12, 0.15, 0.13), vec3(0.17, 0.0, 0.20), 0.025)); return min(d, seg(q, vec3(0.17, 0.03, -0.1), vec3(0.27, 0.0, 0.10), 0.025)); }`,
      map: /* glsl */`float map(vec3 p) { float d = 1e5; M = 1.0; vec3 q; float W = wide(p.z), V = vault(p.z); float cy = 0.55 * W; vec2 c = vec2(p.x, max(p.y - cy, (p.y - cy) * 0.6)); float n = fbm3(p * 0.55) * 1.7 + 0.25 * vn3(p * 2.3); float r = W - length(c) + (n - 0.95) * (1.0 - 0.95 * V) * min(W * 0.32, 1.0); if (V > 0.01) { float ar = W - length(vec2(abs(p.x) + 1.6, max(p.y - 2.4, 0.0)) ) + 1.2; r = mix(r, ar, V); } put(d, r * 0.72, 1.0);
        put(d, p.y - (0.16 * fbm(p.xz * 0.8) + 0.05 * vn(p.xz * 4.0)) * (1.0 - V), V > 0.5 ? 1.6 : 1.2);
        if (V > 0.02) { float z = mod(p.z, 5.0) - 2.5; float ar = W - length(vec2(abs(p.x) + 1.6, max(p.y - 2.4, 0.0))) + 1.2; put(d, length(vec2(max(ar - 0.05, 0.0), z)) - 0.30 * V, 2.0); }
        ${S.map((s, k) => `if (abs(p.z - ${(s - 1).toFixed(1)}) < 9.0) { vec2 g = floor(p.xz / 1.5); float h = hash(g + ${k * 7}.0); vec2 o = (g + 0.5 + 0.4 * (vec2(h, hash(g + 3.0)) - 0.5)) * 1.5; if (h > 0.55 && abs(o.x) > 2.2 - ${k === 2 ? '0.0' : '0.6'}) { float top = 0.55 * W + W * 0.95, L = 0.7 + 2.2 * hash(g + 5.0); float y = top - p.y; put(d, max(length(p.xz - o) - 0.26 * clamp(1.0 - y / L, 0.0, 1.0) - 0.03 * sin(y * 9.0), y - L) * 0.6, 1.3); if (h > 0.75 && abs(o.x) > 3.0) put(d, max(length(p.xz - o) - 0.34 * clamp(1.0 - p.y / (L * 0.6), 0.0, 1.0), p.y - L * 0.6) * 0.6, 1.3); } vec2 e = min(fract(p.xz / 1.5), 1.0 - fract(p.xz / 1.5)) * 1.5; d = min(d, min(e.x, e.y) + 0.22); }`).join('\n')}
        if (abs(p.z - ${S1.toFixed(1)}) < 9.0) { q = p - vec3(0.0, 0.0, ${S1.toFixed(1)}); put(d, (length(q * vec3(1.0, 1.0, 1.0) - vec3(0.0, -0.35, 0.0)) - 0.95 + 0.2 * vn3(q * 3.0)) * 0.8, 1.3); put(d, frog((q - vec3(0.0, 0.50, 0.0)) / 1.5) * 1.5, 3.0); put(d, p.z - ${(S1 - 5.4).toFixed(1)} - 0.25 * vn3(p * 0.9), 1.4); d = abs(p.x) > 2.4 ? max(d, -1e5) : d; put(d, length(p - flame()) - 0.05, 9.0); if (abs(p.x) > 2.6) { d = min(d, 1e5); } }
        if (abs(p.z - ${S2.toFixed(1)}) < 2.0) { q = p - vec3(0.0, 2.4, ${S2.toFixed(1)}); float N = p_cut, L = 3.0; float x = clamp((q.x + L) / (2.0 * L), 0.0, 0.9999), k = floor(x * N), cw = L / N; float cx = -L + (2.0 * k + 1.0) * cw; put(d, box(vec3(q.x - cx, q.y - 0.10 * sin(k * 2.4 + uTime * 0.7) * step(1.5, N), q.z), vec3(cw - 0.05 * step(1.5, N), 0.36, 0.36)) - 0.02, 4.0); d = min(d, max(d, 0.0)); }
        if (abs(p.z - ${S3.toFixed(1)}) < 3.0) { q = p - vec3(0.0, 0.0, ${S3.toFixed(1)}); float T = 8.6, a = p_age, L = 0.35 + 5.0 * a, y = T - q.y; float w = 0.10 + 0.62 * a, rr = length(q.xz) + 0.03 * sin(q.y * 7.0) + 0.05 * (vn3(q * 2.5) - 0.5) * (1.0 + 2.0 * a); float s1 = max(rr - w * clamp(1.0 - y / max(L, 0.01), 0.0, 1.0) - 0.015, y - L - 0.05); float H = 0.05 + 3.9 * a; float s2 = max(rr - (w * 1.25) * sqrt(clamp(1.0 - q.y / H, 0.0, 1.0)), q.y - H); float joined = smoothstep(0.86, 1.0, a); put(d, smin(s1, s2, 0.3 + a) * 0.6, 5.0); put(d, (rr - 0.55 * joined + 0.16 * joined * cos((q.y - 4.0) * 0.45) + (1.0 - joined) * 0.4) * 0.7, 5.0); float f = fract(uTime * 0.38); float dy = T - L - 9.0 * f * f; if (dy > H && a < 0.9) put(d, length(q - vec3(0.0, dy, 0.0)) - 0.045, 6.0); }
        if (abs(p.z - ${S4.toFixed(1)}) < 4.0) { q = p - vec3(0.0, 0.0, ${S4.toFixed(1)}); vec3 w = vec3(abs(q.x) - 2.9, q.y - 1.4, q.z); put(d, box(w, vec3(0.42, 1.4, 0.12)) - 0.03, q.x < 0.0 ? 7.0 : 7.5); put(d, cyl(q - vec3(0.0, 0.12, 0.0), 4.1, 0.10), 8.0); if (p_conn > 0.01) { float x = clamp(q.x, -2.9, 2.9), y = 2.85 + 1.5 * (1.0 - x * x / 8.41); put(d, (length(vec3(q.x - x, q.y - y, q.z)) - 0.03) * 0.6, 7.5); } }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { return vec3(0.006, 0.006, 0.010); }`,
      shade: /* glsl */`
        float dark(vec3 p, vec3 L, float k) { float len = length(L), r = 1.0, t = 0.06; vec3 l = L / len; for (int i = 0; i < 24; i++) { float h = map(p + l * t); if (M > 8.5) h = 1.0; r = min(r, k * h / t); t += clamp(h, 0.04, 0.6); if (r < 0.02 || t > len - 0.12) break; } return clamp(r, 0.0, 1.0); }
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c, o; float gl = 0.0, wet = 0.25; float st = fbm3(p * vec3(0.6, 2.2, 0.6)); c = mix(vec3(0.40, 0.33, 0.28), vec3(0.66, 0.55, 0.44), st); if (m > 1.1 && m < 1.25) c *= 0.8; else if (m > 1.25 && m < 1.35) { c = mix(vec3(0.62, 0.52, 0.42), vec3(0.86, 0.77, 0.64), st); wet = 0.6; } else if (m > 1.35 && m < 1.5) c = vec3(0.70, 0.62, 0.52) * (0.85 + 0.25 * st); else if (m > 1.55 && m < 2.5) c = vec3(0.52, 0.52, 0.55) * (0.8 + 0.3 * st); else if (m > 2.9 && m < 3.5) { c = mix(vec3(0.34, 0.62, 0.22), vec3(0.80, 0.80, 0.42), smoothstep(0.1, -0.5, n.y)); wet = 1.0; if (length(vec2(abs(p.x) - 0.115, p.y - 1.05)) < 0.045 && p.z > ${(S1 + 0.24).toFixed(2)}) c = vec3(0.02); }
          else if (m > 3.9 && m < 4.5) { float N = p_cut, x = clamp((p.x + 3.0) / 6.0, 0.0, 0.9999), f = fract(x * N); c = mix(vec3(0.12, 0.18, 0.46), vec3(1.0, 0.86, 0.52), smoothstep(0.02, 0.98, f)); gl = 0.22 + 0.4 * smoothstep(0.3, 1.0, f); } else if (m > 4.9 && m < 5.5) { c = mix(vec3(0.86, 0.70, 0.54), vec3(0.98, 0.92, 0.82), 0.5 + 0.5 * sin(p.y * 6.0 + 4.0 * st)); wet = 1.0; } else if (m > 5.9 && m < 6.5) return vec3(0.8, 0.9, 1.0); else if (m > 6.9 && m < 7.3) { c = vec3(0.62, 0.68, 0.74); wet = 0.9; } else if (m > 7.3 && m < 7.9) { c = vec3(0.92, 0.46, 0.22); wet = 0.9; if (p.y > 2.85) gl = 1.2 * p_conn; } else if (m > 7.9 && m < 8.5) { c = vec3(0.05, 0.11, 0.12); wet = 1.6; } else if (m > 8.5) return vec3(1.0, 0.84, 0.5) * 1.3;
          vec3 L = uLamp - p; float q = dot(L, L); vec3 l = L / sqrt(q), r = reflect(rd, n); float ao = 0.35 + 0.65 * open(p, n, 0.6); float mine = abs(p.z - ${S1.toFixed(1)}) < 7.0 ? smoothstep(3.5, 7.0, abs(p.z - ${S1.toFixed(1)})) : 1.0; mine = mix(mine, 1.0, 0.10);
          o = c * vec3(1.05, 0.78, 0.48) * (max(dot(n, l), 0.0) * 0.85 + 0.2) * 92.0 / (34.0 + q) * ao * mine; o += vec3(1.0, 0.8, 0.5) * wet * pow(max(dot(r, l), 0.0), 26.0) * 2.4 / (3.0 + q * 0.3) * mine;
          if (abs(p.z - ${S1.toFixed(1)}) < 9.0) { vec3 F = flame() - p; float k = dot(F, F); vec3 fl = F / sqrt(k); o += c * vec3(1.08, 0.74, 0.40) * max(dot(n, fl), 0.0) * min(mix(60.0, 46.0, p_lift) / (14.0 + k), 1.25) * dark(p + n * 0.02, F, 40.0) * ao; o += c * vec3(0.06, 0.045, 0.05); }
          if (uHall > 0.0 && abs(p.z - ${S4.toFixed(1)}) < 16.0) { vec3 F = vec3(0.0, 4.2, ${S4.toFixed(1)}) - p; float k = dot(F, F); o += c * mix(vec3(0.55, 0.85, 1.0), vec3(1.0, 0.9, 0.7), 0.35) * uHall * (0.25 + 0.75 * max(dot(n, F / sqrt(k)), 0.0)) * 24.0 / (12.0 + k) * ao; }
          float V = vault(p.z); o += c * vec3(0.10, 0.12, 0.17) * V * ao * (0.6 + 0.5 * n.y + 0.5); o += c * gl; return o * exp(-t * 0.018); }`,
      depth: /* glsl */`{ vec3 L = uLamp - ro; air += vec3(1.0, 0.6, 0.26) * 0.035 * exp(-length(cross(rd, L)) * 0.5); vec3 F = flame() - ro; float k = dot(F, rd); if (abs(F.z) < 24.0 && k > 0.0 && k < (hit ? t + 0.2 : 60.0)) air += vec3(1.0, 0.62, 0.28) * 0.45 * exp(-length(F - rd * k) * 3.4); }` }, high)
    this.mote(120, 9, '#ffd9a0', { size: 0.03, gain: 0.3, wander: 0.4, drift: [0, 0.02, 0] })
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 1.5 : -1.5, 1.1 + (i % 3) * 0.5, S4 - 26 - i * 3.1] as V3), '#ffb45e', 1.3)
    this.add('current', new Swarm('link', { tint: ['#bfe9ff', '#bfe9ff', '#ffd9a0'], gain: [0, 0.8, 0.5], pulse: 0.9, pace: 0.5 }, 0.59, 1, 0.5), [0, 1.0, S4 + 0.1])
  }
  live(f: Frame) {
    const x = f.u, P = f.p, L = this.U.uLamp.value as THREE.Vector3, s = f.still ? 0 : Math.sin(f.t * 0.9)
    L.set(this.at.x + 0.7 + f.x * 1.4 + 0.05 * s, this.at.y - 0.25 + f.y * 0.8 + 0.03 * Math.sin(f.t * 1.3), this.at.z - 1.4)
    this.U.uHall.value = P.conn; this.here('current', x, 4.95, 5.7).show({ gain: [0, 0.8 * P.conn, 0.5 * P.conn] })
    this.wash.color = '#07080b'; this.wash.amount = smooth(9.82, 10, x) * 0.8
  }
  /** Your lamp finds the words, and moves on. */
  words({ go, i }: Phase) { const a = Math.abs(go), r = clamp(1.25 - a * 1.35) * 130; return { opacity: clamp(1.4 - a * 1.3), transform: `scale(${(1 - go * -0.0 + (go > 0 ? go * 0.22 : go * 0.1)).toFixed(3)})`, clip: `circle(${r.toFixed(1)}% at ${(50 + go * (i % 2 ? 40 : -40)).toFixed(1)}% ${(50 - go * 10).toFixed(1)}%)` } }
}
