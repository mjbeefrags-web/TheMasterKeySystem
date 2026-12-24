import * as THREE from 'three'
import type { V3 } from '../engine/types'
import { Swarm, clamp, lerp } from './Swarm'

export interface Frame { u: number; dt: number; t: number; still: boolean; breath: number; x: number; y: number; tall: number; p: Record<string, number>; ray: THREE.Ray }
/** in: -1 arriving, 0 here, 1 gone. held: 0..1 through the time it stays. */
export interface Phase { go: number; held: number; i: number; t: number; breath: number; tall: boolean; still: boolean; x: number; y: number }
export interface Key { u: number; pos: V3; look: V3; fov?: number; roll?: number }

/** A place with its own light, camera and way of holding words. `u` is how far through it you are. */
export abstract class World {
  scene = new THREE.Scene()
  /** drawn first and never seen, see Traced */
  before?: THREE.Scene; find?: THREE.Scene
  swarms: Record<string, Swarm> = {}
  bloom = { strength: 0.5, radius: 0.6, threshold: 0.55 }
  post = { grain: 0.035, vig: 0.7, bend: 0 }
  wash = { amount: 0, color: '#000000' }
  /** share of the usual sharpness; scenes traced per pixel ask for less */
  res = 1
  abstract keys: Key[]
  /** starting values of anything a reader can change */
  params: Record<string, number> = {}
  /** how fast each of them follows; default 1.6 */
  rate: Record<string, number> = {}
  /** where the camera is now, for shaders that light things by nearness */
  at = new THREE.Vector3()
  /** last word on the camera: ground to walk on, things a reader can lean out of */
  eye(_k: { pos: V3; look: V3 }, _f: Frame) {}
  /** values a lab can read back */
  out: Record<string, number> = {}
  abstract update(f: Frame): void
  abstract words(p: Phase): { transform: string; opacity: number; blur?: number; clip?: string }
  protected add(name: string, s: Swarm, at: V3) { this.swarms[name] = s; s.object.position.set(...at); this.scene.add(s.object); return s }
  dispose() { for (const s of [this.scene, this.before, this.find]) s?.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach(x => x.dispose()) }) }
}
/** Smooth travel through keys at uneven distances; speeds match across each key. */
export function travel(keys: Key[], x: number) {
  const n = keys.length; let i = 0; while (i < n - 2 && x > keys[i + 1].u) i++
  const a = keys[i], b = keys[Math.min(n - 1, i + 1)], z = keys[Math.max(0, i - 1)], c = keys[Math.min(n - 1, i + 2)], h = Math.max(1e-5, b.u - a.u), t = clamp((x - a.u) / h)
  const t2 = t * t, t3 = t2 * t
  const f = (get: (k: Key) => number) => {
    const va = get(a), vb = get(b), ma = z === a ? (vb - va) / h : (vb - get(z)) / Math.max(1e-5, b.u - z.u), mb = c === b ? (vb - va) / h : (get(c) - va) / Math.max(1e-5, c.u - a.u)
    return (2 * t3 - 3 * t2 + 1) * va + (t3 - 2 * t2 + t) * h * ma + (-2 * t3 + 3 * t2) * vb + (t3 - t2) * h * mb
  }
  return { pos: [0, 1, 2].map(k => f(q => q.pos[k])) as V3, look: [0, 1, 2].map(k => f(q => q.look[k])) as V3, fov: lerp(a.fov ?? 52, b.fov ?? 52, t * t * (3 - 2 * t)), roll: lerp(a.roll ?? 0, b.roll ?? 0, t * t * (3 - 2 * t)) }
}
