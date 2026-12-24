import * as THREE from 'three'
import { iceRadius } from '../engine/forms'
import { rng } from '../engine/grains'
import type { V3 } from '../engine/types'
import { NOISE, SKY_VERT, WORLD_VERT } from './glsl'
import { dust, lights } from './props'
import { Swarm, bell, clamp, col, lerp, smooth, u } from './Swarm'
import { World, type Frame, type Key, type Phase } from './World'

const ICE = '#bfe6e0', PHOS = '#7fe0c2', WARM = '#ffd9a0', ALARM = '#ff9e7a'
const S = 6, BED = -95, HOLE: V3 = [134, 0, -60]
/** The colour of water in a direction, at a depth. Everything under the surface fades into this. */
const WATER = /* glsl */`
uniform float uTime, uRed, uLampOn; uniform vec3 uEye;
vec3 water(vec3 d, float depth) {
  float lit = exp(-depth * 0.042);
  vec3 up = mix(vec3(0.020, 0.105, 0.130), vec3(0.20, 0.56, 0.56), lit), down = mix(vec3(0.004, 0.026, 0.038), vec3(0.012, 0.13, 0.15), lit);
  vec3 c = mix(down, up, smoothstep(-0.9, 1.0, d.y)); c *= 1.0 - 0.72 * uLampOn;
  return mix(c, mix(vec3(0.05, 0.012, 0.02), vec3(0.24, 0.05, 0.07), smoothstep(-0.8, 0.9, d.y)), uRed);
}`

