import * as THREE from 'three'
import type { V3 } from '../engine/types'
import { NOISE } from './glsl'
import { dust, lights } from './props'
import { smooth, u } from './Swarm'
import { World, type Frame } from './World'

const SHAPES = /* glsl */`
float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float box2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
float cyl(vec3 p, float r, float h) { vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }
float ring(vec3 p, float R, float r) { return length(vec2(length(p.xz) - R, p.y)) - r; }
float seg(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)) - r; }
float egg(vec3 p, vec3 r) { float k = length(p / r); return k < 0.001 ? -min(r.x, min(r.y, r.z)) : k * (k - 1.0) / length(p / (r * r)); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
float M; void put(inout float d, float e, float m) { if (e < d) { d = e; M = m; } }
`
const BLOCK = 8
export interface Scene {
  /** more GLSL, before map */
  extra?: string
  /** float map(vec3 p): distance to the nearest thing. Say what it is with put(d, e, material). */
  map: string
  /** vec3 sky(vec3 rd) */
  sky: string
  /** vec3 shade(vec3 p, vec3 n, vec3 rd, float t, float m) */
  shade: string
  /** runs at each step with p, d, t, for light in the air; adds to vec3 air */
  air?: string
  /** last word on gl_FragDepth: which grains may be seen where. hit and m are known. */
  depth?: string
  /** indoors: a ray that runs out of steps has met something */
  inside?: boolean; steps?: number; far?: number; stride?: number; eps?: number
}
/** A world whose ground, walls and buildings are traced for every pixel, and hide the grains that pass behind them. */
export abstract class Traced extends World {
  res = 0.72
  U: Record<string, { value: unknown }> = { uTime: u(0), uBreath: u(0), uU: u(0), uPix: u(0.001), uSkip: u(null as THREE.Texture | null), uGeo: u(null as THREE.Texture | null), uNor: u(null as THREE.Texture | null), uTile: u(new THREE.Vector2(1, 1)), uEye: u(new THREE.Vector3()), uRay: u(new THREE.Vector3(0, 0, -1)), uVP: u(new THREE.Matrix4()) }
  private skip?: THREE.WebGLRenderTarget; private geo?: THREE.WebGLRenderTarget
  protected motes?: ReturnType<typeof dust>; protected lamps?: ReturnType<typeof lights>; private span: [number, number] = [6.6, 8.9]
  protected field(o: Scene, high: boolean) {
    for (const k in this.params) this.U[`p_${k}`] = u(this.params[k])
    const own = Object.entries(this.U).map(([k, v]) => `uniform ${typeof v.value === 'number' ? 'float' : k === 'uSkip' || k === 'uGeo' || k === 'uNor' ? 'sampler2D' : v.value instanceof THREE.Matrix4 ? 'mat4' : v.value instanceof THREE.Vector3 ? 'vec3' : 'vec2'} ${k};`).join(' ')
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    const steps = Math.round((o.steps ?? 80) * (high ? 1 : 0.66))
    const VERT = 'varying vec3 vR; void main() { vec4 p = inverse(projectionMatrix * viewMatrix) * vec4(position.xy, 1.0, 1.0); vR = p.xyz / p.w - cameraPosition; gl_Position = vec4(position.xy, 1.0, 1.0); }'
    const HEAD = /* glsl */`precision highp float; varying vec3 vR; ${own}
#define ZERO int(min(uTime, 0.0))
${NOISE}${SHAPES}
${o.extra ?? ''}
${o.map}
`
    // First, very coarsely: how far can every ray in a block of eight by eight go before it could meet anything?
    if (!o.air) {
      const first = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, depthTest: false, depthWrite: false, vertexShader: VERT, fragmentShader: /* glsl */`${HEAD}
void main() { vec3 ro = cameraPosition, rd = normalize(vR); float t = 0.05, w = uPix * ${(BLOCK * 1.9).toFixed(1)};
  for (int i = ZERO; i < 48; i++) { float room = map(ro + rd * t) * 0.92 - 0.02 - w * t; if (room < 0.004 * t + 0.01) break; t += room * ${(o.stride ?? 0.9).toFixed(2)}; if (t > ${(o.far ?? 90).toFixed(1)}) break; }
  gl_FragColor = vec4(t * 0.985, 0.0, 0.0, 1.0); }` }))
      first.frustumCulled = false; this.before = new THREE.Scene(); this.before.add(first)
      this.skip = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false })
    }
    const NORMAL = `vec3 normal(vec3 p, float t) { float e = 0.0012 + t * 0.0011; vec3 g = vec3(0.0); for (int i = ZERO; i < 4; i++) { vec3 k = 2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0; g += k * map(p + k * e); } return g / max(length(g), 1e-6); }`
    const LIGHT = `float open(vec3 p, vec3 n, float r) { float a = 0.0; for (int i = ZERO + 1; i < 4; i++) { float h = r * float(i) / 3.0; a += clamp(map(p + n * h) / h, 0.0, 1.0); } return a / 3.0; }
float sunlit(vec3 p, vec3 l, float far) { float r = 1.0, t = 0.06; for (int i = ZERO; i < ${high ? 22 : 9}; i++) { float h = map(p + l * t); r = min(r, 9.0 * h / t); t += clamp(h, 0.06, far * 0.16); if (r < 0.01 || t > far) break; } return clamp(r, 0.0, 1.0); }`
    const MARCH = `for (int i = ZERO; i < ${steps}; i++) { vec3 p = ro + rd * t; d = map(p); m = M; ${o.air ?? ''} if (d < ${(o.eps ?? 0.0009).toFixed(5)} * (1.0 + t) + uPix * t) { hit = true; break; } t += d * ${(o.stride ?? 0.9).toFixed(2)}; if (t > ${(o.far ?? 90).toFixed(1)}) break; }
  ${o.inside ? `if (!hit && t < ${(o.far ?? 90).toFixed(1)} && d < 0.5) hit = true;` : ''}`
    // Then where each ray lands, and which way the surface faces. Finding surfaces and lighting them are two programs,
    // because Windows takes 20 seconds to compile them as one and 3 or 4 apart.
    if (this.before) {
      const second = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: VERT, fragmentShader: /* glsl */`${HEAD}
layout(location = 0) out vec4 oGeo; layout(location = 1) out vec4 oNor;
${NORMAL}
void main() {
  vec3 ro = cameraPosition, rd = normalize(vR); float t = max(0.05, texture2D(uSkip, gl_FragCoord.xy * uTile).r), d = 0.0, m = 0.0; bool hit = false;
  ${MARCH}
  vec3 n = vec3(0.0); if (hit) n = normal(ro + rd * t, t); float far = floor(t * 4.0) / 4.0;
  oGeo = vec4(far, t - far, m, hit ? 1.0 : 0.0); oNor = vec4(n, 1.0); // the distance in two halves, which keeps it exact in small numbers
}` }))
      second.frustumCulled = false; this.find = new THREE.Scene(); this.find.add(second)
      this.geo = new THREE.WebGLRenderTarget(4, 4, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false })
    }
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, depthFunc: THREE.AlwaysDepth, vertexShader: VERT,
      fragmentShader: /* glsl */`${HEAD}${o.air || o.shade.includes('normal(') ? NORMAL : ''}
${LIGHT}
${o.sky}
${o.shade}
void main() {
  vec3 ro = cameraPosition, rd = normalize(vR), air = vec3(0.0);
  ${o.air ? `float t = 0.05, d = 0.0, m = 0.0; bool hit = false; ${MARCH}` : 'ivec2 at = ivec2(gl_FragCoord.xy); vec4 G = texelFetch(uGeo, at, 0); float t = G.x + G.y, m = G.z; bool hit = G.w > 0.5;'}
  vec3 c; if (hit) { vec3 p = ro + rd * t, n = ${o.air ? 'normal(p, t)' : 'normalize(texelFetch(uNor, at, 0).xyz + 1e-6)'}; c = shade(p, n, rd, t, m); vec4 q = uVP * vec4(p, 1.0); gl_FragDepth = clamp(q.z / q.w * 0.5 + 0.5, 0.0, 1.0); } else { c = sky(rd); gl_FragDepth = 1.0; }
  ${o.depth ?? ''}
  gl_FragColor = vec4(c + air, 1.0);
}` }))
    m.frustumCulled = false; m.renderOrder = -1
    m.onBeforeRender = (gl, _s, cam) => {
      const to = gl.getRenderTarget(), W = to?.width ?? 1280, H = to?.height ?? 800; (this.U.uVP.value as THREE.Matrix4).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      this.U.uPix.value = 0.9 * Math.tan((cam as THREE.PerspectiveCamera).fov * Math.PI / 360) / Math.max(1, H) // a little under half a pixel, at a distance of one
      if (!this.skip || !this.before) return
      const w = Math.ceil(W / BLOCK), h = Math.ceil(H / BLOCK); if (this.skip.width !== w || this.skip.height !== h) this.skip.setSize(w, h)
      const G = this.geo!; if (G.width !== W || G.height !== H) G.setSize(W, H)
      const U = this.U; (U.uTile.value as THREE.Vector2).set(1 / W, 1 / H); U.uSkip.value = U.uGeo.value = U.uNor.value = null
      gl.setRenderTarget(this.skip); gl.render(this.before, cam); U.uSkip.value = this.skip.texture
      gl.setRenderTarget(G); gl.render(this.find!, cam); U.uGeo.value = G.textures[0]; U.uNor.value = G.textures[1]; gl.setRenderTarget(to)
    }
    this.scene.add(m); return m
  }
  protected mote(...a: Parameters<typeof dust>) { this.motes = dust(...a); this.scene.add(this.motes) }
  /** the ten lights of the questions, and while they show */
  protected ten(at: V3[], color: string, size = 1.4, span: [number, number] = [6.6, 8.9]) { this.span = span; this.lamps = lights(at, color, size); this.scene.add(this.lamps) }
  update(f: Frame) {
    const U = this.U; U.uTime.value = f.t; U.uBreath.value = f.breath; U.uU.value = f.u; (U.uEye.value as THREE.Vector3).copy(this.at); (U.uRay.value as THREE.Vector3).copy(f.ray.direction)
    for (const k in this.params) U[`p_${k}`].value = f.p[k] ?? this.params[k]
    if (this.motes) this.motes.material.uniforms.uTime.value = f.t
    if (this.lamps) { const l = this.lamps.material.uniforms; l.uTime.value = f.t; l.uLit.value = f.p.lit ?? 0; l.uShow.value = smooth(this.span[0], this.span[0] + 0.4, f.u) * (1 - smooth(this.span[1], this.span[1] + 0.3, f.u)) }
    this.live(f)
  }
  abstract live(f: Frame): void
  dispose() { super.dispose(); this.skip?.dispose(); this.geo?.dispose() }
  /** a figure that is only there for part of the way */
  protected here(name: string, x: number, a: number, b: number, soft = 0.25) { const s = this.swarms[name]; s.gather = smooth(a - soft, a, x) * (1 - smooth(b, b + soft, x)); return s }
}
