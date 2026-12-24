import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const WHITE = '#e6efff', GOLD = '#ffd79a', BLUE = '#7da7f0'
/** The questions hang in the sky as the shape of a key. */
const KEY: V3[] = [[-3.2, 0, 0], [-2.6, 1, 0], [-1.6, 1, 0], [-1, 0, 0], [-1.6, -1, 0], [-2.6, -1, 0], [0.6, 0, 0], [2.2, 0, 0], [2.2, -0.9, 0], [3.1, -0.02, 0]]
/** PART SEVEN. Adrift among stars that wait for somebody to see a figure in them. */
export default class Chart extends Traced {
  res = 0.85
  bloom = { strength: 0.5, radius: 0.7, threshold: 0.5 }
  post = { grain: 0.03, vig: 0.6, bend: 0 }
  params = { fix: 0, grow: 0, dig: 0, lit: 0 }
  keys: Key[] = [
    { u: 0, pos: [0, 0, 10], look: [0, 0.6, -20], fov: 60, roll: 0.12 }, { u: 1, pos: [2, 1, -4], look: [0, 0, -30], fov: 56, roll: 0.02 }, { u: 1.7, pos: [-1.5, 0, -22], look: [0, 0, -50], fov: 56, roll: -0.06 },
    { u: 2, pos: [0, 0, -30], look: [0, 0, -42], fov: 54 }, { u: 2.45, pos: [0, 0.2, -32.4], look: [0, 0.35, -42], fov: 54, roll: 0.02 }, { u: 2.74, pos: [5, 1.6, -38], look: [2, 0.4, -54], fov: 60, roll: 0.12 },
    { u: 3, pos: [4, 1.4, -62], look: [0, 0, -74], fov: 52 }, { u: 3.45, pos: [3.3, 0.8, -64.6], look: [0, -0.1, -74], fov: 52 }, { u: 3.75, pos: [-5, 1.6, -72], look: [-3, 0.6, -90], fov: 60, roll: -0.12 },
    { u: 4, pos: [-1.4, 0.6, -95], look: [0, 0.6, -106], fov: 54 }, { u: 4.45, pos: [0, 0.6, -96.4], look: [0, 0.9, -106], fov: 56 }, { u: 4.75, pos: [4.2, 1, -103], look: [2, 0.6, -122], fov: 60, roll: 0.1 },
    { u: 5, pos: [1.4, 0.8, -127], look: [0, 0.5, -138], fov: 52 }, { u: 5.45, pos: [0, 0.8, -129], look: [0, 0.8, -138], fov: 52 }, { u: 5.85, pos: [-3.6, 2.2, -134], look: [-1, 1.4, -156], fov: 58, roll: -0.08 }, { u: 6.5, pos: [0, 0.6, -152], look: [0, 0.4, -176], fov: 54 },
    { u: 7, pos: [-1.4, 0.4, -158], look: [0, 0.2, -180], fov: 54 }, { u: 7.9, pos: [1.6, 0.4, -165], look: [0, 0.1, -180], fov: 54 }, { u: 8.4, pos: [0, 0.4, -168], look: [0, 0.2, -190], fov: 54 },
    { u: 9.1, pos: [0, 0.4, -184], look: [0, 0.2, -210], fov: 58, roll: 0.05 }, { u: 10, pos: [0, 0, -194], look: [0, 0, -220], fov: 62 },
  ]
  private turn = 0
  constructor(high: boolean) {
    super(); this.U.uOrder = u(0)
    this.field({ steps: 1, far: 1, map: 'float map(vec3 p) { return 1e4; }', shade: 'vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { return vec3(0.0); }',
      extra: /* glsl */`
        float pts(vec2 q, float k) { vec2 c = floor(q), f = fract(q); float h = hash(c + k), s = 0.0; vec2 o = vec2(hash(c + k + 3.1), hash(c + k + 7.7)) * 0.8 + 0.1; float d = length(f - o); s = smoothstep(0.035 + 0.05 * h, 0.0, d) * step(0.55, h); return s * (0.55 + 0.45 * sin(uTime * (0.4 + h * 1.4) + h * 40.0)); }`,
      sky: /* glsl */`vec3 sky(vec3 rd) {
        vec3 d = rd; d.xy = rot(0.5 + uTime * 0.004) * d.xy; d.xz = rot(uEye.z * 0.0035) * d.xz; float lat = asin(clamp(d.y, -1.0, 1.0)), lon = atan(d.x, -d.z);
        vec3 c = mix(vec3(0.018, 0.045, 0.135), vec3(0.030, 0.085, 0.230), smoothstep(-0.9, 0.9, rd.y));
        float band = exp(-pow((lat + 0.25 * sin(lon * 1.0) - 0.05) * 2.6, 2.0)), n = fbm3(d * 3.2 + 2.0), n2 = fbm3(d * 7.0 - 4.0); float dust = smoothstep(0.42, 0.66, n2);
        c += band * (vec3(0.22, 0.30, 0.52) * n * 1.05 + vec3(0.34, 0.22, 0.30) * pow(n, 3.0) * 1.3) * (1.0 - 0.62 * dust) * (0.85 + 0.3 * uBreath);
        vec2 g = vec2(lon * 6.0 / 1.5708, lat * 6.0 / 1.5708); vec2 e = abs(fract(g) - 0.5); float w = 0.496; c += vec3(0.20, 0.34, 0.62) * (smoothstep(w - 0.006, w + 0.002, e.x) * smoothstep(1.35, 0.9, abs(lat)) + smoothstep(w - 0.006, w + 0.002, e.y)) * 0.30;
        vec2 q = vec2(lon * cos(lat), lat); float s = pts(q * 26.0, 1.0) + 0.6 * pts(q * 55.0, 9.0) + 0.35 * pts(q * 90.0, 17.0) * (0.6 + band); c += vec3(0.85, 0.92, 1.0) * s * (1.0 - uOrder * 0.7);
        return c; }` }, high)
    this.mote(1100, 46, '#dfeaff', { size: 0.055, gain: 0.8, wander: 0.2 })
    this.ten(KEY.map(k => [k[0] * 1.5, k[1] * 1.5 + 0.9, k[2] - 180] as V3), GOLD, 2)
    this.add('minds', new Swarm('minds', { tint: [WHITE, BLUE, WHITE, WHITE], gain: 0.5, pulse: 0.8, pace: 0.2, pulseWidth: 30 }, 1.6, 0.8, 0.8), [0, 0, -30])
    this.add('plans', new Swarm('plans', { tint: [WHITE], gain: [0.9, 0, 0], pose: 0.92 }, 1.25, 1, 0.8), [0, 0.5, -42])
    this.add('motor', new Swarm('motor', { tint: [WHITE, GOLD, GOLD, GOLD], gain: 0.8, pose: [0, 1, 1, 1] }, 1, 0.9, 0.8), [0, 0.4, -74]); this.add('rotor', new Swarm('rotor', { tint: [BLUE], gain: 0.8 }, 1, 0.9, 0.8), [0, 0.4, -74])
    this.add('braid', new Swarm('braid', { tint: ['#ffb6a2', WHITE, BLUE, GOLD], gain: 0.4, pose: 1 }, 1, 0.8, 0.6), [0, 0.7, -106])
    this.add('sown', new Swarm('sown', { tint: [BLUE, GOLD, WHITE, '#bfe8cf', '#bfe8cf', GOLD], gain: [0.45, 1, 0.7, 0.8, 0.7, 0.9], pose: 1 }, 1, 0.9, 0.7), [0, 0.6, -138])
    this.add('settle', new Swarm('settle', { tint: ['#dfe6ff'], gain: 0.8, pose: 1 }, 1, 1.6, 0.9), [0, 0, -206])
  }
  live(f: Frame) {
    const x = f.u, dt = f.still ? 0 : f.dt; this.here('minds', x, 1, 1.85); this.swarms.minds.light = 0.35
    this.here('plans', x, 2, 2.75).light = 0.42
    const m = this.here('motor', x, 2.98, 3.75), r = this.here('rotor', x, 2.98, 3.75); m.light = r.light = 0.4; const k = f.p.fix / 3; this.turn += dt * (0.25 + k * k * 4); m.object.rotation.set(0.12, 0.55 + 0.15 * Math.sin(f.t * 0.3) + f.x * 0.5, 0); r.object.rotation.set(0.12, m.object.rotation.y, 0); r.object.rotateZ(this.turn); r.object.position.y = 0.4 + (f.still ? 0 : (1 - k) * 0.07 * Math.sin(this.turn * 5)); m.object.position.x = f.still ? 0 : (1 - k) * 0.03 * Math.sin(f.t * 21)
    const b = this.here('braid', x, 4, 4.75); b.light = 0.5; b.object.rotation.y = f.t * 0.12
    const s = this.here('sown', x, 5, 5.8), g = f.p.grow; s.light = 0.4; s.object.rotation.y = 0.2 * Math.sin(f.t * 0.2); s.show({ pose: [0, 0, 1 - smooth(0.1, 0.45, g), 1 - smooth(0.25, 0.65, g), 1 - smooth(0.5, 0.85, g), 1 - smooth(0.78, 1, g)], gain: [0.45, 1, 0.7, 0.8 * smooth(0.2, 0.4, g), 0.7 * smooth(0.45, 0.65, g), 0.9 * smooth(0.75, 0.9, g)] }); s.object.position.y = 0.6 + 0.5 * f.p.dig
    const o = smooth(9.05, 9.75, x); this.here('settle', x, 9.05, 11, 0.4).show({ pose: 1 - o }); this.U.uOrder.value = o; this.wash.color = '#12123a'; this.wash.amount = smooth(9.6, 10, x) * 0.5; void clamp; void near
  }
  /** Words come up out of the distance like something you are flying towards, and go past you. */
  words({ go }: Phase) { const k = go < 0 ? 1 / (1 - go * 7) : 1 + go * 1.7; return { opacity: go < 0 ? clamp(1 + go) ** 0.7 : clamp(1 - go * 1.5), transform: `scale(${k.toFixed(3)})`, blur: go > 0 ? go * 5 : 0 } }
}
