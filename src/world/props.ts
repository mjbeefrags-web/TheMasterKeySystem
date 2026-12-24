import * as THREE from 'three'
import type { V3 } from '../engine/types'
import { rng } from '../engine/grains'
import { col, u } from './Swarm'

/** Fine matter in the air, the water or the blood. It wraps round the eye, so it is always there and always passed. */
export function dust(count: number, box: number, color: string, o: { size?: number; drift?: V3; gain?: number; wander?: number } = {}) {
  const r = rng(31), g = new THREE.BufferGeometry(), p = new Float32Array(count * 3), s = new Float32Array(count)
  for (let i = 0; i < count; i++) { p[i * 3] = r(); p[i * 3 + 1] = r(); p[i * 3 + 2] = r(); s[i] = r() }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1))
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: u(0), uBox: u(box), uCol: u(col(color)), uSize: u(o.size ?? 0.05), uDrift: u(new THREE.Vector3(...(o.drift ?? [0, 0, 0]))), uGain: u(o.gain ?? 0.5), uWander: u(o.wander ?? 0.4), uPx: u(900) },
    vertexShader: /* glsl */`attribute float aS; uniform float uTime, uBox, uSize, uWander, uPx; uniform vec3 uDrift; varying float vA;
      void main() { vec3 p = position * uBox + uDrift * uTime + uWander * sin(vec3(aS * 91.0, aS * 47.0, aS * 13.0) + uTime * (0.2 + aS * 0.4)); p = mod(p - cameraPosition, uBox) - uBox * 0.5 + cameraPosition;
      vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float px = uSize * (0.4 + aS) * uPx / max(0.3, -mv.z); gl_PointSize = clamp(px, 1.0, 22.0); vA = min(1.0, px) * smoothstep(0.3, 1.6, -mv.z) * smoothstep(uBox * 0.5, uBox * 0.3, -mv.z) * (0.5 + 0.5 * sin(uTime * (0.4 + aS) + aS * 40.0)); }`,
    fragmentShader: /* glsl */`uniform vec3 uCol; uniform float uGain; varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(uCol * uGain * vA * smoothstep(1.0, 0.1, d), 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = 6
  return m
}
/** Ten small lights along the way through the questions. One is lit for each you have tried. */
export function lights(at: V3[], color: string, size = 1.6) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at.flat()), 3)); g.setAttribute('aI', new THREE.BufferAttribute(Float32Array.from(at, (_, i) => i), 1))
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uLit: u(0), uTime: u(0), uCol: u(col(color)), uSize: u(size), uPx: u(900), uShow: u(1) },
    vertexShader: /* glsl */`attribute float aI; uniform float uLit, uTime, uSize, uPx, uShow; varying float vA;
      void main() { vec4 mv = viewMatrix * vec4(position + vec3(0.0, 0.12 * sin(uTime * 0.7 + aI * 2.0), 0.0), 1.0); gl_Position = projectionMatrix * mv; float on = smoothstep(aI, aI + 1.0, uLit); gl_PointSize = clamp(uSize * uPx / max(0.5, -mv.z), 3.0, 220.0); vA = uShow * mix(0.26, 1.0 + 0.1 * sin(uTime * 7.0 + aI * 9.0), on) * smoothstep(0.6, 3.0, -mv.z); }`,
    fragmentShader: /* glsl */`uniform vec3 uCol; varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-d * d * 60.0) * 1.4 + exp(-d * d * 5.0) * 0.28 * smoothstep(1.0, 0.6, d); gl_FragColor = vec4(uCol * a * vA, 1.0); }` }))
  m.frustumCulled = false; m.renderOrder = 7
  return m
}
