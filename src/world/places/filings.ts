import * as THREE from 'three'
import type { V3 } from '../../engine/types'
import { Swarm, clamp, near, smooth, u } from '../Swarm'
import { Traced } from '../Traced'
import type { Frame, Key, Phase } from '../World'

const W = 46, S1 = -31, S2 = -64, S3 = -96, S4 = -132, STEEL = '#cfd9e0', COPPER = '#ffb27a'
/** PART ELEVEN. A plain of iron filings at dusk. You are carrying the magnet. */
export default class Filings extends Traced {
  bloom = { strength: 0.3, radius: 0.6, threshold: 0.72 }
  post = { grain: 0.04, vig: 0.6, bend: 0 }
  params = { seen: 1, mark: 0, ang: 0, found: 0, back: 0, finish: 0, a: 0, b: 0, c: 0, lit: 0 }
  rate = { seen: 3, mark: 2, ang: 7, back: 2.4, finish: 1.6 }
  keys: Key[] = [
    { u: 0, pos: [0, 2.4, 9], look: [0, 1.2, -6], fov: 54 }, { u: 1, pos: [-3, 2.2, -4], look: [1, 0.6, -20], fov: 56 }, { u: 1.75, pos: [1.6, 3.4, -14], look: [0, 0.4, S1], fov: 56 },
    { u: 2, pos: [0, 6, -18], look: [0, 0.6, S1], fov: 52 }, { u: 2.45, pos: [0, 12.5, -21.5], look: [0, -1.2, S1 + 2.2], fov: 50 }, { u: 2.76, pos: [-4.6, 3, -38], look: [0, 0.8, -56], fov: 56 },
    { u: 3, pos: [2, 4.4, S2 + 15], look: [0, 1.8, S2], fov: 50 }, { u: 3.45, pos: [0, 10, S2 + 11.6], look: [0, -0.9, S2 + 0.6], fov: 50 }, { u: 3.76, pos: [4.6, 2.8, S2 - 6], look: [0, 0.6, S3 + 6], fov: 56 },
    { u: 4, pos: [-1.2, 2.6, S3 + 14], look: [0, 1.8, S3 - 10], fov: 50 }, { u: 4.45, pos: [0, 4.6, S3 + 12], look: [0, -0.1, S3 - 6], fov: 50 }, { u: 4.76, pos: [-5.4, 3.4, S3 - 8], look: [0, 0.8, S4 + 8], fov: 56 },
    { u: 5, pos: [0, 5.4, S4 + 15], look: [0, 1.4, S4], fov: 50 }, { u: 5.45, pos: [0, 13, S4 + 9.6], look: [0, -1.4, S4 + 1.6], fov: 50 }, { u: 5.8, pos: [5, 3, S4 - 8], look: [0, 0.8, S4 - 26], fov: 56 },
    { u: 7, pos: [-2.4, 2.6, S4 - 24], look: [0, 1, S4 - 42], fov: 54 }, { u: 7.95, pos: [2.4, 2.4, S4 - 44], look: [0, 1, S4 - 62], fov: 54 }, { u: 8.7, pos: [0, 3.2, S4 - 52], look: [0, 1, S4 - 68], fov: 52 },
    { u: 9.2, pos: [0, 7, S4 - 56], look: [0, 0.6, S4 - 70], fov: 50 }, { u: 9.7, pos: [0, 6, S4 - 62], look: [0, 1.6, S4 - 70], fov: 46 }, { u: 10, pos: [0, 2.4, S4 - 67.4], look: [0, 1.6, S4 - 70], fov: 40 },
  ]
  private N: Record<string, { value: any }> = { uCam: u(new THREE.Vector3()), uP: u(Array.from({ length: 7 }, () => new THREE.Vector4(0, 0, 0, 0))), uSeen: u(1), uT: u(0), uPull: u(0), uGlow: u(0) }
  private hand = new THREE.Vector3(0, 1, -2)
  constructor(high: boolean) {
    super(); Object.assign(this.U, { uHand: u(new THREE.Vector3()), uPull: u(0) })
    this.field({ steps: 80, far: 120,
      extra: /* glsl */`vec3 orb(float a, float R) { return vec3(sin(a) * R, 1.0, ${S2.toFixed(1)} + cos(a) * R); }`,
      map: /* glsl */`float map(vec3 p) { float d = p.y - 0.05 * vn(p.xz * 0.4); M = 1.0; vec3 q;
        put(d, length(p - uHand) - 0.52, 2.0);
        if (abs(p.z - ${S1.toFixed(1)}) < 12.0) { q = p - vec3(4.3, -1.0 + 1.5 * p_mark, ${S1.toFixed(1)}); q.xz = rot(0.5) * q.xz; put(d, box(q, vec3(1.3, 0.28, 0.36)) - 0.05, q.x > 0.0 ? 3.0 : 2.0); }
        if (abs(p.z - ${S2.toFixed(1)}) < 12.0) { put(d, length(p - orb(0.0, 0.0)) - 0.8, 4.0); put(d, length(p - orb(uTime * 0.16, 4.0)) - 0.3, 5.0); put(d, length(p - orb(p_ang, 6.2)) - 0.36, 6.0); }
        if (p.z < ${(S3 + 6).toFixed(1)} && p.z > ${(S3 - 18).toFixed(1)}) { for (int i = 0; i < 5; i++) { float on = clamp(p_back - float(i), 0.0, 1.0); q = p - vec3(0.7 * sin(float(i) * 2.1), 0.02 + 0.16 * on, ${(S3 - 7.4).toFixed(1)} + float(i) * 2.7); put(d, cyl(q, 0.85, 0.10) - 0.03, 7.0 + 0.4 * on); }
          q = p - vec3(0.0, 1.5, ${(S3 - 11).toFixed(1)}); float w = box(q, vec3(2.4, 1.5, 0.9)); w = max(w, -box(q - vec3(0.0, -0.5, 0.9), vec3(0.62, 1.05, 0.4))); w = max(w, -box(vec3(abs(q.x) - 1.5, q.y + 0.1, q.z - 0.9), vec3(0.5, 0.55, 0.25))); put(d, w, 8.0); q.yz = rot(0.35) * (q.yz - vec2(0.75, 1.2)); put(d, box(q, vec3(2.5, 0.04, 0.55)), 3.0); }
        if (abs(p.z - ${S4.toFixed(1)}) < 12.0) { q = p - vec3(0.0, 0.9, ${S4.toFixed(1)}); if (p_a > 0.01) put(d, length(q - vec3(-3.6, 0.0, 1.6)) - 0.55 * p_a, 10.0); if (p_b > 0.01) put(d, length(q - vec3(3.6, 0.0, 1.6)) - 0.55 * p_b, 11.0); if (p_c > 0.01) put(d, length(q - vec3(0.0, 0.0, -3.6)) - 0.55 * p_c, 12.0); }
        return d; }`,
      sky: /* glsl */`vec3 sky(vec3 rd) { float h = max(rd.y, 0.0); vec3 c = mix(vec3(0.66, 0.36, 0.20), vec3(0.13, 0.10, 0.12), smoothstep(0.0, 0.42, h)); vec3 s = normalize(vec3(-0.35, 0.05, -1.0)); float k = max(dot(rd, s), 0.0); c += vec3(1.0, 0.66, 0.36) * (pow(k, 24.0) * 0.45 + smoothstep(0.9988, 0.9992, k)); float b = fbm(vec2(rd.x * 2.4 / (h + 0.2), h * 16.0)); c += vec3(0.42, 0.18, 0.10) * smoothstep(0.5, 0.8, b) * smoothstep(0.0, 0.1, h) * smoothstep(0.5, 0.15, h) * 0.7; return mix(c, vec3(0.02, 0.03, 0.03), uPull * 0.9); }`,
      shade: /* glsl */`const vec3 L = vec3(-0.33, 0.35, -0.87);
        vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) { vec3 c, r = reflect(rd, n); float sp = 0.0, gl = 0.0;
          if (m < 1.5) c = mix(vec3(0.24, 0.155, 0.10), vec3(0.36, 0.235, 0.15), fbm(p.xz * 0.5)); else if (m < 2.5) { c = vec3(0.60, 0.65, 0.70); sp = 1.0; } else if (m < 3.5) { c = vec3(0.78, 0.22, 0.13); sp = 0.4; } else if (m < 4.5) { c = vec3(1.0, 0.80, 0.46); gl = 0.7; } else if (m < 5.5) { c = vec3(0.56, 0.80, 0.86); gl = 0.25; } else if (m < 6.5) { c = mix(vec3(0.34, 0.36, 0.42), vec3(0.30, 0.50, 1.0), p_found); gl = 0.12 + 0.5 * p_found; }
          else if (m < 7.8) { float o = clamp((m - 7.0) / 0.4, 0.0, 1.0); c = mix(vec3(0.30, 0.22, 0.17), vec3(1.0, 0.76, 0.42), o); gl = o * 0.5; } else if (m < 8.5) { vec3 q = p - vec3(0.0, 1.5, ${(S3 - 11).toFixed(1)}); c = vec3(0.52, 0.38, 0.29); if (q.z < 0.72 && q.z > 0.3 && abs(q.x) < 2.1 && q.y < 0.6) { c = vec3(1.0, 0.76, 0.40); gl = 0.25 + 0.75 * p_finish; } }
          else if (m < 10.5) { c = vec3(1.0, 0.78, 0.40); gl = 0.4; } else if (m < 11.5) { c = vec3(0.50, 0.74, 1.0); gl = 0.4; } else { c = vec3(1.0, 0.54, 0.46); gl = 0.4; }
          vec3 li = vec3(1.15, 0.78, 0.50) * max(dot(n, L), 0.0) + vec3(0.42, 0.36, 0.38) * (0.6 + 0.4 * n.y) * open(p, n, 0.5); vec3 o = c * li + sp * sky(r) * 0.6 + sp * vec3(1.0, 0.8, 0.6) * pow(max(dot(r, L), 0.0), 30.0) + c * gl; if (m < 1.5) { vec3 h = p - uHand; o += vec3(0.5, 0.42, 0.34) * 0.35 / (1.0 + dot(h, h)); } return mix(sky(vec3(rd.x, 0.01, rd.z)), o, exp(-t * 0.026)); }` }, high)
    this.scene.add(this.needles(high ? 46000 : 20000))
    this.ten(Array.from({ length: 10 }, (_, i) => [(i % 2 ? 2.4 : -2.4), 1, S4 - 34 - i * 3.6] as V3), COPPER, 1.6)
    this.add('uranus', new Swarm('uranus', { tint: [STEEL, COPPER], gain: [0.9, 0.55] }, 1, 0.9, 0.6), [0, 1, S2])
  }
  /** Every filing turns to lie along the field of whatever is pulling on it. */
  private needles(n: number) {
    const cone = new THREE.ConeGeometry(0.5, 1, 4, 1, true).toNonIndexed(), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', cone.getAttribute('position')); g.instanceCount = n
    const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4))
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.N, side: THREE.DoubleSide,
      vertexShader: /* glsl */`attribute vec4 aR; uniform vec3 uCam; uniform vec4 uP[7]; uniform float uSeen, uT, uPull; varying vec3 vC; varying float vF;
        void main() { vec2 w = (aR.xy - 0.5) * ${W.toFixed(1)}; vec2 o = uCam.xz + vec2(0.0, -${(W * 0.36).toFixed(1)}); vec2 q = mod(w - o + ${(W / 2).toFixed(1)}, ${W.toFixed(1)}) - ${(W / 2).toFixed(1)} + o; vec3 p = vec3(q.x, 0.02, q.y);
          float r1 = aR.z * 6.283; vec3 B = vec3(cos(r1), 0.25 * aR.w, sin(r1)) * 0.028; float near1 = 0.0;
          for (int i = 0; i < 7; i++) { vec3 e = uP[i].xyz - p; float r = length(e) + 0.25; B += uP[i].w * e / (r * r * r); near1 += abs(uP[i].w) / (r * r); }
          float s = length(B); vec3 d = B / s; d.y = abs(d.y) + 0.05; d = normalize(d); float up = clamp(near1 * 0.5, 0.0, 1.0);
          float see = step(aR.w, uSeen); float L = (0.30 + 0.24 * aR.z) * (1.0 + 1.5 * up) * see; vec3 sd = normalize(cross(d, vec3(0.31, 0.95, 0.07))), tw = cross(sd, d); float wd = 0.05;
          vec3 v = p + d * (position.y + 0.5) * L + (sd * position.x + tw * position.z) * wd * see; vec3 nn = normalize(sd * position.x + tw * position.z + d * 0.05);
          vec3 S = normalize(vec3(-0.33, 0.35, -0.87)); float along = dot(d, S); float shine = pow(max(1.0 - along * along, 0.0), 6.0); vec3 E = normalize(cameraPosition - v);
          vC = mix(vec3(0.20, 0.19, 0.20), vec3(0.62, 0.68, 0.74), 0.35 * aR.w + 0.45 * max(dot(nn, S), 0.0) + 0.3 * up) + vec3(1.0, 0.72, 0.46) * shine * (0.18 + 0.5 * pow(max(dot(reflect(-S, nn), E), 0.0), 6.0)) + vec3(0.30, 0.26, 0.22) * up; vC *= 1.0 - 0.75 * uPull * (1.0 - up);
          vec4 mv = viewMatrix * vec4(v, 1.0); vF = exp(-length(mv.xyz) * 0.05); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC; varying float vF; uniform float uPull; void main() { gl_FragColor = vec4(mix(mix(vec3(0.62, 0.35, 0.21), vec3(0.02, 0.03, 0.03), uPull * 0.9), vC, vF), 1.0); }` }))
    m.frustumCulled = false; return m
  }
  live(f: Frame) {
    const x = f.u, P = this.N.uP.value as THREE.Vector4[], still = f.still, p = f.p, lab = (c: number) => smooth(c - 0.4, c - 0.05, x) * (1 - smooth(c + 0.05, c + 0.3, x))
    const r = f.ray, k = r.direction.y < -0.03 ? (1 - r.origin.y) / r.direction.y : 14, q = r.at(clamp(k, 2, 15), new THREE.Vector3()); if (still) q.set(this.at.x + 1.8, 1, this.at.z - 9); else { q.x += Math.sin(f.t * 0.5) * 0.35; q.z += Math.cos(f.t * 0.37) * 0.35 }
    const busy = Math.max(lab(2.45), lab(3.45), lab(5.45)), out = smooth(9, 9.4, x); q.y = 1 + busy * 0.2; if (busy > 0) q.x += busy * 40 * Math.sign(q.x || 1) // the magnet steps aside when another field is being studied
    this.hand.set(near(this.hand.x, q.x, 5, still ? 9 : f.dt), near(this.hand.y, q.y, 5, f.dt), near(this.hand.z, q.z, 5, still ? 9 : f.dt)); if (out > 0) this.hand.lerp(new THREE.Vector3(0, 1.6, S4 - 70), out)
    ;(this.U.uHand.value as THREE.Vector3).copy(this.hand); this.U.uPull.value = this.N.uPull.value = smooth(9.3, 9.95, x)
    P[0].set(this.hand.x, this.hand.y, this.hand.z, 1.5 + out * 30)
    P[1].set(4.3, 0.4, S1, 0.55 + p.mark * 1.2); const orb = (a: number, R: number): V3 => [Math.sin(a) * R, 1, S2 + Math.cos(a) * R], ur = orb(f.t * 0.16, 4), ne = orb(p.ang, 6.2)
    if (x < 3.9 && x > 2.8) { P[2].set(0, 1, S2, 1.6); P[3].set(...ur, 0.5); P[4].set(...ne, 0.7 * (0.4 + p.found)) } else { P[2].set(-3.6, 0.9, S4 + 1.6, p.a * 1.8); P[3].set(3.6, 0.9, S4 + 1.6, p.b * 1.8); P[4].set(0, 0.9, S4 - 3.6, p.c * 1.8) }
    P[5].set(0, 1.4, S3 - 11, 0.2 + p.finish * 14); P[6].set(0, 0.5, S4, Math.min(p.a, p.b, p.c) * 5)
    this.N.uCam.value.copy(this.at); this.N.uSeen.value = 1 + (p.seen - 1) * lab(2.45)
    const s = this.here('uranus', x, 2.95, 3.72); s.show({ pose: [0, p.found], tint: [STEEL, p.found > 0.6 ? '#8fd6ff' : COPPER] })
    this.wash.color = '#0a1210'; this.wash.amount = smooth(9.75, 10, x)
  }
  /** Words are drawn in from the sides, and drawn away. */
  words({ go, i }: Phase) { const s = i % 2 ? 1 : -1, a = Math.abs(go), k = a * a; return { opacity: clamp(1.2 - a * 1.25), transform: `translateX(${(s * Math.sign(-go || 1) * k * 46).toFixed(1)}vw) skewX(${(s * go * a * -16).toFixed(1)}deg) scaleX(${(1 + k * 0.35).toFixed(3)})` } }
}
