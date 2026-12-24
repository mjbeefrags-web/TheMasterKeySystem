import * as THREE from 'three'
import type { V3 } from '../../engine/types'
import { Swarm, clamp, lerp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const S1 = -40, S2 = -78, S3 = -114, S4 = -152
/** PART SEVENTEEN. A colonnade, and the sun walking through it. On the plinths stand the things that people have bowed to. */
export default class Columns extends Traced {
  bloom = { strength: 0.16, radius: 0.6, threshold: 0.9 }
  post = { grain: 0.03, vig: 0.42, bend: 0 }
  params = { effort: 0, rake: 0, door: 0, bird: 0, i0: 0, i1: 0, i2: 0, lit: 0 }
  rate = { rake: 4, door: 1.2, bird: 0.7, i0: 1, i1: 1, i2: 1, effort: 3 }
  keys: Key[] = [
    { u: 0, pos: [0, 2.2, 10], look: [0, 3.6, -20], fov: 54 }, { u: 1, pos: [0, 2, -4], look: [-1.4, 2.6, -16], fov: 54 }, { u: 1.75, pos: [0.4, 2.1, -20], look: [0.8, 2.4, -34], fov: 54 },
    { u: 2, pos: [0, 2.4, S1 + 10.5], look: [0, 3, S1], fov: 50 }, { u: 2.45, pos: [0, 2.7, S1 + 10], look: [0, 1.0, S1], fov: 50 }, { u: 2.76, pos: [-2.2, 2.3, S1 + 1], look: [-0.4, 2.8, S2 + 14], fov: 56 },
    { u: 3, pos: [0, 2.4, S2 + 11], look: [0, 3, S2], fov: 50 }, { u: 3.45, pos: [0, 3, S2 + 10.4], look: [0, 1.2, S2], fov: 50 }, { u: 3.76, pos: [3.9, 2.3, S2 + 2], look: [3.2, 2.6, S3 + 12], fov: 58 },
    { u: 4, pos: [0, 2.2, S3 + 12], look: [0, 2.8, S3], fov: 50 }, { u: 4.45, pos: [0, 2.6, S3 + 10.6], look: [0, 0.9, S3], fov: 50 }, { u: 4.76, pos: [0, 2.2, S3 - 2.6], look: [0, 2.8, S4 + 12], fov: 58 },
    { u: 5, pos: [0, 2.4, S4 + 13.5], look: [0, 2.8, S4], fov: 50 }, { u: 5.45, pos: [0, 3, S4 + 12.4], look: [0, 1.0, S4], fov: 50 }, { u: 5.8, pos: [-3.2, 2.2, S4 - 2], look: [-0.6, 2.8, S4 - 24], fov: 58 },
    { u: 7, pos: [-1.6, 2.2, S4 - 14], look: [0.6, 3, S4 - 36], fov: 56 }, { u: 7.95, pos: [1.6, 2.2, S4 - 32], look: [-0.6, 3, S4 - 54], fov: 56 }, { u: 8.7, pos: [0, 2.2, S4 - 40], look: [0, 3, S4 - 62], fov: 54 },
    { u: 9.3, pos: [0, 2.3, S4 - 46], look: [0, 3.4, S4 - 68], fov: 54 }, { u: 10, pos: [0, 3.6, S4 - 60], look: [0, 4.6, S4 - 90], fov: 52 },
  ]
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uL: u(new THREE.Vector3(0.7, 0.5, 0.3)), uSet: u(0) })
    this.field({ steps: 92, far: 130, stride: 0.9,
      extra: /* glsl */`
        float shell(vec2 p, float r) { float l = length(p) / r, a = atan(p.y, p.x); float s = fract(log(max(l, 0.02)) * 1.15 - a / 6.28318); return smoothstep(1.0, 0.94, l) * (0.55 + 0.45 * sin(s * 6.28318)) * (0.8 + 0.2 * sin(a * 26.0 + l * 8.0)); }
        float relief(vec2 p) { return max(shell(p - vec2(-0.6, 0.2), 1.45), max(shell((p - vec2(1.7, -0.95)) * vec2(-1.0, 1.0), 0.75), max(shell(p - vec2(1.55, 1.15), 0.55), shell(p - vec2(-2.3, -1.25), 0.5)))); }
        float gate(vec3 p) { vec3 l = uL; float s = sign(l.x), k = (4.6 * s - p.x) / l.x; if (k < 0.0) return 1.0; vec3 q = p + l * k; float z = abs(mod(q.z, 6.0) - 3.0); float o = smoothstep(0.62, 0.95, z); if (q.y > 7.9) o = smoothstep(9.7, 10.0, q.y); else if (q.y > 7.4) o = 0.0; float k2 = (4.6 * s - p.x + 0.0) / l.x; return o; }`,
      map: /* glsl */`float map(vec3 p) { float d = 1e5; M = 1.0; vec3 q; put(d, p.y, 1.0); float ax = abs(p.x), z = mod(p.z, 6.0) - 3.0; vec3 c = vec3(ax - 4.6, p.y, z); float r = length(c.xz), a = atan(c.z, c.x);
        put(d, max(r - 0.76 + 0.018 * p.y - 0.035 * abs(sin(a * 10.0)), max(p.y - 7.4, -p.y)) * 0.9, 2.0); put(d, min(box(c - vec3(0.0, 0.2, 0.0), vec3(0.95, 0.2, 0.95)), box(c - vec3(0.0, 7.6, 0.0), vec3(0.98, 0.26, 0.98))) - 0.04, 2.0); put(d, box(vec3(ax - 4.6, p.y - 8.8, 0.0), vec3(0.85, 0.95, 400.0)), 3.0); put(d, box(vec3(ax - 4.6, p.y - 9.85, 0.0), vec3(1.15, 0.14, 400.0)), 3.0);
        if (p.z > -34.0 && p.z < -7.0) { float zc = clamp(floor((-p.z - 9.0) / 5.0), 0.0, 4.0); float s = mod(zc, 2.0) < 0.5 ? -1.0 : 1.0; q = p - vec3(s * 2.3, 0.0, -11.5 - zc * 5.0); put(d, box(q - vec3(0.0, 0.7, 0.0), vec3(0.62, 0.7, 0.62)) - 0.03, 3.0); q.y -= 2.25; float e; if (zc < 0.5) { e = length(q.xz + 0.10 * vec2(sin(q.y * 4.0 + uTime), cos(q.y * 3.0 - uTime))) - 0.52 * (1.0 - smoothstep(-0.5, 1.1, q.y)); e = max(e, abs(q.y) - 1.1) * 0.7; } else if (zc < 1.5) e = length(q) - 0.72; else if (zc < 2.5) e = ring(q.xzy, 0.62, 0.13); else if (zc < 3.5) { float ly = floor(clamp((q.y + 0.82) / 0.17, 0.0, 9.0)); vec3 w = q - vec3(0.10 * sin(ly * 2.3), -0.74 + ly * 0.17, 0.08 * cos(ly * 1.7)); e = cyl(w, 0.46, 0.06) - 0.015; } else { e = min(max(length(q.xy * vec2(1.0, 0.72)) - 0.78, abs(q.z) - 0.05), box(q + vec3(0.0, 0.85, 0.0), vec3(0.3, 0.05, 0.25))); } put(d, e, 4.0 + 0.1 * zc); d = min(d, max(d, 0.0)); }
        if (abs(p.z - ${S1.toFixed(1)}) < 3.0) { q = p - vec3(0.0, 0.0, ${S1.toFixed(1)}); put(d, cyl(q - vec3(0.0, 0.3, 0.0), 1.5, 0.3) - 0.02, 3.0); }
        if (abs(p.z - ${S2.toFixed(1)}) < 3.0) { q = p - vec3(0.0, 2.7, ${S2.toFixed(1)}); float w = box(q, vec3(3.1, 2.4, 0.35)); if (w < 0.4) w -= 0.055 * relief(q.xy) * smoothstep(0.2, 0.36, q.z); put(d, w * 0.7, 5.0); put(d, box(q + vec3(0.0, 2.5, 0.0), vec3(3.5, 0.22, 0.7)), 3.0); }
        if (abs(p.z - ${S3.toFixed(1)}) < 4.0) { q = p - vec3(0.0, 0.0, ${S3.toFixed(1)}); float w = box(q - vec3(0.0, 3.6, 0.0), vec3(3.9, 3.6, 0.4)); float o = min(box(q - vec3(0.0, 1.9, 0.0), vec3(1.25, 1.9, 1.0)), max(length(q.xy - vec2(0.0, 3.8)) - 1.25, abs(q.z) - 1.0)); put(d, max(w, -o), 3.0); for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec3 w2 = q - vec3(s * 1.25, 0.0, -0.2); w2.xz = rot(s * -1.75 * p_door) * w2.xz; put(d, max(box(w2 - vec3(-s * 0.62, 2.45, 0.0), vec3(0.61, 2.45, 0.05)), length(vec2(w2.x + s * 1.25, max(w2.y - 3.8, 0.0))) - 1.24), 6.0); } }
        if (abs(p.z - ${S4.toFixed(1)}) < 3.0) { float k = clamp(floor(p.x / 2.6 + 0.5), -1.0, 1.0); q = p - vec3(k * 2.6, 0.0, ${S4.toFixed(1)}); put(d, box(q - vec3(0.0, 0.42, 0.0), vec3(0.85, 0.42, 0.85)) - 0.03, 3.0); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float h = max(rd.y, 0.0); vec3 lo = mix(vec3(0.96, 0.92, 0.84), vec3(0.98, 0.56, 0.34), uSet), hi = mix(vec3(0.46, 0.62, 0.84), vec3(0.20, 0.22, 0.44), uSet); vec3 c = mix(lo, hi, smoothstep(0.0, 0.7, h)); float s = max(dot(rd, uL), 0.0); c += vec3(1.0, 0.85, 0.6) * (0.35 * pow(s, 16.0) + 0.6 * smoothstep(0.9984, 0.9992, s)); if (uSet > 0.6) { vec2 g = vec2(rd.x / max(-rd.z, 0.1), h) * 48.0; vec2 i = floor(g); float w = step(0.8, hash(i)) * step(0.012, h) * step(h, 0.085) * smoothstep(0.35, 0.2, max(abs(fract(g.x) - 0.5), abs(fract(g.y) - 0.5))); c = mix(c, vec3(0.30, 0.20, 0.34), smoothstep(0.10, 0.095, h) * smoothstep(0.7, 1.0, uSet) * step(0.3, hash(vec2(floor(rd.x / max(-rd.z, 0.1) * 9.0), 3.0)) + 0.6 - h * 6.0)); c = mix(c, vec3(1.0, 0.72, 0.34), w * smoothstep(0.7, 1.0, uSet)); } return c; }`,
      shade: /* glsl */`vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c; float gl = 0.0, sp = 0.0;
          float st = fbm3(p * vec3(0.7, 1.6, 0.7)); vec3 lime = mix(vec3(0.80, 0.76, 0.69), vec3(0.95, 0.92, 0.85), st); if (m < 1.5) { vec2 g = p.xz / vec2(2.3, 3.0); g.y += 0.5 * mod(floor(g.x), 2.0); vec2 e = min(fract(g), 1.0 - fract(g)); c = mix(vec3(0.76, 0.71, 0.64), vec3(0.88, 0.84, 0.76), hash(floor(g))) * mix(0.7, 1.0, smoothstep(0.005, 0.02, min(e.x, e.y))); } else if (m < 3.5) c = lime; else if (m < 4.05) c = vec3(0.86, 0.36, 0.18); else if (m < 4.15) c = vec3(0.92, 0.72, 0.30); else if (m < 4.25) c = vec3(0.30, 0.46, 0.54); else if (m < 4.35) { c = vec3(0.92, 0.70, 0.26); sp = 0.6; } else if (m < 4.9) { c = abs(n.z) > 0.8 ? vec3(0.62, 0.72, 0.80) : vec3(0.8, 0.62, 0.3); sp = 0.8; } else if (m < 5.5) c = vec3(0.90, 0.85, 0.74); else c = mix(vec3(0.38, 0.23, 0.16), vec3(0.52, 0.34, 0.22), vn3(p * vec3(9.0, 0.8, 9.0)));
          vec3 L = uL; float sh = gate(p + n * 0.05); if (m > 4.9 && m < 5.5) { float a = p_rake * 1.5; L = normalize(vec3(-sin(a) * 1.0, sin(a) * 0.22, cos(a) + 0.02)); sh = sunlit(p + n * 0.02, L, 1.2); sh *= 0.85; } else if (sh > 0.01) sh *= sunlit(p + n * 0.05, L, 7.0);
          vec3 sun = mix(vec3(1.10, 0.96, 0.74), vec3(1.15, 0.52, 0.26), uSet); vec3 li = sun * max(dot(n, L), 0.0) * sh * (m > 4.9 && m < 5.5 ? 0.62 : 1.0) + mix(vec3(0.44, 0.44, 0.54), vec3(0.24, 0.24, 0.42), uSet) * (0.65 + 0.35 * n.y) * (0.35 + 0.65 * open(p, n, 0.8)) * (m > 4.9 && m < 5.5 ? 0.45 + 0.4 * (1.0 - p_rake) : 1.0) + sun * 0.13 * max(0.6 - n.y, 0.0); vec3 r = reflect(rd, n); vec3 o = c * li + sp * sky(vec3(r.x, abs(r.y), r.z)) * 0.35;
          return mix(o, mix(sky(vec3(rd.x, 0.03, rd.z)), vec3(0.9, 0.86, 0.80), 0.2 * (1.0 - uSet)), 1.0 - exp(-t * 0.0085)); }`,
      depth: /* glsl */`{ float T = min(hit ? t : 46.0, 46.0), s = 0.0, j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); for (int i = 0; i < 12; i++) { vec3 p = ro + rd * T * (float(i) + j) / 12.0; if (abs(p.x) < 4.4 && p.y < 9.0) s += gate(p); } air += mix(vec3(1.0, 0.92, 0.72), vec3(1.0, 0.50, 0.26), uSet) * s / 12.0 * T * mix(0.0062, 0.0075, uSet) * (0.8 + 0.4 * pow(max(dot(rd, uL), 0.0), 3.0)); }` }, high)
    this.mote(420, 12, '#fff3d6', { size: 0.035, gain: 0.5, wander: 0.6, drift: [0.04, 0.02, 0] })
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 3.3 : -3.3, 1.5, S4 - 24 - i * 3] as V3), '#b25a1e', 1.5)
    this.add('muse', new Swarm('muse', { tint: ['#3a2350'], gain: 1 }, 1, 1.5, 0), [0, 0.6, S1])
    this.add('bird', new Swarm('dove', { tint: ['#fffdf4', '#f3d79a'], gain: 0.6, pulse: 0.2 }, 1, 1, 0.05), [0, 1.3, S3 + 2.4])
    this.add('idols', new Swarm('idols', { tint: ['#8c2f1c', '#9a6410', '#2d3f6e', '#3a2350', '#2c5a34', '#7a3a1c'], gain: 1 }, 1, 1.5, 0), [0, 0.87, S4])
  }
  live(f: Frame) {
    const x = f.u, P = f.p, L = this.U.uL.value as THREE.Vector3, a = lerp(-0.9, 1.0, smooth(0, 8.6, x)), set = smooth(6.4, 9.4, x), low = smooth(8.9, 9.7, x); this.U.uSet.value = set
    L.set(lerp(-0.95, -0.55, smooth(4, 8, x)), lerp(0.85, 0.26, set), a); L.lerp(new THREE.Vector3(0.05, 0.12, -1), low).normalize()
    const e = P.effort, m = this.here('muse', x, 1.95, 2.8); m.show({ pose: clamp(Math.abs(e - 0.26) * 2.2 - 0.12), pulse: 0.15 })
    const b = this.here('bird', x, 3.95, 4.78); b.show({ pose: 1 - P.bird, gain: 0.6 * smooth(0.05, 0.4, P.bird) }); if (!f.still) b.object.position.y = 1.3 + 0.05 * Math.sin(f.t * 1.1) * P.bird
    const i = this.here('idols', x, 4.95, 5.8), k = [P.i0, P.i1, P.i2]; i.show({ pose: [...k, 0, 0, 0], gain: [...k.map(v => 1 - 0.55 * v), ...k.map(v => smooth(0.45, 1, v))] })
    this.wash.color = '#1c2550'; this.wash.amount = smooth(9.7, 10, x) * 0.95; void near
  }
  /** Sunlight crosses the words, uncovering them; then the shade follows it. */
  words({ go, i }: Phase) { const s = i % 2 ? 1 : -1, a = clamp(-go), b = clamp(go), l = 112 * (s > 0 ? a : b), r = 112 * (s > 0 ? b : a); return { opacity: clamp(1.5 - Math.abs(go) * 1.3), transform: `translateX(${(s * go * -1.4).toFixed(2)}vw)`, clip: `polygon(${l - 14}% -20%, ${114 - r + 6}% -20%, ${114 - r - 6}% 120%, ${l - 26}% 120%)` } }
}
