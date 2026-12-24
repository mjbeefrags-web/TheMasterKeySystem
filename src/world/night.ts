import * as THREE from 'three'
import type { V3 } from '../engine/types'
import { NOISE, SKY_VERT } from './glsl'
import { LAKE, LAND_GLSL, land } from './land'
import { dust, lights } from './props'
import { Swarm, bell, clamp, col, lerp, smooth, u } from './Swarm'
import { wood } from './wood'
import { World, type Frame, type Key, type Phase } from './World'

const DUSK = '#a99bd0', LAMP = '#f6c877', PALE = '#d9d0ee'
const DOOR: V3 = [-24, 2.2, -146]
/** One sky, used for the sky itself and again for what the lake reflects. */
const SKY = /* glsl */`
uniform float uTime, uMood, uDawn, uVeil; uniform vec3 uDoorDir;
vec3 sky(vec3 d) {
  float h = clamp(d.y, 0.0, 1.0);
  vec3 low = mix(vec3(0.235, 0.165, 0.37), vec3(0.36, 0.10, 0.13), uMood), high = mix(vec3(0.035, 0.026, 0.085), vec3(0.03, 0.012, 0.022), uMood);
  vec3 c = mix(low, high, pow(smoothstep(0.0, 0.55, h), 0.55)) * mix(0.35, 1.0, uVeil);
  vec2 q = d.xz / (0.25 + h);
  float cl = fbm(q * 1.3 + uTime * 0.012), band = exp(-pow(dot(d, normalize(vec3(0.5, 0.35, 0.75))), 2.0) * 9.0);
  c += vec3(0.16, 0.13, 0.27) * band * cl * 0.55 * uVeil * (1.0 - uMood * 0.7);
  c = mix(c, vec3(0.10, 0.035, 0.05), uMood * smoothstep(0.42, 0.75, cl) * smoothstep(0.02, 0.2, h));
  vec3 g = d * 150.0, id = floor(g); float r = hash3(id);
  if (r > 0.985) { vec3 o = fract(g) - 0.5 - (vec3(hash3(id + 3.1), hash3(id + 7.7), hash3(id + 1.3)) - 0.5) * 0.5; float m = (r - 0.985) * 66.0; c += vec3(0.95, 0.9, 1.0) * smoothstep(0.32, 0.0, length(o)) * m * m * (0.65 + 0.35 * sin(uTime * (1.0 + m * 2.0) + r * 900.0)) * smoothstep(0.02, 0.3, h) * (1.0 - uMood * 0.85) * (1.0 - uDawn * 0.8); }
  float near = max(0.0, dot(normalize(vec3(d.x, 0.0, d.z)), uDoorDir));
  c += vec3(0.95, 0.62, 0.30) * (0.10 + 0.6 * uDawn) * pow(near, mix(40.0, 3.0, uDawn)) * exp(-h * mix(16.0, 4.5, uDawn));
  return c;
}`

