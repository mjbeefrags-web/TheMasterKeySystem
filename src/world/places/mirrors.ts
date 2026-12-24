import type { V3 } from '../../engine/types'
import { Swarm, bell, clamp, lerp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const SILVER = '#dcd3ee', PLUM = '#8d6fb0', GOLD = '#f4d3a0', ROSE = '#d7a3b8'
/** PART FOUR. A hall of standing mirrors. Everything you can see of yourself is in a glass; you are the one walking. */
export default class Mirrors extends Traced {
  bloom = { strength: 0.42, radius: 0.7, threshold: 0.6 }
  post = { grain: 0.03, vig: 0.8, bend: 0 }
  /** pick: which glass; given: how many are only things you have; take: what one pane keeps; clear: how sharp the promise has made you; flow; empty: the last room */
  params = { pick: 0, given: 0, take: 0, clear: 0, give: 0.4, lit: 0 }
  rate = { pick: 5, clear: 1.2 }
  keys: Key[] = [
    { u: 0, pos: [0, 0.2, 22], look: [0, 0.3, 0], fov: 50 }, { u: 1, pos: [-1.2, 0.2, 10], look: [0.6, 0.2, -10], fov: 52, roll: 0.02 },
    { u: 1.6, pos: [1.2, 0.2, -4], look: [-0.5, 0.2, -24], fov: 54, roll: -0.02 }, { u: 2, pos: [0, 0.2, -20.5], look: [0, 0.1, -34], fov: 60 },
    { u: 2.45, pos: [0, 0.2, -24.5], look: [0, -0.1, -34], fov: 66 }, { u: 2.72, pos: [0.7, 0.2, -27.5], look: [3, 0, -34], fov: 60 },
    { u: 2.85, pos: [6.6, 0.4, -37], look: [4, 0.3, -56], fov: 66, roll: 0.05 }, { u: 3, pos: [1.5, 0.4, -52], look: [0, 0.3, -70], fov: 54 },
    { u: 3.45, pos: [-1.6, 0.4, -57], look: [0, -0.1, -70], fov: 54 }, { u: 3.75, pos: [-6.8, 0.4, -68], look: [-3, 0.3, -86], fov: 64, roll: -0.05 },
    { u: 4, pos: [-0.8, 0.3, -86], look: [0, 0.3, -100], fov: 52 }, { u: 4.45, pos: [0, 0.2, -90.5], look: [0, -0.1, -100], fov: 54 },
    { u: 4.75, pos: [5.6, 0.4, -102], look: [2, 0.3, -122], fov: 66, roll: 0.05 }, { u: 5, pos: [0, 0.4, -112], look: [0, 0.3, -130], fov: 56 },
    { u: 5.45, pos: [0, 0.5, -118], look: [0, 0.1, -130], fov: 60 }, { u: 5.8, pos: [0, 0.8, -131], look: [0, 0.6, -150], fov: 66 },
    { u: 6, pos: [0, 1.2, -146], look: [0, 0.5, -170], fov: 52 }, { u: 6.7, pos: [0, 0.9, -156], look: [0, 0.4, -180], fov: 50 },
    { u: 7, pos: [-3, 0.6, -168], look: [0, 0.4, -186], fov: 52 }, { u: 7.9, pos: [3, 0.6, -192], look: [0, 0.4, -212], fov: 52 },
    { u: 8.3, pos: [1.4, 0.5, -200], look: [0, 0.4, -222], fov: 50 }, { u: 8.75, pos: [0, 0.4, -206], look: [0, 0.4, -222], fov: 48 },
    { u: 9.3, pos: [0, 0.4, -213], look: [0, 0.4, -222], fov: 50 }, { u: 9.7, pos: [0, 0.4, -217.5], look: [0, 0.4, -230], fov: 66 }, { u: 10, pos: [0, 0.4, -221], look: [0, 0.4, -240], fov: 80 },
  ]
  private calm = 0; private px = 0; private py = 0; private stir = 0
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uStir: u(0), uBreak: u(0) })
    this.field({ steps: 84, far: 70, stride: 0.95,
      extra: /* glsl */`
        float pane(vec3 q, vec2 h) { return box(q, vec3(h, 0.02)); }
        void glass(inout float d, vec3 q, vec2 h) { put(d, pane(q, h), 2.0); float f = max(pane(q + vec3(0.0, 0.0, 0.05), h + 0.07), -box2(q.xy, h)); put(d, f, 3.0); }`,
      map: /* glsl */`float map(vec3 p) {
        float d = 1e5; M = 0.0; float z = -p.z;
        float w = 0.012 * uStir * sin(length(p.xz - uEye.xz) * 5.0 - uTime * 4.0) * smoothstep(-140.0, -150.0, p.z);
        put(d, p.y + 1.62 + w, 1.0);
        if (z < 22.0 || (z > 36.0 && z < 134.0) || (z > 160.0 && z < 204.0)) { vec3 q = p; float k = floor(q.z / 9.0); q.z = mod(q.z, 9.0) - 4.5; float s = hash(vec2(k, 3.0)) - 0.5; q.x = abs(q.x + s * 1.2) - 8.2 - (z > 160.0 ? 1.5 : 0.0); q.xz = rot(0.75 + s * 0.6) * q.xz; q.y -= 0.35 + s * 0.4; glass(d, q, vec2(1.35, 2.0 + s * 0.6)); if (z < 24.0 && z > 12.0) d = min(d, 3.0); d = min(d, 1.8 + 0.0 * d) ; }
        if (z > 14.0 && z < 46.0) { vec3 q = p - vec3(0.0, 0.25, -25.0); float a = atan(q.x, -q.z), k = clamp(floor(a / 0.4 + 0.5 + 0.5) - 0.5, -2.5, 2.5); q.xz = rot(k * 0.4) * q.xz; q.z += 8.2; q.xz = rot(0.0) * q.xz; glass(d, q, vec2(1.28, 1.9)); }
        if (z > 56.0 && z < 84.0) { vec3 q = p - vec3(0.0, 0.7, -70.0); vec2 k = clamp(floor(q.xy / 1.3 + 0.5), vec2(-2.0, -1.0), vec2(2.0, 2.0)); vec3 r = q - vec3(k * 1.3, 0.0); float me = 1.0 - step(0.5, length(k - vec2(1.0, 0.0))); r.xz = rot((hash(k + 4.0) - 0.5) * 0.16 * p_take) * r.xz; r.z -= me * p_take * 0.9; glass(d, r, vec2(0.58)); }
        if (z > 86.0 && z < 112.0) glass(d, p - vec3(0.0, 0.9, -100.0), vec2(1.75, 2.5));
        if (z > 206.0) { vec3 q = p - vec3(0.0, 0.5, -222.0); if (uBreak < 0.98) glass(d, q, vec2(2.4, 2.4) * (1.0 - uBreak * 0.0)); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float h = rd.y; vec3 c = mix(vec3(0.115, 0.062, 0.165), vec3(0.032, 0.018, 0.055), smoothstep(-0.05, 0.5, h)); float mist = fbm(vec2(atan(rd.x, rd.z) * 3.0, h * 5.0 - uTime * 0.02)); c += vec3(0.42, 0.26, 0.50) * mist * exp(-abs(h - 0.02) * 7.0) * (0.75 + 0.5 * uBreath); return c ; }`,
      shade: /* glsl */`
        vec3 lampAt(vec3 p) { return vec3(0.95, 0.80, 0.70) * (0.9 + 0.35 * uBreath) / (1.0 + dot(p - uEye, p - uEye) * 0.035); }
        vec3 flat3(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 k = m > 2.5 ? vec3(0.80, 0.72, 0.92) : m > 1.5 ? vec3(0.13, 0.09, 0.18) : vec3(0.11, 0.07, 0.15); float f = pow(1.0 - abs(dot(n, rd)), 3.0); return k * (0.22 + 1.6 * lampAt(p) * max(dot(n, -rd), 0.0)) + k * f; }
        vec3 bounce(vec3 p, vec3 r) { float t = 0.08; bool ok = false; for (int i = 0; i < 40; i++) { float d = map(p + r * t); if (d < 0.006 * (1.0 + t)) { ok = true; break; } t += d; if (t > 45.0) break; } if (!ok) return sky(r) * 1.4; float m = M; vec3 q = p + r * t; vec3 c = flat3(q, normal(q, t), r, t, m); if (m > 1.5 && m < 2.5) c = sky(vec3(-r.x, r.y, -r.z)) * 1.6; return mix(sky(r), c, exp(-t * 0.05)); }
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c;
          if (m > 1.5 && m < 2.5) { c = bounce(p + n * 0.02, reflect(rd, n)) * 0.95; float e = pow(1.0 - abs(dot(n, rd)), 3.0); c += vec3(0.22, 0.18, 0.31) * (0.3 + e); float streak = smoothstep(0.75, 1.0, fbm(vec2(p.x * 0.6 + p.y * 1.4 + p.z, p.y * 0.3))); c += vec3(0.10, 0.09, 0.14) * streak;
            float cr = uBreak * smoothstep(0.035, 0.0, abs(fbm(p.xy * 1.6) - 0.5)); c += vec3(1.0, 0.9, 0.8) * cr; }
          else if (m < 1.5) { vec3 r = reflect(rd, normalize(n + 0.02 * vec3(vn(p.xz * 1.5) - 0.5, 0.0, vn(p.zx * 1.5) - 0.5))); float fr = 0.18 + 0.7 * pow(1.0 - max(dot(n, -rd), 0.0), 3.0); c = flat3(p, n, rd, t, m) + bounce(p + n * 0.02, r) * fr; vec2 g = abs(fract(p.xz / 3.0) - 0.5); c *= 1.0 - 0.35 * smoothstep(0.488, 0.498, max(g.x, g.y)); }
          else c = flat3(p, n, rd, t, m) + bounce(p + n * 0.02, reflect(rd, n)) * 0.3;
          return mix(sky(rd), c, exp(-t * 0.022)); }`,
      depth: 'if (hit && m > 1.5 && m < 2.5) gl_FragDepth = 1.0; else if (uU < 4.8 || (uU > 6.0 && uBreak < 0.02)) gl_FragDepth = 0.0;' }, high)
    this.mote(500, 16, '#cbb6e8', { size: 0.028, gain: 0.4, wander: 0.5 }); this.motes!.material.depthTest = false
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 2.6 : -2.6, 0.2 + (i % 3) * 0.5, -176 - i * 3.4] as V3), GOLD, 1.3); this.lamps!.material.depthTest = false
    this.add('selves', new Swarm('selves', { tint: [SILVER, ROSE, GOLD, PLUM, '#e79aa0', SILVER, GOLD], gain: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0], pulse: [0, 0, 0, 0.9, 0.5, 0], pace: 0.2, pulseWidth: 30 }, 1, 0.75, 0.6), [0, 0.2, -25])
    this.add('whole', new Swarm('whole', { tint: [SILVER, GOLD], gain: [0.9, 1] }, 1.15, 0.75, 0.6), [0, 0.9, -72])
    this.add('promise', new Swarm('whole', { tint: [SILVER, GOLD], gain: [0.9, 1], pose: 0.8 }, 1.02, 0.75, 0.6), [0, 0.6, -101.6])
    this.add('channel', new Swarm('channel', { tint: [GOLD, GOLD, SILVER, GOLD], gain: [0.6, 0.6, 0.8, 0], pulse: [0.8, 0.8, 0, 0], pace: 0.2, pulseWidth: 40 }, 1, 0.8, 0.6), [0, 0, -130])
    this.add('last', new Swarm('breaking', { tint: [SILVER, GOLD], gain: [1.2, 0], pulse: [0, 0.8], pace: 0.3, pulseWidth: 30 }, 1, 0.8, 0.6), [0, 0.6, -223.4])
  }
  eye(k: { pos: V3; look: V3 }, f: Frame) { const w = smooth(2.24, 2.42, f.u) * (1 - smooth(2.5, 2.62, f.u)); if (w > 0) { this.turn = near(this.turn, (f.p.pick - 2.5) * 0.4, 3, f.dt); const a = this.turn * w; k.look = [k.pos[0] + Math.sin(a) * 8, k.look[1], k.pos[2] - Math.cos(a) * 8] } }
  private turn = 0
  live(f: Frame) {
    const x = f.u, move = Math.abs(f.x - this.px) + Math.abs(f.y - this.py); this.px = f.x; this.py = f.y
    this.calm = move > 0.003 ? 0 : this.calm + f.dt; this.out.calm = this.calm; this.stir = near(this.stir, this.calm > 0.4 ? 0 : 1, this.calm > 0.4 ? 0.35 : 3, f.dt); this.U.uStir.value = f.still ? 0 : this.stir
    const br = smooth(9.2, 9.7, x); this.U.uBreak.value = br
    const s = this.here('selves', x, 1.8, 2.75), k = f.p.given; s.light = 1; s.object.rotation.y = 0; void k
    this.here('whole', x, 2.95, 3.7).light = 1 - 0.75 * f.p.take; this.here('promise', x, 3.9, 4.7); this.swarms.promise.show({ pose: 0.85 * (1 - f.p.clear), gain: [0.55 + 0.5 * f.p.clear, 0.5 + f.p.clear] })
    const g = f.p.give; this.here('channel', x, 5, 5.72); this.swarms.channel.show({ gain: [0.15 + 0.75 * g, 0.05 + 0.9 * g, 0.55 + 0.4 * g, 0.5 * (1 - g)], pace: 0.06 + 0.3 * g })
    this.here('last', x, 8.2, 10.4); this.swarms.last.show({ pose: br, gain: [0.95, br] })
    this.wash.color = '#0c1626'; this.wash.amount = smooth(9.85, 10, x) * 0.75; void bell; void lerp
  }
  /** Words turn into view as a standing glass does. */
  words({ go, tall }: Phase) { const a = Math.abs(go); return { opacity: clamp(1.15 - a * 1.6), transform: `perspective(1400px) translateX(${(go * (tall ? 12 : 26)).toFixed(2)}vw) rotateY(${(-go * 74).toFixed(1)}deg)`, blur: a * 2 } }
}
