import * as THREE from 'three'
import { rng, type FormData } from '../engine/grains'
import { swarmFrag, swarmVert } from '../engine/shaders'
import type { Per, V3 } from '../engine/types'

export const G = 8
export const per = (v: Per | undefined, d: number): number[] => Array.from({ length: G }, (_, i) => v === undefined ? d : typeof v === 'number' ? v : v[Math.min(i, v.length - 1)])
/** Colours stay in display space end to end. */
export const rgb = (hex: string): V3 => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] }
export const col = (hex: string) => new THREE.Vector3(...rgb(hex))
export const u = <T,>(value: T) => ({ value })
export const near = (a: number, b: number, rate: number, dt: number) => a + (b - a) * (1 - Math.exp(-rate * dt))
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** 1 at the middle, 0 beyond the reach. */
export const bell = (c: number, w: number, x: number) => { const t = clamp(1 - Math.abs(x - c) / w); return t * t * (3 - 2 * t) }

export interface Look { pose?: Per; gain?: Per; pulse?: Per; pace?: Per; tint?: string[]; pulseWidth?: number }

/** One body of grains with a place in a world. It gathers as you come near and lets go behind you. */
export class Swarm {
  readonly object = new THREE.Group()
  points?: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>
  private want: Required<Look>
  private pose = new Float32Array(G); private gain = new Float32Array(G); private pulse = new Float32Array(G); private pace = new Float32Array(G); private phase = new Float32Array(G)
  private tint = new Float32Array(G * 3)
  gather = 0
  /** extra multiplier a world can use for fades */
  light = 1
  constructor(readonly form: string, private base: Look, readonly scale = 1, private grain = 1, private add = 0.7, private spread = 3) {
    this.want = { pose: 0, gain: 1, pulse: 0, pace: 0.3, tint: ['#ffffff'], pulseWidth: 90, ...base }; this.object.scale.setScalar(scale)
    this.gain.set(per(this.want.gain, 1)); this.pose.set(per(this.want.pose, 0))
  }
  show(l: Look) { this.want = { ...this.want, ...this.base, ...l } }
  fill(f: FormData) {
    const n = f.pos.length / 3, r = rng(99), g = new THREE.BufferGeometry(), from = new Float32Array(n * 3), seed = new Float32Array(n)
    for (let i = 0; i < n; i++) { seed[i] = r(); for (let k = 0; k < 3; k++) from[i * 3 + k] = f.pos[i * 3 + k] * 0.6 + (r() + r() + r() - 1.5) * this.spread }
    // a stable shuffle, so that drawing fewer grains thins the whole figure evenly
    const o = Uint32Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t }
    const take = (a: Float32Array, s: number) => { const b = new Float32Array(a.length); for (let i = 0; i < n; i++) for (let k = 0; k < s; k++) b[i * s + k] = a[o[i] * s + k]; return new THREE.BufferAttribute(b, s) }
    g.setAttribute('position', take(f.pos, 3)); g.setAttribute('aAlt', take(f.alt, 3)); g.setAttribute('aMeta', take(f.meta, 4)); g.setAttribute('aFrom', take(from, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    g.setAttribute('aFromCol', new THREE.BufferAttribute(new Float32Array(n * 4), 4))
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: swarmVert, fragmentShader: swarmFrag, transparent: true, depthWrite: false, premultipliedAlpha: true,
      uniforms: { uTime: u(0), uMorph: u(0), uSize: u(1), uScale: u(1), uDrift: u(0.006), uPulseWidth: u(90), uWater: u(0), uLampR: u(1), uLampGain: u(0), uLamp: u(new THREE.Vector3()), uAdd: u(this.add), uPose: u(this.pose), uGain: u(this.gain), uPulse: u(this.pulse), uPhase: u(this.phase), uTint: u(this.tint) } }))
    this.points.frustumCulled = false; this.points.renderOrder = 5; this.object.add(this.points)
  }
  update(dt: number, time: number, px: number, thin: number, still: boolean) {
    const w = this.want, k = still ? 1e3 : 1, pose = per(w.pose, 0), gain = per(w.gain, 1), pulse = per(w.pulse, 0), pace = per(w.pace, 0.3)
    this.object.visible = this.gather > 0.002 && this.light > 0.002
    for (let i = 0; i < G; i++) {
      this.pose[i] = near(this.pose[i], pose[i], 2.6 * k, dt); this.gain[i] = near(this.gain[i], gain[i] * this.light, 3.5 * k, dt); this.pulse[i] = near(this.pulse[i], still ? 0 : pulse[i], 4, dt)
      this.pace[i] = near(this.pace[i], pace[i], 4, dt); this.phase[i] = (this.phase[i] + this.pace[i] * dt + 10) % 1
      const c = rgb(w.tint[Math.min(i, w.tint.length - 1)]); for (let j = 0; j < 3; j++) this.tint[i * 3 + j] = near(this.tint[i * 3 + j], c[j], 3 * k, dt)
    }
    if (!this.points || !this.object.visible) return
    const U = this.points.material.uniforms, n = this.points.geometry.getAttribute('position').count
    this.points.geometry.setDrawRange(0, Math.floor(n * thin))
    U.uTime.value = still ? 0 : time; U.uMorph.value = this.gather; U.uSize.value = 0.026 * this.grain * this.scale * Math.sqrt(64000 / (n * thin)); U.uScale.value = px; U.uPulseWidth.value = w.pulseWidth
  }
  lamp(at: THREE.Vector3, radius: number, gain: number) { const U = this.points?.material.uniforms; if (U) { U.uLamp.value.copy(at); U.uLampR.value = radius; U.uLampGain.value = gain } }
  /** share of the lit groups the lamp is touching */
  share(at: THREE.Vector3, radius: number) {
    if (!this.points) return 0
    const g = this.points.geometry, p = g.getAttribute('position').array, m = g.getAttribute('aMeta').array, l = this.object.worldToLocal(at.clone()), R = radius * 0.8 / this.scale; let all = 0, hit = 0
    for (let i = 0; i < m.length / 4; i += 9) { const k = m[i * 4]; if (k < 1 || k > 3) continue; all++; if (Math.hypot(p[i * 3] - l.x, p[i * 3 + 1] - l.y, p[i * 3 + 2] - l.z) < R) hit++ }
    return all ? hit / all : 0
  }
}