/** PART ONE. A country at night, on foot. Your own light goes with you, and the land answers what you think. */
export default class Night extends World {
  bloom = { strength: 0.4, radius: 0.7, threshold: 0.5 }
  post = { grain: 0.026, vig: 0.9, bend: 0 }
  wash = { amount: 0, color: '#0b0713' }
  params = { mood: 0.45, back: 0, discord: 1, lit: 0 }
  keys: Key[] = [
    { u: 0, pos: [0, 1.7, 26], look: [0, 3.4, -10], fov: 50 },
    { u: 1, pos: [0, 1.7, 17], look: [0, 8.5, -20], fov: 56 },
    { u: 1.8, pos: [0.4, 1.7, 8], look: [0, 4.5, -24], fov: 54 },
    { u: 2.35, pos: [-0.5, 1.7, -3], look: [0.6, 3.6, -30], fov: 58 },
    { u: 2.75, pos: [0.6, 1.7, -16], look: [0, 2.6, -50], fov: 56 },
    { u: 3.0, pos: [0, 1.6, -44.5], look: [0, 1.6, -78], fov: 50 },
    { u: 3.4, pos: [0.4, 1.0, -48.5], look: [0, 0.4, -78], fov: 42 },
    { u: 3.75, pos: [4, 1.2, -49], look: [5, 1.2, -78], fov: 48 },
    { u: 4.0, pos: [21, 1.7, -46], look: [35, 3.4, -66], fov: 52 },
    { u: 4.4, pos: [26, 1.7, -50], look: [38, 4.0, -68], fov: 50 },
    { u: 4.75, pos: [36, 1.9, -58], look: [52, 3.6, -90], fov: 52 },
    { u: 5.0, pos: [60, 2.2, -97], look: [60, 4.4, -116], fov: 52 },
    { u: 5.4, pos: [60, 3.0, -99], look: [60, 4.4, -116], fov: 52 },
    { u: 5.75, pos: [50, 22, -96], look: [40, 6, -122], fov: 56 },
    { u: 5.9, pos: [10, 20, -104], look: [-4, 0, -84], fov: 58 },
    { u: 6.0, pos: [-21, 1.6, -57], look: [0, 0.8, -78], fov: 50 },
    { u: 6.4, pos: [-20.5, 1.1, -61], look: [0, 0.2, -78], fov: 44 },
    { u: 6.75, pos: [-27, 1.7, -70], look: [-22, 2.4, -110], fov: 52 },
    { u: 7.0, pos: [-34, 1.7, -76], look: [-26, 15, -140], fov: 58 },
    { u: 7.9, pos: [-29, 1.7, -112], look: [-25, 11, -150], fov: 56 },
    { u: 8.0, pos: [-27.5, 1.7, -117], look: [-24, 3.2, -146], fov: 52 },
    { u: 8.75, pos: [-25.5, 1.8, -127], look: [-24, 2.6, -146], fov: 50 },
    { u: 9.4, pos: [-24.1, 2.0, -135], look: [-24, 2.2, -146], fov: 50 },
    { u: 10, pos: [-24, 2.1, -146.6], look: [-24, 2.2, -160], fov: 62 },
  ]
  private U = { uTime: u(0), uMood: u(0.45), uDawn: u(0), uVeil: u(0), uDoorDir: u(new THREE.Vector3(0, 0, -1)), uEye: u(new THREE.Vector3()), uDiscord: u(1), uLamp: u(1), uGrow: u(0) }
  private air = dust(500, 26, LAMP, { size: 0.045, gain: 0.8, wander: 1.6 })
  private lamps = lights(Array.from({ length: 10 }, (_, i) => { const t = i / 9, x = lerp(-33.5, -25.6, t) + (i % 2 ? 1.9 : -2.1), z = lerp(-83, -138, t); return [x, land(x, z) + 1.25, z] as V3 }), LAMP, 1.5)
  private trees: THREE.Mesh
  private glow: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  constructor(high: boolean) {
    super()
    const S = this.scene, U = this.U
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U, vertexShader: SKY_VERT, fragmentShader: `precision highp float; varying vec3 vD; ${NOISE}${SKY} void main() { gl_FragColor = vec4(sky(normalize(vD)), 1.0); }` }))
    dome.frustumCulled = false; dome.renderOrder = 0
    const q = high ? 220 : 130, ground = new THREE.PlaneGeometry(360, 360, q, q); ground.rotateX(-Math.PI / 2)
    const floor = new THREE.Mesh(ground, new THREE.ShaderMaterial({ uniforms: U,
      vertexShader: /* glsl */`uniform float uMood; varying vec3 vW; ${NOISE}${LAND_GLSL}
        float ridge(vec2 p) { float a = 1.0 - abs(vn(p) * 2.0 - 1.0); return a * a * a; }
        void main() { vec3 p = position; p.xz += vec2(10.0, -70.0); float y = land(p.xz), aside = smoothstep(4.0, 16.0, abs(p.x)) * smoothstep(-52.0, -40.0, p.z);
          y += aside * uMood * uMood * (ridge(p.xz * 0.16) * 6.0 + ridge(p.xz * 0.37 + 9.0) * 2.0);
          float far = length(p.xz - vec2(8.0, -80.0)); y += smoothstep(95.0, 170.0, far) * (12.0 + 26.0 * fbm(p.xz * 0.02));
          p.y = y; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: /* glsl */`precision highp float; varying vec3 vW; uniform vec3 uEye; uniform float uLamp; ${NOISE}${SKY}
        void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n; vec3 to = vW - uEye; float d = length(to); vec3 dir = to / d;
          float grass = fbm(vW.xz * vec2(1.7, 1.7)) * 0.6 + vn(vW.xz * 9.0) * 0.4, crack = smoothstep(0.05, 0.0, abs(fbm(vW.xz * 0.55 + 4.0) - 0.47)) * uMood * uMood;
          vec3 c = mix(vec3(0.075, 0.055, 0.135), vec3(0.085, 0.035, 0.05), uMood) * (0.45 + grass) * (0.55 + 0.6 * n.y);
          c += vec3(0.96, 0.70, 0.40) * uLamp * grass * (0.36 * exp(-d * 0.24)) * n.y;
          c = mix(c, vec3(0.55, 0.12, 0.06), crack * 0.55 * exp(-d * 0.03)) ;
          float shore = smoothstep(-0.2, -0.75, vW.y); c = mix(c, c * 0.35, shore);
          vec3 air = sky(normalize(vec3(dir.x, 0.015, dir.z)));
          gl_FragColor = vec4(mix(air, c, exp(-d * 0.014)), 1.0); }` }))
    floor.frustumCulled = false; floor.renderOrder = 1
    const P: number[] = [], A: number[] = [], N: number[] = [], I: number[] = [], sides = high ? 7 : 5, v = new THREE.Vector3(), x = new THREE.Vector3(), z = new THREE.Vector3()
    for (const l of wood().limbs) {
      v.set(l.b[0] - l.a[0], l.b[1] - l.a[1], l.b[2] - l.a[2]).normalize(); x.set(Math.abs(v.y) > 0.9 ? 1 : 0, Math.abs(v.y) > 0.9 ? 0 : 1, 0).cross(v).normalize(); z.crossVectors(v, x); const at = P.length / 3
      for (const [p, q, r] of [[l.a, l.A, l.ra], [l.b, l.B, l.rb]] as [V3, V3, number][]) for (let k = 0; k < sides; k++) { const a = k / sides * 6.2832, n = [x.x * Math.cos(a) + z.x * Math.sin(a), x.y * Math.cos(a) + z.y * Math.sin(a), x.z * Math.cos(a) + z.z * Math.sin(a)]; for (let i = 0; i < 3; i++) { P.push(p[i] + n[i] * r); A.push(q[i] + n[i] * r); N.push(n[i]) } }
      for (let k = 0; k < sides; k++) { const m = (k + 1) % sides; I.push(at + k, at + sides + k, at + m, at + m, at + sides + k, at + sides + m) }
    }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tg.setAttribute('aAlt', new THREE.Float32BufferAttribute(A, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); tg.setIndex(I)
    this.trees = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
      vertexShader: /* glsl */`attribute vec3 aAlt; uniform float uMood, uTime, uGrow; varying vec3 vW, vN; void main() { float m = smoothstep(0.15, 0.95, uMood); vec3 p = mix(position, aAlt, m); p.x += sin(uTime * 0.5 + p.z) * 0.02 * max(0.0, p.y - 2.0) * (1.0 + 2.0 * m); p.y -= (1.0 - uGrow) * (9.0 + 4.0 * sin(p.z)); vW = p; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: /* glsl */`precision highp float; varying vec3 vW, vN; uniform vec3 uEye; uniform float uLamp; ${NOISE}${SKY} void main() { vec3 to = vW - uEye; float d = length(to); vec3 n = normalize(vN), v = -to / d; float f = clamp(dot(n, v), 0.0, 1.0), bark = 0.45 + 0.75 * vn(vec2(atan(n.x, n.z) * 5.0, vW.y * 1.4)) * vn(vec2(vW.x * 9.0 + vW.z * 7.0, vW.y * 5.0) + 3.0) * 1.8;
        vec3 c = vec3(0.045, 0.034, 0.085) * (0.5 + 0.5 * n.y) + vec3(1.0, 0.70, 0.40) * f * bark * uLamp * 0.72 * exp(-d * 0.15) + mix(vec3(0.30, 0.23, 0.50), vec3(0.5, 0.14, 0.13), uMood) * pow(1.0 - f, 3.0) * 0.38; gl_FragColor = vec4(mix(sky(normalize(vec3(to.x, 0.02 * d, to.z))), c, exp(-d * 0.017)), 1.0); }` }))
    this.trees.frustumCulled = false; this.trees.renderOrder = 1
    const lake = new THREE.Mesh(new THREE.CircleGeometry(LAKE.r + 9.5, 80).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: /* glsl */`precision highp float; varying vec3 vW; uniform vec3 uEye; uniform float uDiscord; ${NOISE}${SKY}
        void main() { vec3 to = vW - uEye; float d = length(to); vec3 dir = to / d; vec2 p = vW.xz; float k = (0.012 + 0.075 * uDiscord) / (1.0 + d * 0.025), t = uTime * (0.25 + 0.5 * uDiscord);
          vec2 w = vec2(vn(p * vec2(0.9, 2.2) + t) - 0.5 + (vn(p * vec2(3.1, 6.0) - t * 1.4) - 0.5) * 0.6, vn(p * vec2(0.8, 2.6) + 31.0 - t) - 0.5 + (vn(p * 5.0 + 9.0 + t) - 0.5) * 0.6);
          vec3 r = reflect(dir, normalize(vec3(w.x * k * 4.0, 1.0, w.y * k * 9.0))); r.y = abs(r.y); float f = 0.16 + 0.84 * pow(1.0 - clamp(-dir.y, 0.0, 1.0), 4.0);
          gl_FragColor = vec4(mix(vec3(0.045, 0.035, 0.10), sky(r), f * 0.92), 1.0); }` }))
    lake.position.set(LAKE.x, LAKE.level, LAKE.z); lake.renderOrder = 2
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1.8 * 1.22, 3.6 * 1.22), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uOpen: u(0), uTime: U.uTime }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */`varying vec2 vUv; uniform float uOpen, uTime; void main() { vec2 e = min(vUv, 1.0 - vUv); float open = smoothstep(1.0 - uOpen * 1.15, 1.02 - uOpen * 1.0, vUv.x); gl_FragColor = vec4(vec3(1.0, 0.80, 0.48) * open * (0.75 + 0.25 * smoothstep(0.0, 0.25, min(e.x, e.y))), 1.0); }` }))
    this.glow.position.set(DOOR[0], DOOR[1], DOOR[2] - 0.25); this.glow.renderOrder = 3
    S.add(dome, floor, this.trees, lake, this.glow, this.air, this.lamps)
    const s = 5
    this.add('sign', new Swarm('head', { tint: [PALE, LAMP, LAMP, DUSK], gain: [0.75, 1, 0.3, 0.5] }, 7.5, 0.55), [0, 17.5, -42])
    this.add('grove', new Swarm('grove', { tint: ['#b3a4dc', '#8a79b8'], gain: [0.8, 0.6] }, 1, 1.5, 0.5, 5), [0, 0, 0])
    this.add('mirror', new Swarm('island', { tint: [LAMP, DUSK, DUSK, PALE], gain: [0.7, 0.75, 0.35, 0.42], pose: [1, 1, 0, 0] }, s, 0.62), [LAKE.x, LAKE.level, LAKE.z])
    this.add('minds', new Swarm('minds', { tint: [PALE, LAMP, LAMP, LAMP, DUSK], gain: [0.7, 0.9, 0.12, 0.8, 0], pulse: [0, 0, 0, 0.9, 0.9], pace: [0, 0, 0, 0.35, 0.22] }, 1.75, 0.8), [38, 3.6, -68])
    this.add('many', new Swarm('many', { tint: [PALE, LAMP, LAMP, DUSK], gain: [0.85, 0.9, 0, 0], pulse: [0, 0, 0.8, 0], pace: 0.16, pulseWidth: 60 }, 5, 1.05), [60, 4.4, -117])
    this.add('thought', new Swarm('head', { tint: [PALE, LAMP, LAMP, DUSK], gain: [0.55, 0.7, 0.6, 0.3], pose: [0, 0, 1, 0], pulse: [0, 0, 0.7, 0], pace: 0.12, pulseWidth: 40 }, 13, 0.42), [-24, 47, -215])
    this.add('door', new Swarm('door', { tint: [DUSK, DUSK, LAMP, LAMP, LAMP], gain: [1, 0.95, 0, 0, 1] }, 1.22, 0.8, 0.8, 1), DOOR)
  }
  eye(k: { pos: V3; look: V3 }, f: Frame) {
    const b = f.p.back * bell(5.4, 0.42, f.u); k.pos[1] += b * 17; k.pos[2] += b * 26; k.look[1] += b * 1.5; k.look[2] -= b * 14
    const g = land(k.pos[0], k.pos[2]); if (k.pos[1] < 4) k.pos[1] += Math.max(-0.4, g)
    if (!f.still && f.u > 1.2 && f.u < 9.6) { k.pos[1] += Math.sin(f.t * 0.9) * 0.012 }
  }
  update(f: Frame) {
    const x = f.u, S = this.swarms, U = this.U, e = 0.02 * f.t
    U.uTime.value = f.t; U.uEye.value.copy(this.at); U.uVeil.value = smooth(0.1, 1.6, x); U.uDawn.value = smooth(7.4, 9.6, x) * 0.75; U.uDiscord.value = f.p.discord; U.uLamp.value = smooth(0.4, 1.8, x) * (1 - smooth(9, 9.8, x) * 0.5)
    U.uMood.value = Math.pow(f.p.mood, 1.5) * bell(2.4, 1.1, x); U.uDoorDir.value.set(DOOR[0] - this.at.x, 0, DOOR[2] - this.at.z).normalize()
    S.sign.gather = smooth(0.25, 1.05, x) * (1 - smooth(1.6, 2.0, x)); S.sign.object.rotation.y = Math.sin(e * 1.4) * 0.22
    S.grove.gather = smooth(1.0, 1.95, x); S.grove.light = 1 - smooth(3.0, 3.6, x) * 0.6; S.grove.lamp(this.at, 22, 0.35); { const m = f.p.mood; S.grove.show({ gain: [lerp(1.5, 0.75, m * 1.6), 0.6], tint: [m < 0.25 ? '#e3cfa8' : m > 0.7 ? '#b98a94' : '#b3a4dc', '#8a79b8'] }) }; U.uGrow.value = smooth(0.9, 1.75, x); this.trees.visible = x > 0.9 && (x < 4 || x > 5.4)
    S.mirror.gather = smooth(2.55, 3.05, x); S.mirror.light = (1 - bell(4.95, 0.5, x)) * (1 - smooth(7.2, 7.8, x)); S.mirror.object.rotation.y = x > 5 ? -0.85 : Math.sin(e * 2) * 0.12
    S.minds.gather = smooth(3.6, 4.02, x) * (1 - smooth(4.8, 5.05, x)); S.minds.object.rotation.y = -0.5 + Math.sin(e * 3) * 0.2
    S.many.gather = smooth(4.6, 5.0, x) * (1 - smooth(5.92, 6.15, x))
    S.thought.gather = smooth(6.7, 7.2, x) * (1 - smooth(8.4, 9.2, x)); S.thought.object.rotation.y = Math.sin(e) * 0.2
    const open = smooth(8.95, 9.55, x); S.door.gather = smooth(6.8, 7.8, x); S.door.show({ pose: open, gain: [1, 0.95 * (1 - smooth(9.7, 9.95, x)), open, open * 0.9, 1 - open] }); this.glow.material.uniforms.uOpen.value = open; this.glow.visible = open > 0.01
    this.air.material.uniforms.uTime.value = f.t; this.air.material.uniforms.uGain.value = 0.8 * smooth(1.4, 2.2, x)
    this.lamps.material.uniforms.uTime.value = f.t; this.lamps.material.uniforms.uLit.value = f.p.lit; this.lamps.material.uniforms.uShow.value = smooth(6.4, 7, x)
    this.wash = x > 9 ? { amount: smooth(9.62, 9.96, x) * 0.97, color: '#f3d49a' } : { amount: 0, color: '#0b0713' }
    this.post.bend = f.p.mood * bell(2.4, 0.6, x) * 0.12
  }
  /** Out of the dark ahead, and past you underfoot. */
  words({ go }: Phase) {
    const a = Math.abs(go), s = go < 0 ? 1 - a * 0.08 : 1 + a * 0.22
    return { opacity: clamp(1 - a * 1.15), transform: `translate3d(0,${go < 0 ? -a * 34 : a * 110}px,0) scale(${s.toFixed(4)})`, blur: go > 0 ? a * 3 : 0 }
  }
}
