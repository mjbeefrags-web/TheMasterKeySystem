import * as THREE from 'three'
import type { V3 } from '../../engine/types'
import { Swarm, clamp, col, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const ICE = '#e4e9ff', VIO = '#8f8cff', GOLD = '#ffd9a0', N = 200
/** PART EIGHT. A fall through ruled space. Everything here is exact, and the reader sets one number. */
export default class Lattice extends Traced {
  bloom = { strength: 0.32, radius: 0.5, threshold: 0.65 }
  post = { grain: 0.02, vig: 0.6, bend: 0 }
  /** k: the number the reader chooses; good, bad: hours; step: how far back the ship has been followed */
  params = { k: 2, good: 1, bad: 60, step: 0, lit: 0 }
  rate = { k: 1.6, good: 3, bad: 3 }
  keys: Key[] = [
    { u: 0, pos: [0, 0, 20], look: [0.6, -0.4, -10], fov: 62, roll: 0.06 }, { u: 1, pos: [3, -14, 13], look: [0, -18, 0], fov: 62 }, { u: 1.7, pos: [-3, -32, 13], look: [0, -38, 0], fov: 64 },
    { u: 2, pos: [0, -48, 14], look: [0, -48, 0], fov: 50 }, { u: 2.45, pos: [0, -48.4, 12.5], look: [0, -48.2, 0], fov: 50 }, { u: 2.74, pos: [5, -54, 13], look: [1, -62, 0], fov: 62, roll: 0.04 },
    { u: 3, pos: [2.4, -95.2, 13], look: [0, -96, 0], fov: 50 }, { u: 3.45, pos: [1.4, -95.2, 13], look: [0, -96.2, 0], fov: 50 }, { u: 3.74, pos: [-5, -102, 13], look: [-1, -110, 0], fov: 62, roll: -0.04 },
    { u: 4, pos: [-1.5, -143, 14], look: [0, -144, 0], fov: 50 }, { u: 4.45, pos: [0, -143.5, 13.6], look: [0, -144, 0], fov: 50 }, { u: 4.74, pos: [5, -150, 13], look: [1, -158, 0], fov: 62, roll: 0.04 },
    { u: 5, pos: [2.5, -191, 14], look: [0, -192, 0], fov: 50 }, { u: 5.45, pos: [0.6, -191.4, 12.4], look: [0, -192, 0], fov: 50 }, { u: 5.8, pos: [-4, -200, 13], look: [0, -212, 0], fov: 60 },
    { u: 6.5, pos: [0, -222, 10], look: [0, -240, -4], fov: 62 }, { u: 7, pos: [0, -238, 7], look: [0, -260, -3], fov: 64 }, { u: 7.9, pos: [2, -276, 7], look: [0, -298, -3], fov: 64, roll: 0.3 }, { u: 8.5, pos: [1, -288, 13], look: [0, -290, 0], fov: 54, roll: 0.02 },
    { u: 9, pos: [0, -288, 22], look: [0, -288, 0], fov: 50 }, { u: 9.6, pos: [0, -288, 16], look: [0, -288, 0], fov: 46 }, { u: 10, pos: [0, -288, 5], look: [0, -288, 0], fov: 46 },
  ]
  private web: THREE.LineSegments<THREE.BufferGeometry, THREE.ShaderMaterial>; private last = -1
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uFold: u(1), uTilt: u(0) })
    this.field({ steps: 90, far: 120, stride: 0.95,
      extra: /* glsl */`
        float rods(vec3 p, float s, float w) { vec3 q = abs(mod(p + s * 0.5, s) - s * 0.5); vec3 m = max(q.yzx, q.zxy); return min(m.x, min(m.y, m.z)) - w; }
        float cubes(vec3 q, float n, float s) { vec3 k = floor(q / s); k = clamp(k, vec3(-2.0, 0.0, -1.0), vec3(1.0, 14.0, 0.0)); float i = k.y * 8.0 + (k.z + 1.0) * 4.0 + k.x + 2.0; vec3 c = q - (k + 0.5) * s; float e = box(c, vec3(s * 0.43)) - 0.01; return i < n - 0.5 ? e : max(e, s * 0.2) + s * 0.2; }`,
      map: /* glsl */`float map(vec3 p) {
        float d = 1e5; M = 0.0;
        float cy = -48.0 * clamp(floor(-p.y / 48.0 + 0.5), 1.0, 4.0); float hall = 1e5;
        if (p.y > -216.0) hall = box(p - vec3(0.0, cy, 2.0), vec3(8.0, 6.5, 12.0));
        vec3 c = vec3(0.0, -288.0, 0.0), q = p; float f = uFold, w = 0.045;
        if (f < 0.999) { q = (p - c) / f + c; }
        vec3 j = abs(mod(q, 4.0) - 2.0); float g = min(rods(q + 2.0, 4.0, w), max(j.x, max(j.y, j.z)) - 0.16); g = max(g, -hall);
        if (f < 0.999) g = max(g * f, length(p - c) - 26.0 * f * f - 0.35);
        put(d, g * 0.95, 1.0);
        if (abs(p.y + 144.0) < 7.0) { vec3 b = p - vec3(0.0, -143.2, 0.0); put(d, box(b - vec3(0.0, -1.6, 0.0), vec3(0.09, 1.9, 0.09)), 2.0); put(d, box(b - vec3(0.0, -3.5, 0.0), vec3(1.3, 0.09, 0.9)), 2.0); vec3 t = b; t.xy = rot(uTilt) * t.xy; put(d, box(t - vec3(0.0, 0.4, 0.0), vec3(3.4, 0.055, 0.09)), 2.0);
          for (int i = 0; i < 2; i++) { float s = i == 0 ? -1.0 : 1.0; vec2 e = transpose(rot(uTilt)) * vec2(3.3 * s, 0.4); vec3 h = b - vec3(e.x, e.y - 2.1, 0.0); put(d, box(h, vec3(0.95, 0.045, 0.55)), 2.0); put(d, min(seg(h, vec3(-0.9, 0.0, 0.0), vec3(0.0, 2.1, 0.0), 0.014), seg(h, vec3(0.9, 0.0, 0.0), vec3(0.0, 2.1, 0.0), 0.014)), 2.0); if (box(h - vec3(0.0, 1.4, 0.0), vec3(1.0, 1.6, 0.6)) < 0.5) put(d, cubes(h - vec3(0.0, 0.05, 0.0), s < 0.0 ? p_good : p_bad, 0.27), s < 0.0 ? 4.0 : 5.0); } }
        if (abs(p.y + 96.0) < 7.0) { vec3 b = p - vec3(0.0, -97.4, 0.0); put(d, box(vec3(abs(b.x) - 6.6, b.y + 1.0, b.z), vec3(1.3, 2.2, 1.6)), 3.0); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { vec3 c = mix(vec3(0.050, 0.040, 0.170), vec3(0.120, 0.105, 0.350), smoothstep(-0.8, 0.8, rd.y)); return c * (0.9 + 0.2 * uBreath); }`,
      shade: /* glsl */`vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c; float l = 0.45 + 0.55 * max(dot(n, normalize(vec3(-0.4, 0.75, 0.5))), 0.0);
        if (m < 1.5) { vec3 j = abs(mod((p - vec3(0.0, -288.0, 0.0)) / uFold + vec3(0.0, -288.0, 0.0), 4.0) - 2.0); float node = step(max(j.x, max(j.y, j.z)), 0.2); c = mix(vec3(0.46, 0.46, 0.92) * (0.4 + 0.6 * l), vec3(0.92, 0.93, 1.0) * (0.6 + 0.5 * l), node); c += vec3(0.35, 0.28, 0.12) * (1.0 - uFold) * node; } else if (m < 2.5) c = vec3(0.88, 0.89, 1.0) * l; else if (m < 3.5) { vec2 g = abs(fract(p.xy * 1.0 + p.z) - 0.5); c = vec3(0.24, 0.22, 0.55) * l * 1.3; } else if (m < 4.5) c = vec3(1.0, 0.84, 0.56) * (0.55 + 0.6 * l); else c = vec3(0.30, 0.13, 0.36) * (0.5 + 0.9 * l);
        return mix(sky(rd), c, exp(-t * 0.026)); }` }, high)
    this.ten(Array.from({ length: 10 }, (_, i) => [i % 2 ? 4 : -4, -252 - i * 4, i % 4 < 2 ? 0 : -4] as V3), GOLD, 1.4)
    // the web of the chosen number: every point joined to the point k times as far round
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('aT', new THREE.BufferAttribute(Float32Array.from({ length: N * 2 }, (_, i) => Math.floor(i / 2) / N), 1))
    this.web = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: u(col(VIO)), uB: u(col(GOLD)), uGain: u(0), uT: u(0) },
      vertexShader: 'attribute float aT; varying float vT; void main() { vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying float vT; uniform vec3 uA, uB; uniform float uGain, uT; void main() { float d = abs(fract(vT - uT) - 0.5); gl_FragColor = vec4(mix(uA, uB, smoothstep(0.42, 0.5, d)) * uGain * (0.75 + 0.9 * smoothstep(0.42, 0.5, d)), 1.0); }' }))
    this.web.position.set(0, -47.2, 0); this.web.renderOrder = 6; this.web.frustumCulled = false; this.scene.add(this.web)
    this.add('fancy', new Swarm('fancy', { tint: ['#ffb8e6', ICE], gain: [0.7, 0, 0, 0, 0, 0, 0], pose: [0, 1, 1, 1, 1, 1, 1], pulse: [0.6, 0], pace: 0.1, pulseWidth: 8 }, 1.05, 0.9, 0.6), [0, -96.5, 0])
    this.add('warship', new Swarm('warship', { tint: [ICE, '#ffb99a', '#a9b4ff', ICE, GOLD, ICE], gain: [0.8, 0, 0, 0, 0, 0] }, 1, 1.05, 0.7), [0, -191.6, 0])
  }
  live(f: Frame) {
    const x = f.u, on = smooth(1.75, 2, x) * (1 - smooth(2.72, 2.85, x)); this.web.visible = on > 0.01
    if (this.web.visible) { const k = f.p.k; this.web.material.uniforms.uGain.value = 0.34 * on; this.web.material.uniforms.uT.value = f.still ? 0 : f.t * 0.05; this.web.rotation.z = f.still ? 0 : f.t * 0.01
      if (Math.abs(k - this.last) > 0.0004) { this.last = k; const a = this.web.geometry.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < N; i++) { const p = i / N * 6.28319 + Math.PI, q = i / N * 6.28319 * k + Math.PI; a.setXYZ(i * 2, Math.cos(p) * 3.5, Math.sin(p) * 3.5, 0); a.setXYZ(i * 2 + 1, Math.cos(q) * 3.5, Math.sin(q) * 3.5, 0) } a.needsUpdate = true } }
    const t = clamp((f.p.good - f.p.bad) / 30, -1, 1); this.U.uTilt.value = near(this.U.uTilt.value as number, t * 0.24 + (f.still ? 0 : Math.sin(f.t * 0.8) * 0.008), 2.5, f.dt)
    this.here('fancy', x, 2.95, 3.74); this.swarms.fancy.object.rotation.y = f.still ? 0 : 0.12 * Math.sin(f.t * 0.2)
    const w = this.here('warship', x, 4.95, 5.75); w.object.rotation.y = -0.35 + 0.1 * Math.sin(f.t * 0.17) + f.x * 0.25
    this.U.uFold.value = 1 - smooth(9.05, 9.72, x) * 0.985; this.wash.color = '#150f0a'; this.wash.amount = smooth(9.7, 10, x) * 0.92
  }
  /** Words go to their place in five exact steps, along one axis and then the other. No blur, no ease. */
  words({ go, i }: Phase) { const s = Math.ceil(Math.abs(go) * 6) / 6, d = Math.sign(go), h = i % 2; return { opacity: s >= 1 ? 0 : 1 - Math.max(0, s - 0.34) * 1.5, transform: h ? `translateX(${d * s * 24}vw)` : `translateY(${-d * s * 30}vh)` } }
}