/** PART TWO. One dive, from the air to the floor of the sea and through it. Depth is how far you are from what you can see of yourself. */
export default class Sea extends World {
  bloom = { strength: 0.42, radius: 0.7, threshold: 0.62 }
  post = { grain: 0.03, vig: 0.65, bend: 0 }
  wash = { amount: 0, color: '#c9d3d1' }
  params = { lampX: 0, lampY: -0.9, lit: 0, press: 0 }
  rate = { lampX: 6, lampY: 6 }
  keys: Key[] = [
    { u: 0, pos: [-3, 2.2, 40], look: [0, 7.4, 0], fov: 46 },
    { u: 0.5, pos: [-1, 1.0, 35], look: [0, 1.6, 0], fov: 48 },
    { u: 0.76, pos: [0, 0.06, 33], look: [0, 0.2, 0], fov: 52 },
    { u: 1.0, pos: [0, -3.2, 33], look: [0, -3.5, 0], fov: 56 },
    { u: 1.4, pos: [1, -5.5, 33.5], look: [0, -9, 0], fov: 58 },
    { u: 1.8, pos: [1, -9, 34], look: [0, -11, 0], fov: 58 },
    { u: 2.0, pos: [0, -10.5, 32], look: [0, -11, 0], fov: 54 },
    { u: 2.55, pos: [0, -13, 33], look: [0, -13, 0], fov: 54 },
    { u: 2.8, pos: [12, -26, 17], look: [0, -32, -4], fov: 60, roll: 0.05 },
    { u: 3.0, pos: [0.5, -46.4, 15], look: [0, -46.4, -6], fov: 54 },
    { u: 3.45, pos: [0, -46.2, 13.5], look: [0, -46.8, -6], fov: 52 },
    { u: 3.75, pos: [-3, -54, 11], look: [-5, -72, -26], fov: 58, roll: -0.05 },
    { u: 4.0, pos: [-7, -73.5, -1], look: [-6, -77, -40], fov: 58 },
    { u: 4.45, pos: [-6, -75.5, 0], look: [-6, -79.5, -40], fov: 52 },
    { u: 4.75, pos: [-2, -82, -16], look: [20, -92, -58], fov: 56, roll: 0.05 },
    { u: 5.0, pos: [6, -90, -59], look: [30, -95, -60], fov: 62 },
    { u: 5.45, pos: [7, -86.5, -59.8], look: [31, -97, -60], fov: 58 },
    { u: 5.75, pos: [40, -88, -60], look: [80, -85, -60], fov: 58 },
    { u: 6.0, pos: [68, -84, -59.6], look: [111, -84, -60], fov: 60 },
    { u: 6.45, pos: [71, -84, -59.7], look: [111, -84, -60], fov: 56 },
    { u: 6.75, pos: [92, -83, -60], look: [122, -87, -60], fov: 58 },
    { u: 7.0, pos: [103, -87, -60], look: [134, -92, -64], fov: 58 },
    { u: 7.9, pos: [111, -85, -58], look: [135, -93, -65], fov: 58 },
    { u: 8.0, pos: [113, -85, -57], look: [135, -92, -65], fov: 58 },
    { u: 8.75, pos: [120, -84, -52], look: [134, -97, -65], fov: 58 },
    { u: 9.1, pos: [133, -90, -48], look: [134, -112, -64], fov: 58 },
    { u: 9.5, pos: [134, -128, -46], look: [134, -140, -66], fov: 56 },
    { u: 10, pos: [134, -176, -47], look: [134, -184, -66], fov: 54 },
  ]
  private U = { uTime: u(0), uRed: u(0), uLampOn: u(0), uEye: u(new THREE.Vector3()), uLamp: u(new THREE.Vector3()), uIce: u(1) }
  private snow = dust(1100, 34, '#cfe9e4', { size: 0.055, gain: 0.55, wander: 0.7, drift: [0.12, -0.16, 0] })
  private lamps = lights(Array.from({ length: 10 }, (_, i) => [lerp(118, 146, (i * 0.37) % 1), -88 + ((i * 0.61) % 1) * 13, -66 - ((i * 0.83) % 1) * 12] as V3), PHOS, 1.7)
  private orb = lights([[0, 0, 0]], WARM, 5)
  private ice: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  constructor(high: boolean) {
    super()
    const U = this.U, G = this.scene
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U, vertexShader: SKY_VERT, fragmentShader: /* glsl */`precision highp float; varying vec3 vD; ${NOISE}${WATER}
      vec3 air(vec3 d) { float h = max(d.y, 0.0); vec3 c = mix(vec3(0.72, 0.77, 0.76), vec3(0.36, 0.49, 0.53), pow(smoothstep(0.0, 0.75, h), 0.7)); float cl = fbm(d.xz / (0.16 + h) * 0.9 + uTime * 0.01); c = mix(c, vec3(0.82, 0.83, 0.80), smoothstep(0.38, 0.8, cl) * 0.6 * smoothstep(0.0, 0.14, h));
        float s = max(0.0, dot(d, normalize(vec3(-0.55, 0.20, -0.8)))); return c + vec3(1.0, 0.84, 0.62) * (pow(s, 260.0) * 0.8 + pow(s, 9.0) * 0.14); }
      vec2 swell(vec2 p, float far) { float t = uTime; vec2 n = vec2(0.0);
        n += vec2(cos(p.x * 0.22 + t * 0.7), cos(p.y * 0.3 - t * 0.6)) * 0.05; n += vec2(vn(p * vec2(0.8, 1.5) + t * 0.5) - 0.5, vn(p * vec2(0.9, 1.7) + 40.0 - t * 0.45) - 0.5) * 0.3 * far; n += vec2(vn(p * 3.1 - t) - 0.5, vn(p * 3.3 + 17.0 + t * 0.9) - 0.5) * 0.16 * far * far; return n; }
      float wave(vec2 p) { return 0.07 * sin(p.x * 1.3 + uTime * 0.9) + 0.05 * sin(p.y * 2.1 - uTime * 1.1 + p.x) + 0.04 * (vn(p * 3.0 + uTime) - 0.5); }
      void main() { vec3 d = normalize(vD), near = uEye + d * 0.55; float under = smoothstep(0.02, -0.02, near.y - wave(near.xz)); if (uEye.y < -1.0) under = 1.0; if (uEye.y > 1.2) under = 0.0;
        vec3 top = air(d), low = water(d, max(0.0, -uEye.y));
        if (under < 1.0 && d.y < 0.0) { float t = max(0.05, uEye.y + 0.12) / max(0.0006, -d.y), far = 1.0 / (1.0 + t * 0.03); vec2 w = swell(uEye.xz + d.xz * t, far); vec3 n = normalize(vec3(w.x, 1.0, w.y * 1.4)), r = reflect(d, n); r.y = abs(r.y); float f = 0.03 + 0.97 * pow(1.0 - clamp(dot(-d, n), 0.0, 1.0), 5.0);
          top = mix(mix(vec3(0.035, 0.20, 0.215), vec3(0.09, 0.33, 0.33), n.x * 0.5 + 0.5), air(r), clamp(f, 0.0, 1.0)); top = mix(top, air(vec3(d.x, 0.0, d.z)), smoothstep(60.0, 700.0, t)); }
        if (under > 0.0) { float dep = max(0.0, -uEye.y);
          if (d.y > 0.0) { float t = (dep + 0.1) / max(0.02, d.y); vec2 w = swell(uEye.xz + d.xz * t, 1.0); vec3 n = normalize(vec3(w.x, 1.0, w.y)); float c = dot(d, n), win = smoothstep(0.62, 0.72, c); vec3 seen = mix(low * 1.15 + 0.03 * smoothstep(0.5, 0.62, c), vec3(0.62, 0.86, 0.84) * (0.75 + 0.9 * abs(w.x + w.y)), win); low = mix(low, seen, exp(-t * 0.055)); }
          float a = atan(d.x, d.z) , ray = vn(vec2(a * 9.0, uTime * 0.10)) * vn(vec2(a * 23.0 + 4.0, uTime * 0.14)); low += vec3(0.35, 0.70, 0.66) * ray * smoothstep(-0.35, 0.8, d.y) * exp(-dep * 0.07) * 0.55 * (1.0 - uLampOn); }
        float rim = under * (1.0 - under) * 4.0; gl_FragColor = vec4(mix(top, low, under) + rim * vec3(0.18, 0.26, 0.25), 1.0); }` }))
    sky.frustumCulled = false; sky.renderOrder = 0
    const ig = new THREE.CylinderGeometry(1, 1, 1, high ? 46 : 28, high ? 54 : 30, true), p = ig.getAttribute('position') as THREE.BufferAttribute, jr = rng(5), rows = high ? 54 : 30
    for (let i = 0; i < p.count; i++) { const v = 0.5 - p.getY(i), y = 1.3 - v * 5.9, a = Math.atan2(p.getZ(i), p.getX(i)) + (Math.round(v * rows) % 2) * 0.07, R = iceRadius(Math.max(-4.6, Math.min(1.3, y)), a) * (0.985 + 0.03 * Math.sin(a * 9 + y * 5)); p.setXYZ(i, Math.cos(a) * R, y + (jr() - 0.5) * 0, Math.sin(a) * R) }
    this.ice = new THREE.Mesh(ig, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, premultipliedAlpha: true, uniforms: U, vertexShader: WORLD_VERT, fragmentShader: /* glsl */`precision highp float; varying vec3 vW; uniform float uIce; uniform vec3 uLamp; ${NOISE}${WATER}
      void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(uEye - vW); if (dot(n, v) < 0.0) n = -n; float d = distance(uEye, vW), rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.5), l = clamp(dot(n, normalize(vec3(-0.6, 0.75, 0.4))) * 0.6 + 0.45, 0.0, 1.0), crack = vn(vW.xy * vec2(1.2, 0.7) + vW.z), dep = max(0.0, -vW.y);
        vec3 c; float a;
        if (vW.y > 0.0) { c = mix(vec3(0.50, 0.68, 0.70), vec3(0.97, 0.99, 0.98), l) - smoothstep(0.72, 0.8, crack) * 0.10 + rim * 0.05; a = 0.985; c = mix(c, vec3(0.28, 0.60, 0.61), smoothstep(1.1, 0.0, vW.y) * 0.45); if (uEye.y < 0.0) c = mix(c, vec3(0.30, 0.62, 0.63), 0.45) * (1.0 - 0.93 * uLampOn); }
        else { c = mix(vec3(0.03, 0.21, 0.24), vec3(0.42, 0.76, 0.76), l * exp(-dep * 0.055)) + rim * vec3(0.30, 0.52, 0.50) * exp(-dep * 0.04); c = mix(water(normalize(vW - uEye), max(0.0, -uEye.y)), c, exp(-d * 0.017)); a = uEye.y > 0.05 ? 0.42 * exp(-dep * 0.16) : 0.5 + rim * 0.3; c *= 1.0 - 0.85 * uLampOn; a = mix(a, 0.16, uLampOn);
          float g = exp(-pow(distance(vW, uLamp) / 7.0, 2.0)); c += vec3(1.0, 0.78, 0.45) * g * 0.35 * uLampOn; }
        gl_FragColor = vec4(c * a * uIce, a * uIce); }` }))
    this.ice.scale.setScalar(S); this.ice.renderOrder = 1; this.ice.frustumCulled = false
    const q = high ? 200 : 120, bg = new THREE.PlaneGeometry(300, 200, q, q).rotateX(-Math.PI / 2)
    const bed = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: U, vertexShader: /* glsl */`varying vec3 vW; ${NOISE} void main() { vec3 p = position + vec3(50.0, 0.0, -60.0); float h = distance(p.xz, vec2(134.0, -60.0)), aside = smoothstep(13.0, 60.0, abs(p.z + 60.0)); p.y = ${BED.toFixed(1)} + (fbm(p.xz * 0.06) - 0.45) * mix(1.5, 26.0, aside) - 150.0 * smoothstep(27.0, 17.0, h + 5.0 * vn(p.xz * 0.2)); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: /* glsl */`precision highp float; varying vec3 vW; ${NOISE}${WATER} void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n; vec3 to = vW - uEye; float d = length(to), rip = sin(vW.x * 2.2 + fbm(vW.xz * 0.35) * 9.0) * 0.5 + 0.5; vec3 c = vec3(0.075, 0.20, 0.20) * (0.35 + 0.5 * n.y + 0.22 * rip) * (0.6 + 0.6 * fbm(vW.xz * 0.8)) * smoothstep(-128.0, -96.0, vW.y); c *= 0.9 + 3.4 * exp(-d * 0.045); gl_FragColor = vec4(mix(water(to / d, -uEye.y), c, exp(-d * 0.022)), 1.0); }` }))
    bed.frustumCulled = false; bed.renderOrder = 1
    G.add(sky, bed, this.ice, this.snow, this.lamps, this.orb)
    this.add('berg', new Swarm('iceberg', { tint: [ICE, ICE, PHOS, WARM, ICE], gain: [0.7, 0.4, 0.42, 0.75, 0], pulse: [0, 0, 0.8, 0, 0], pace: 0.12, pulseWidth: 60 }, S, 0.5, 0.45), [0, 0, 0])
    this.add('body', new Swarm('vital', { tint: [ICE, WARM, ALARM, PHOS, ICE], gain: [0.6, 0.9, 0.9, 0.55, 0], pulse: [0, 0, 0, 0.9, 0], pace: 0.9, pulseWidth: 50 }, 3, 0.7, 0.55), [0, -47.6, -6])
    this.add('gate', new Swarm('gate', { tint: [ICE, WARM, ALARM, PHOS, ALARM], gain: [1.2, 1.2, 0.2, 1.1, 0.2], pose: 0, pulse: [0, 0, 0, 0.3, 0], pace: 0.4, pulseWidth: 30 }, 5, 0.68, 0.55), [-6, -78.4, -40])
    this.add('grooves', new Swarm('grooves', { tint: [ICE, ICE, ICE, ALARM, PHOS], gain: [0.55, 0.8, 0.8, 0.9, 0.2], pose: [0, 0.8, 0, 0.8, 0], pulse: [0, 0, 0, 0.8, 0], pace: 0.25, pulseWidth: 30 }, S, 0.55, 0.55), [28, BED + 1.7, -60])
    this.add('currents', new Swarm('currents', { tint: [PHOS, WARM], gain: [0.7, 0.15], pulse: [0.5, 0], pace: 0.25, pulseWidth: 25 }, 6.4, 0.5, 0.55), [92, -84, -60])
    this.add('signal', new Swarm('signal', { tint: [PHOS, ICE, ICE], gain: [0.8, 0.6, 0.3], pulse: [0.9, 0.7, 0], pace: 0.35, pulseWidth: 70 }, 11, 0.42, 0.7), [134, -140, -66])
  }
  update(f: Frame) {
    const x = f.u, U = this.U, W = this.swarms, at = this.at, sway = f.still ? 0 : 1
    U.uTime.value = f.t; U.uEye.value.copy(at); U.uRed.value = smooth(9.45, 9.85, x); U.uIce.value = 1 - smooth(3.1, 3.6, x); this.ice.visible = x < 3.6
    const on = bell(2.42, 0.62, x) > 0 ? smooth(1.85, 2.12, x) * (1 - smooth(2.62, 2.85, x)) : 0; U.uLampOn.value = on
    const L = U.uLamp.value; L.set(f.p.lampX * S, (f.p.lampY * 1) * S, 9); this.orb.position.copy(L); this.orb.visible = on > 0.01; this.orb.material.uniforms.uLit.value = 1; this.orb.material.uniforms.uShow.value = on; this.orb.material.uniforms.uTime.value = f.t
    const flat = new THREE.Vector3(L.x, L.y, 1)
    W.berg.gather = 1 - smooth(2.95, 3.2, x); W.berg.lamp(flat, 6.4, on); W.berg.show({ gain: [0.7, lerp(0.32, 0.8, on), lerp(at.y > 0 ? 0.12 : 0.45, 1.1, on), lerp(at.y > 0 ? 0.2 : 0.75, 1.1, on), 0], pulse: [0, 0, on > 0.5 ? 0 : 0.8, 0, 0] })
    const wu = W.berg.points?.material.uniforms; if (wu) wu.uWater.value = 1
    if (on > 0.5 && Math.floor(f.t * 5) !== Math.floor((f.t - f.dt) * 5) || f.still) this.out.share = W.berg.share(flat, 6.4)
    W.body.gather = smooth(2.55, 3.0, x) * (1 - smooth(3.72, 3.98, x)); W.body.object.position.y = -47.6 + Math.sin(f.t * 0.5) * 0.18 * sway; W.body.object.rotation.set(Math.sin(f.t * 0.31) * 0.035 * sway, Math.sin(f.t * 0.17) * 0.3 * sway, Math.sin(f.t * 0.23) * 0.03 * sway)
    W.gate.gather = smooth(3.5, 4.0, x) * (1 - smooth(4.8, 5.05, x)); W.grooves.gather = smooth(4.55, 5.0, x) * (1 - smooth(5.8, 6.1, x)); W.currents.gather = smooth(5.5, 6.0, x) * (1 - smooth(6.85, 7.2, x))
    W.signal.gather = smooth(6.5, 7.15, x); W.signal.show({ tint: x > 9.6 ? ['#f0d08a', '#fbe9e2', '#c98f8a'] : [PHOS, ICE, ICE] })
    const su = this.snow.material.uniforms; su.uTime.value = f.t; su.uGain.value = smooth(0.75, 1.1, x) * 0.6 * (1 - on * 0.4); (su.uCol.value as THREE.Vector3).copy(col(x > 9.55 ? '#e79a8c' : '#cfe9e4'))
    const lu = this.lamps.material.uniforms; lu.uTime.value = f.t; lu.uLit.value = f.p.lit; lu.uShow.value = smooth(6.5, 7, x) * (1 - smooth(9, 9.4, x))
    this.wash = x > 9 ? { amount: smooth(9.85, 10, x) * 0.35, color: '#1a080c' } : { amount: 0, color: '#c9d3d1' }
    this.post.bend = smooth(0.74, 1.0, x); this.post.vig = lerp(0.25, 0.8, smooth(0.8, 2, x)); this.bloom.strength = lerp(0.06, 0.42, smooth(0.8, 2.2, x)); this.bloom.threshold = lerp(0.95, 0.6, smooth(0.8, 2, x))
  }
  /** Words hang in the water. They come up from below as you sink, and drift off above you. */
  words({ go, i, t, x }: Phase) {
    const a = Math.abs(go), s = i * 2.1
    return { opacity: clamp(1 - a * 1.1), transform: `translate3d(${(Math.sin(t * 0.33 + s) * 7 - x * 8).toFixed(1)}px,${(-go * 190 + Math.sin(t * 0.47 + s) * 6).toFixed(1)}px,0) rotate(${(Math.sin(t * 0.27 + s) * 0.35 + go * (i % 2 ? 3 : -3)).toFixed(3)}deg)`, blur: a * 7 }
  }
}
