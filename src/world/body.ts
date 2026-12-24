import * as THREE from 'three'
import { NERVE_POINTS as N } from '../engine/points'
import { rng } from '../engine/grains'
import type { V3 } from '../engine/types'
import { NOISE, SKY_VERT, WORLD_VERT } from './glsl'
import { dust, lights } from './props'
import { Swarm, bell, clamp, lerp, smooth, u } from './Swarm'
import { World, type Frame, type Key, type Phase } from './World'

const GOLD = '#f0d08a', VERD = '#5fc4ae', VAGUS = '#fbe9e2', BODY = '#c98f8a', ORGAN = '#e08a7a'
const TINT = [BODY, GOLD, VERD, VAGUS, GOLD, ORGAN, GOLD, '#8d6a78']
const SUN: V3 = [0, -2, -138], MAP: V3 = [2, 0.6, -40], WAY: V3 = [-3, -5.5, -84], TOP: V3 = [0, 74, -262]
/** The passage: centre line, and how wide it is there. */
const LINE: [V3, number][] = [[[0, 2.4, 2], 3.4], [[0, 2.4, -6], 3.6], [[2.5, 1.6, -18], 5], [[2, 1.4, -38], 11], [[-1, 0, -56], 5.2], [[-3, -0.5, -80], 14], [[-1, -1.6, -104], 6], [[0, -2, -136], 25], [[2, -2, -166], 6.4], [[4, -2, -186], 9], [[1, -1, -206], 6], [[-1, 0, -226], 12], [[0, 1, -246], 7.5], [[0, 10, -259], 5.5], [[0, 34, -262], 4.6], [[0, 56, -262], 5], [[0, 74, -262], 13], [[0, 96, -262], 3]]
const LUB = (t: number) => { const p = (t / 1.15) % 1; return Math.exp(-((p - 0.1) ** 2) * 160) + 0.6 * Math.exp(-((p - 0.36) ** 2) * 160) }

/** PART THREE. Inside the body, carried along with everything else that travels there. */
export default class Body extends World {
  bloom = { strength: 0.5, radius: 0.75, threshold: 0.55 }
  post = { grain: 0.035, vig: 0.95, bend: 0 }
  wash = { amount: 0, color: '#14090d' }
  /** sun: how bright; anatomy: 1 shows the junction in its place; fire: a thought on its way; clench: the body believing something bad; tangle: how confused the nerves run */
  params = { sun: 0.7, cloud: 0, anatomy: 0, fire: 0, clench: 0, tangle: 0.55, lit: 0 }
  rate = { fire: 5, clench: 2.4, sun: 1.4, cloud: 1.1 }
  keys: Key[] = [
    { u: 0, pos: [-7, 2.5, 27], look: [0, 1.4, 0], fov: 46 },
    { u: 1, pos: [3, 3.6, 17], look: [0, 3.0, 0], fov: 50 },
    { u: 1.65, pos: [0.4, 2.6, 7], look: [0, 2.5, 0], fov: 54 },
    { u: 1.88, pos: [0, 2.45, -3], look: [1, 2.2, -16], fov: 72 },
    { u: 2.0, pos: [2.2, 1.6, -21], look: [2, 1.3, -40], fov: 60 },
    { u: 2.5, pos: [2, 1.5, -25], look: [2, 1.2, -40], fov: 54 },
    { u: 2.72, pos: [-1, 0.6, -46], look: [-2, -0.2, -66], fov: 70, roll: 0.1 },
    { u: 3.0, pos: [-2.6, -0.4, -64], look: [-3, -0.4, -84], fov: 58 },
    { u: 3.5, pos: [-2.8, -0.2, -67], look: [-3, -0.3, -84], fov: 52 },
    { u: 3.75, pos: [-0.6, -1.4, -98], look: [0, -2, -122], fov: 72, roll: -0.1 },
    { u: 4.0, pos: [0, -1.9, -109], look: [0, -2, -138], fov: 60 },
    { u: 4.5, pos: [-2.5, -1, -111], look: [0, -2, -138], fov: 56 },
    { u: 5.0, pos: [8, -4.5, -112], look: [0, -2, -138], fov: 60 },
    { u: 5.5, pos: [4, -3.2, -112], look: [0, -2, -138], fov: 56 },
    { u: 5.68, pos: [12, -4, -136], look: [3, -2, -166], fov: 66, roll: 0.12 },
    { u: 5.85, pos: [2.2, -2, -163], look: [4, -2, -186], fov: 70 },
    { u: 6.0, pos: [3, -2, -172], look: [3, -1.6, -205], fov: 62 },
    { u: 6.5, pos: [3.4, -2, -175], look: [2.4, -1.4, -206], fov: 56 },
    { u: 6.75, pos: [1.2, -1, -204], look: [-1, 0, -226], fov: 68, roll: -0.08 },
    { u: 7.0, pos: [-0.6, 0, -215], look: [-1, 0.2, -238], fov: 60 },
    { u: 7.9, pos: [-1, 0.4, -226], look: [0, 1.6, -248], fov: 58 },
    { u: 8.0, pos: [-0.9, 0.5, -229], look: [0, 2.6, -252], fov: 58 },
    { u: 8.75, pos: [-0.4, 1.0, -241], look: [0, 9, -258], fov: 62 },
    { u: 9.1, pos: [0, 9, -257], look: [0, 30, -262.5], fov: 74 },
    { u: 9.45, pos: [0, 40, -260.5], look: [0, 60, -262], fov: 74, roll: 0.2 },
    { u: 9.75, pos: [0, 73.6, -250.5], look: [0, 74.4, -262], fov: 56 },
    { u: 10, pos: [0, 74, -253], look: [0, 74, -262], fov: 50 },
  ]
  private U = { uTime: u(0), uEye: u(new THREE.Vector3()), uBeat: u(0), uShow: u(0), uSun: u(new THREE.Vector3(...SUN)), uSunGain: u(0), uCloud: u(0), uFire: u(0), uClench: u(0), uTangle: u(0.5), uGold: u(0), uClimb: u(0) }
  private motes = dust(500, 24, '#ffb9a0', { size: 0.05, gain: 0.5, wander: 0.8, drift: [0, 0, -0.6] })
  private lamps = lights(Array.from({ length: 10 }, (_, i) => { const a = i * 2.4; return [-0.6 + Math.cos(a) * 5.4, 0.8 + Math.sin(a) * 4.2, -228 - i * 1.9] as V3 }), GOLD, 1.5)
  private cells: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>
  private sun: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private corona: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private wall: THREE.Mesh
  constructor(high: boolean) {
    super()
    const U = this.U, G = this.scene
    const back = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U, vertexShader: SKY_VERT, fragmentShader: `precision highp float; varying vec3 vD; uniform float uTime, uClimb; ${NOISE} void main() { vec3 d = normalize(vD); float m = fbm3(d * 2.4 + uTime * 0.02); gl_FragColor = vec4((mix(vec3(0.075, 0.022, 0.034), vec3(0.24, 0.075, 0.095), smoothstep(0.3, 0.8, m) * smoothstep(-0.6, 0.6, d.y))) * (1.0 - uClimb), 1.0); }` }))
    back.frustumCulled = false; back.renderOrder = 0
    // the passage itself, swept along its centre line
    const c = new THREE.CatmullRomCurve3(LINE.map(l => new THREE.Vector3(...l[0]))), A = high ? 72 : 48, L = high ? 620 : 360, pos: number[] = [], uv: number[] = [], ix: number[] = [], fr = c.computeFrenetFrames(L)
    for (let i = 0; i <= L; i++) {
      const s = i / L, p = c.getPointAt(s), k = c.getUtoTmapping(s, 0) * (LINE.length - 1), j = Math.min(LINE.length - 2, Math.floor(k)), t = k - j, R = lerp(LINE[j][1], LINE[j + 1][1], t * t * (3 - 2 * t))
      for (let a = 0; a <= A; a++) { const th = a / A * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th), n = fr.normals[i], b = fr.binormals[i]; pos.push(p.x + (n.x * cs + b.x * sn) * R, p.y + (n.y * cs + b.y * sn) * R, p.z + (n.z * cs + b.z * sn) * R); uv.push(a / A, s * c.getLength()) }
    }
    for (let i = 0; i < L; i++) for (let a = 0; a < A; a++) { const q = i * (A + 1) + a; ix.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals()
    this.wall = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U,
      vertexShader: /* glsl */`varying vec3 vW; varying vec2 vUv; varying vec3 vN; uniform float uTime, uBeat, uClench; ${NOISE}
        void main() { vUv = uv; vec3 q = position * 0.22; float f = fbm3(q) - 0.45, ring = sin(uv.y * 1.1 + fbm3(q * 0.7) * 5.0); float squeeze = uClench * (0.16 + 0.05 * sin(uv.y * 0.9 - uTime * 3.0)); vec3 n = normal;
          vec3 p = position + n * (f * 2.0 + ring * 0.22 + uBeat * 0.28) ; p += n * squeeze * 6.0; vN = n; vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: /* glsl */`precision highp float; varying vec3 vW; varying vec2 vUv; uniform vec3 uEye, uSun; uniform float uTime, uBeat, uShow, uSunGain, uCloud, uFire, uClench, uTangle, uGold; ${NOISE}
        float cord(float a, float s, float k) { float w = (vn(vec2(s * 0.16 + k * 7.0, k * 3.0)) - 0.5) * uTangle * 0.42 + (vn(vec2(s * 0.7, k * 9.0)) - 0.5) * uTangle * 0.07; float d = abs(fract(a - k * 0.1373 + w + 0.5) - 0.5); return d; }
        void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), to = vW - uEye; float d = length(to); vec3 v = -to / d; if (dot(n, v) < 0.0) n = -n;
          vec2 q = vec2(vUv.x * 60.0, vUv.y * 1.6); float f = fbm3(vW * 0.75), fine = fbm3(vW * 2.6 + 9.0); n = normalize(n + (vec3(vn3(vW * 1.9), vn3(vW * 1.9 + 20.0), vn3(vW * 1.9 + 40.0)) - 0.5) * 0.7);
          float face = clamp(dot(n, v), 0.0, 1.0), wet = pow(face, 26.0), rim = pow(1.0 - face, 2.2), near = 1.0 / (1.0 + d * d * 0.0075);
          vec3 flesh = mix(vec3(0.24, 0.055, 0.075), vec3(0.66, 0.21, 0.20), f * 0.8 + fine * 0.3); float vein = smoothstep(0.045, 0.0, abs(fbm3(vW * 0.42 + 3.0) - 0.45)); flesh = mix(flesh, vec3(0.20, 0.04, 0.11), vein * 0.7);
          vec3 c = flesh * (0.10 + 0.95 * face * near) + vec3(0.85, 0.28, 0.20) * rim * near * 0.35 + vec3(1.0, 0.8, 0.7) * wet * near * 0.22; c *= 1.0 + uBeat * 0.35;
          vec3 ts = uSun - vW; float ds = length(ts); float sun = uSunGain * clamp(dot(n, ts / ds) * 0.6 + 0.4, 0.0, 1.0) * 170.0 / (60.0 + ds * ds) * (1.0 - uCloud * 0.85); c += flesh * vec3(1.35, 0.98, 0.52) * sun * 1.15;
          float glow = 0.0, bead = 0.0; for (int i = 0; i < 9; i++) { float k = float(i), e = cord(vUv.x, vUv.y, k) * 34.0; float line = smoothstep(0.42, 0.10, e) + 0.35 * exp(-e * e * 1.4); float ph = fract(vUv.y * 0.022 - uTime * (0.16 + 0.03 * k) + k * 0.37); glow += line * 0.30; bead += line * exp(-pow((ph - 0.5) * 16.0, 2.0)); }
          vec3 cord3 = mix(vec3(0.95, 0.72, 0.55), vec3(1.0, 0.80, 0.42), uGold); c += cord3 * (glow * (0.42 + uGold * 0.12 + uFire * 0.3) + bead * (0.8 + uFire * 1.2)) * (0.25 + near) ;
          c = mix(c, c * vec3(1.15, 0.45, 0.5), uClench * 0.7); vec3 air = mix(vec3(0.085, 0.022, 0.034), vec3(0.42, 0.24, 0.11), clamp(uSunGain * (1.0 - uCloud) * 90.0 / (90.0 + dot(uSun - uEye, uSun - uEye)), 0.0, 1.0) * 0.6);
          gl_FragColor = vec4(mix(air, c, exp(-d * 0.026)) * uShow, 1.0); }` }))
    this.wall.frustumCulled = false; this.wall.renderOrder = 1
    // red cells, going the same way as you
    const n = high ? 150 : 70, disc = new THREE.SphereGeometry(1, 18, 12), dp = disc.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < dp.count; i++) { const r = Math.hypot(dp.getX(i), dp.getZ(i)); dp.setY(i, dp.getY(i) * (0.13 + 0.30 * r * r)) } disc.computeVertexNormals()
    const off = new Float32Array(n * 4), rr = rng(77); for (let i = 0; i < off.length; i++) off[i] = rr(); disc.setAttribute('aO', new THREE.InstancedBufferAttribute(off, 4))
    this.cells = new THREE.InstancedMesh(disc, new THREE.ShaderMaterial({ uniforms: U, vertexShader: /* glsl */`attribute vec4 aO; uniform float uTime, uBeat; uniform vec3 uEye; varying vec3 vN, vW; varying float vF;
      mat3 turn(vec3 a, float t) { a = normalize(a); float s = sin(t), c = cos(t), o = 1.0 - c; return mat3(o*a.x*a.x+c, o*a.x*a.y+a.z*s, o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s, o*a.y*a.y+c, o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s, o*a.y*a.z-a.x*s, o*a.z*a.z+c); }
      void main() { vec3 B = vec3(19.0, 15.0, 60.0); vec3 o = aO.xyz * B + vec3(sin(uTime * 0.3 + aO.w * 40.0) * 0.6, cos(uTime * 0.25 + aO.w * 30.0) * 0.5, -uTime * (1.6 + aO.w * 1.6)); o = mod(o - uEye, B) - B * 0.5; vec2 away = normalize(o.xy + 0.001); o.xy += away * 2.3 * smoothstep(3.0, 0.0, length(o.xy)) ; vF = smoothstep(29.0, 20.0, abs(o.z));
      mat3 R = turn(vec3(aO.x - 0.5, aO.y - 0.5, aO.z - 0.5), uTime * (0.3 + aO.w * 0.7) + aO.w * 20.0); vN = R * normal; vW = R * position * (0.32 + 0.2 * aO.y) * vF + o + uEye; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: /* glsl */`precision highp float; varying vec3 vN, vW; varying float vF; uniform vec3 uEye, uSun; uniform float uShow, uSunGain, uCloud, uClimb; void main() { vec3 n = normalize(vN), to = uEye - vW; float d = length(to); vec3 v = to / d; float f = abs(dot(n, v)), rim = pow(1.0 - f, 2.0); vec3 ts = normalize(uSun - vW); vec3 c = vec3(0.50, 0.075, 0.075) * (0.25 + 0.85 * f / (1.0 + d * d * 0.008)) + vec3(0.95, 0.32, 0.22) * rim * 0.35; c += vec3(0.8, 0.45, 0.2) * clamp(dot(n, ts), 0.0, 1.0) * uSunGain * (1.0 - uCloud) * 0.6; gl_FragColor = vec4(mix(vec3(0.085, 0.022, 0.034), c, exp(-d * 0.045)) * uShow, 1.0); }` }), n)
    this.cells.frustumCulled = false; this.cells.renderOrder = 2; const I = new THREE.Matrix4(); for (let i = 0; i < n; i++) this.cells.setMatrixAt(i, I)
    this.sun = new THREE.Mesh(new THREE.SphereGeometry(5, 64, 48), new THREE.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: WORLD_VERT, fragmentShader: /* glsl */`precision highp float; varying vec3 vW; uniform vec3 uSun, uEye; uniform float uTime, uSunGain, uCloud; ${NOISE}
      void main() { vec3 n = normalize(vW - uSun), v = normalize(uEye - vW); float f = clamp(dot(n, v), 0.0, 1.0); vec3 q = n * 3.2; float a = fbm3(q + vec3(0.0, uTime * 0.05, 0.0) + fbm3(q * 1.7 - uTime * 0.06) * 1.2), cell = fbm3(n * 13.0 + uTime * 0.12); vec3 c = mix(vec3(0.72, 0.22, 0.06), vec3(1.0, 0.72, 0.30), smoothstep(0.25, 0.75, a * 0.7 + cell * 0.35)); c = mix(c, vec3(1.0, 0.93, 0.74), pow(f, 2.5) * 0.45 * uSunGain); gl_FragColor = vec4(c * (0.35 + 0.85 * uSunGain) * smoothstep(0.0, 0.25, f), smoothstep(0.02, 0.4, uSunGain)); }` }))
    this.sun.position.set(...SUN); this.sun.renderOrder = 3
    this.corona = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true, uniforms: U, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; vec4 c = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy; c.z += 5.6; gl_Position = projectionMatrix * c; }',
      fragmentShader: /* glsl */`precision highp float; varying vec2 vUv; uniform float uTime, uSunGain, uCloud; ${NOISE}
      void main() { vec2 p = (vUv - 0.5) * 60.0; float r = length(p), a = atan(p.y, p.x); vec2 dir = p / max(r, 0.001); float ray = fbm(vec2(dir.x * 5.0, dir.y * 5.0) + r * 0.05 - uTime * 0.05), edge = smoothstep(30.0, 14.0, r); vec3 glow = vec3(1.0, 0.66, 0.30) * uSunGain * edge * (exp(-max(0.0, r - 4.6) * 0.34) * 0.75 + 0.34 * pow(ray, 1.5) * exp(-max(0.0, r - 4.6) * 0.09)) * smoothstep(3.6, 5.2, r) * (1.0 - uCloud * 0.8);
        float m = fbm(p * 0.13 + vec2(uTime * 0.05, uTime * 0.012) + fbm(p * 0.2 - uTime * 0.03) * 0.9), veil = smoothstep(0.95 - uCloud * 0.72, 1.15 - uCloud * 0.62, m + 0.42 * exp(-r * r * 0.012)) * smoothstep(17.0, 9.0, r) * smoothstep(0.02, 0.3, uCloud); vec3 cl = mix(vec3(0.10, 0.045, 0.07), vec3(0.36, 0.20, 0.24), fbm(p * 0.35 + 5.0)) + vec3(0.8, 0.42, 0.16) * exp(-r * 0.32) * 0.16 * uSunGain;
        gl_FragColor = vec4(glow * (1.0 - veil) + cl * veil, veil); }` }))
    this.corona.position.set(...SUN); this.corona.renderOrder = 6; this.corona.frustumCulled = false
    G.add(back, this.wall, this.cells, this.sun, this.corona, this.motes, this.lamps)
    const nerve = { tint: TINT, gain: [0.42, 0.7, 0.7, 0.75, 0.6, 0.15, 0, 0], pulse: [0, 0.6, 0.5, 0.7, 0, 0, 0, 0], pace: [0, 0.3, 0.16, 0.25, 0], pulseWidth: 60 }
    this.add('whole', new Swarm('nerves', nerve, 4, 0.6, 0.55), [0, 0, 0])
    this.add('map', new Swarm('nerves', nerve, 2.35, 0.7, 0.55), MAP)
    this.add('way', new Swarm('nerves', nerve, 5, 0.5, 0.55, 2), WAY)
    this.add('plexus', new Swarm('nerves', { ...nerve, gain: [0.1, 0.12, 0.8, 0.6, 0.75, 0.55, 0, 0], pulse: [0, 0, 0.4, 0.4, 0, 0, 0, 0] }, 11, 0.34, 0.55, 1), [SUN[0] - N.plexus[0] * 11, SUN[1] - N.plexus[1] * 11, SUN[2]])
    const w = this.add('wish', new Swarm('currents', { tint: [VAGUS, GOLD], gain: [0.65, 0.15], pose: 0.15, pulse: [0.5, 0], pace: 0.25, pulseWidth: 25 }, 3.4, 0.6, 0.55), [3, -1.7, -192]); w.object.rotation.y = Math.PI / 2
    this.add('mind', new Swarm('head', { tint: [BODY, GOLD, GOLD, GOLD], gain: [0.7, 0.9, 0.7, 0], pose: [0, 0, 1, 0], pulse: [0, 0, 0.8, 0], pace: 0.14, pulseWidth: 40 }, 3.6, 0.6), [TOP[0], TOP[1] - 1.5, TOP[2]])
    this.add('one', new Swarm('dark', { tint: ['#c9a6a6', GOLD], gain: [0.3, 0.8] }, 1.5, 0.9, 0.9, 1), [TOP[0], TOP[1], TOP[2]])
  }
  update(f: Frame) {
    const x = f.u, U = this.U, W = this.swarms, b = f.still ? 0 : LUB(f.t), quiet = smooth(9.72, 9.95, x)
    U.uTime.value = f.t; U.uEye.value.copy(this.at); U.uBeat.value = b * (0.35 + 0.9 * bell(7.4, 1.0, x) + f.p.clench * 0.8) * (1 - quiet); U.uShow.value = smooth(1.55, 1.95, x) * (1 - quiet)
    const here = bell(4.75, 1.25, x) > 0 ? smooth(3.4, 3.9, x) * (1 - smooth(5.75, 6, x)) : 0, sun = f.p.sun * (1 - f.p.anatomy); U.uSunGain.value = sun * here * (1 + b * 0.05); U.uCloud.value = f.p.cloud
    U.uFire.value = f.p.fire * bell(3.4, 0.7, x) + smooth(8.9, 9.3, x) * 0.9; U.uClench.value = f.p.clench * bell(3.4, 0.6, x); U.uTangle.value = x < 5.8 || x > 6.7 ? 0.55 : f.p.tangle; U.uGold.value = smooth(8.6, 9.2, x) + (x > 5.8 && x < 6.8 ? (0.55 - f.p.tangle) * 1.5 : 0) ; U.uClimb.value = quiet
    const inside = x > 1.62; this.wall.visible = inside && x < 9.96; this.cells.visible = inside && x < 9.7; this.sun.visible = this.corona.visible = here > 0.01
    W.whole.gather = 1 - smooth(1.9, 1.95, x); W.whole.light = 1 - smooth(1.6, 1.9, x) * 0.7; W.whole.object.rotation.y = Math.sin(f.t * 0.1) * 0.22 * (1 - smooth(0.9, 1.5, x))
    W.map.gather = smooth(1.75, 2.02, x) * (1 - smooth(2.56, 2.75, x)); W.map.object.rotation.y = f.p.turn ?? 0
    W.way.gather = smooth(2.7, 3.0, x) * (1 - smooth(3.6, 3.8, x)); W.plexus.gather = here; W.plexus.light = clamp(f.p.anatomy)
    W.wish.gather = smooth(5.7, 6.0, x) * (1 - smooth(6.6, 6.85, x)); W.mind.gather = smooth(9.3, 9.72, x) * (1 - smooth(9.78, 9.96, x)); W.one.gather = smooth(9.7, 9.95, x)
    this.motes.material.uniforms.uTime.value = f.t; const l = this.lamps.material.uniforms; l.uTime.value = f.t; l.uLit.value = f.p.lit; l.uShow.value = smooth(6.6, 7, x) * (1 - smooth(8.7, 9, x))
    this.wash.amount = 0; this.post.bend = f.p.clench * bell(3.4, 0.6, x) * 1.2
  }
  /** Two walls of a passage. Words arrive from ahead, small, and go by on either side. */
  words({ go, t, still }: Phase) {
    const a = Math.abs(go), s = go < 0 ? 1 - a * 0.42 : 1 + a * 0.75, b = still ? 0 : LUB(t) * 0.0035
    return { opacity: clamp(1 - a * 1.1), transform: `scale(${(s + b).toFixed(4)})`, blur: a * 4 }
  }
}
