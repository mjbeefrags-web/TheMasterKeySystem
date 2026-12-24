import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import type { V3 } from '../engine/types'
import { Reader } from '../read/Reader'
import { sound } from './Sound'
import { POST_FRAG, POST_VERT } from './glsl'
import { clamp, col, near, smooth, u as uni, type Look } from './Swarm'
import { travel, type World } from './World'

export type Place = string
const FILES = import.meta.glob<{ default: new (high: boolean) => World }>(['./night.ts', './sea.ts', './body.ts', './places/*.ts'])
const LOAD = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k.split('/').pop()!.slice(0, -3), f])) as Record<Place, () => Promise<{ default: new (high: boolean) => World }>>
/** One slow breath: four seconds in, six out. */
const breathing = (t: number) => { const p = (t / 10) % 1; return p < 0.4 ? smooth(0, 0.4, p) : 1 - smooth(0.4, 1, p) }

interface Beat { el: HTMLElement; words: HTMLElement; at: number; top: number; hold: number; lift: number; wait: boolean; read: number; reader?: Reader; held?: (q: number) => void; secs?: number }

/** Scroll is distance. One number moves the camera, the words and the world. */
export class Engine {
  ok = false; still = false; covered = false
  world: World | null = null
  /** where we are, smoothed */
  u = 0
  private renderer!: THREE.WebGLRenderer; private composer!: EffectComposer; private pass!: RenderPass; private bloom!: UnrealBloomPass; private final!: ShaderPass
  private camera = new THREE.PerspectiveCamera(52, 1, 0.1, 900)
  private worker?: Worker; private name: Place | '' = ''; private ticket = 0
  private beats: Beat[] = []; private s = 0; private fixed: number | null = null
  private asked: Record<string, number> = {}; private want: Record<string, number> = {}; private p: Record<string, number> = {}
  private labels = new Map<HTMLElement, { at: V3; of: string }>()
  private ptr = { x: 0, y: 0, sx: 0, sy: 0 }; private raf = 0; private last = 0; private t = 0
  private ratio = 1.5; private thin = 1; private frames = 0; private slow = 0; private strikes = 0; private veil = 1; private ready = false
  private settled = 0; private climb = false; private easy = 0; private busy = 0; private high = true; private looks = new Map<string, Look>()
  onWorld?: (ready: boolean) => void; onCrawl?: () => void
  /** the journey moving by itself; it waits wherever there is something to do */
  drift: 'off' | 'on' | 'wait' = 'off'; onDrift?: (d: 'off' | 'on' | 'wait') => void; private carry = 0; private waited: Beat | null = null
  sitting = false; breath = 0; private hush = 0
  /** share of the usual reading pace when the journey carries you */
  pace = 1; private glow = 0; private lit = 0; private focus = 0; private reading = false; private lastLit = 0
  private watchers = new Set<(u: number) => void>()

  constructor(private canvas: HTMLCanvasElement) {
    if (!document.createElement('canvas').getContext('webgl2')) return
    try { this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }) } catch { return }
    this.ok = true
    const g = this.renderer.getContext(), info = g.getExtension('WEBGL_debug_renderer_info'), chip = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER))
    const drawnByCpu = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(chip), modest = drawnByCpu || /intel|uhd|iris|mali|adreno|powervr|radeon\(tm\) graphics|vega \d+ /i.test(chip) && !/\barc\b/i.test(chip)
    this.climb = modest && !drawnByCpu && !matchMedia('(pointer: coarse)').matches
    this.high = !modest && !matchMedia('(pointer: coarse)').matches && (navigator.hardwareConcurrency || 4) >= 8
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace // colours are already display colours
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: this.high ? 4 : 0 }))
    this.pass = new RenderPass(new THREE.Scene(), this.camera); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.5, 0.6, 0.55)
    this.final = new ShaderPass(new THREE.ShaderMaterial({ vertexShader: POST_VERT, fragmentShader: POST_FRAG, uniforms: { tDiffuse: uni(null), uTime: uni(0), uWash: uni(1), uWashCol: uni(col('#000000')), uGrain: uni(0.03), uVig: uni(0.7), uBend: uni(0), uBreath: uni(0) } }))
    this.composer.addPass(this.pass); this.composer.addPass(this.bloom); this.composer.addPass(this.final)
    this.worker = new Worker(new URL('../engine/forms.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = e => { const { name, pos, alt, meta } = e.data; Object.values(this.world?.swarms ?? {}).forEach(s => { if (s.form === name && !s.points) s.fill({ pos, alt, meta }) }); this.stir() }
    this.ratio = Math.min(devicePixelRatio || 1, drawnByCpu ? 0.5 : this.high ? 1.75 : this.climb ? 0.55 : 1.4); this.resize()
    addEventListener('resize', this.resize); for (const e of ['scroll', 'pointermove', 'pointerdown', 'keydown', 'input', 'click']) addEventListener(e, () => this.frozen && /scroll|move|key/.test(e) ? this.wake() : this.stir(), { passive: true }); addEventListener('pointermove', e => { this.ptr.x = e.clientX / innerWidth * 2 - 1; this.ptr.y = 1 - e.clientY / innerHeight * 2 }, { passive: true })
    const stop = () => { if (this.drift === 'on') this.setDrift('off') }
    addEventListener('wheel', stop, { passive: true }); addEventListener('touchmove', stop, { passive: true }); addEventListener('keydown', this.keys); addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End', 'Tab'].includes(e.key)) stop() })
    document.addEventListener('visibilitychange', this.wake); this.wake()
  }
  async load(name: Place) {
    if (!this.ok) return
    const mine = ++this.ticket
    if (name === this.name && this.world) { this.blink(); this.onWorld?.(true); return }
    this.veil = 1; this.ready = false; this.onWorld?.(false)
    const { default: Make } = await LOAD[name](); if (mine !== this.ticket) return
    this.world?.dispose(); this.name = name
    const w = this.world = new Make(this.high); this.pass.scene = w.scene; this.want = { ...w.params, ...this.asked }; this.p = { ...this.want }; this.looks.forEach((l, k) => w.swarms[k]?.show(l))
    new Set(Object.values(w.swarms).map(s => s.form)).forEach(f => this.worker!.postMessage({ name: f, n: f === 'grove' ? (this.high ? 90000 : 34000) : this.high ? 46000 : 20000 }))
    this.s = scrollY; this.measure(); this.u = this.where(scrollY); this.resize()
    await Promise.all([w.scene, w.before, w.find].map(s => s && this.renderer.compileAsync(s, this.camera))).catch(() => {}); if (mine !== this.ticket) return
    this.ready = true; this.settled = performance.now() + 900; this.onWorld?.(true); this.stir()
  }
  /** Values a reader changes by hand: the mood of the land, the height of the cloud. */
  set(v: Record<string, number>) { Object.assign(this.asked, v); Object.assign(this.want, v); this.stir() }
  look(swarm: string, l: Look) { this.looks.set(swarm, l); this.world?.swarms[swarm]?.show(l); this.stir() }
  value(k: string) { return this.p[k] ?? 0 }
  setStill(v: boolean) { this.still = v; this.stir() }
  /** The machine cannot keep up with this place: hold the picture between passages, and give all its time to the words. */
  frozen = false; private drawn = NaN; private index = 0
  freeze(v: boolean) { if (this.frozen === v) return; this.frozen = v; this.settled = performance.now() + 900; this.stir() }
  /** The words changed form, so the page changed length: go back to the passage you were on. */
  resume() { const b = this.beats.length ? (this.measure(), this.beats[Math.min(this.index, this.beats.length - 1)]) : undefined; if (!b || !this.index) return; this.snap = true; scrollTo({ top: this.spot(b.el), behavior: 'instant' }) }
  setDrift(d: 'off' | 'on' | 'wait') { if (d === 'on') this.carry = scrollY; this.drift = d; document.documentElement.classList.toggle('carried', d === 'on'); this.onDrift?.(d); this.wake() }
  setSitting(v: boolean) { this.sitting = v; document.documentElement.classList.toggle('sitting', v) }
  private carryOn(dt: number) {
    if (this.drift !== 'on') return
    const B = this.beats, y = this.carry; let i = B.findIndex(b => y < b.top + b.hold); if (i < 0) i = B.length - 1; const b = B[i], q = (y - b.top) / b.hold
    if (b.wait && q > 0.42 && this.waited !== b) { this.waited = b; this.setDrift('wait'); return }
    if (i === B.length - 1 && q > 0.5) { this.setDrift('off'); return }
    const prev = B[i - 1], v = q >= 0 ? b.hold / b.read * this.pace : (b.top - (prev ? prev.top + prev.hold : 0)) / (/title|open/.test(b.el.className) ? 5 : 3.4)
    this.carry += v * dt; scrollTo({ top: this.carry, behavior: 'instant' })
  }
  setCovered(v: boolean) { this.covered = v; this.wake() }
  hold(u: number | null) { this.fixed = u }
  label(el: HTMLElement, at: V3, of: string) { this.labels.set(el, { at, of }); return () => { this.labels.delete(el) } }
  watch(f: (u: number) => void) { this.watchers.add(f); return () => { this.watchers.delete(f) } }

  /** scroll position for a place in the world; used while building */
  goTo(u: number) { this.measure(); const B = this.beats, mid = (b: Beat) => b.top + b.hold * 0.5; let i = B.findIndex(b => b.at >= u); if (i < 0) i = B.length - 1; const b = B[i], a = B[Math.max(0, i - 1)]; const t = b.at === a.at ? 1 : clamp((u - a.at) / (b.at - a.at)); this.blink(); scrollTo({ top: mid(a) + (mid(b) - mid(a)) * t, behavior: 'instant' }) }

  // ---- words
  beat(el: HTMLElement, at: number, lift = 0, held?: (q: number) => void, secs?: number) { const b: Beat = { el, words: el.querySelector('.words') as HTMLElement, at, top: 0, hold: 1, lift, wait: /try|ask-/.test(el.className), read: 5, held, secs }; if (el.querySelector('.along')) b.reader = new Reader(el); this.beats.push(b); this.dirty = true; return () => { this.beats = this.beats.filter(x => x !== b); this.dirty = true } }
  private edge(b: Beat) { return Math.min(0.24, 200 / b.hold) }
  /** the stretch of a beat in which its words are read */
  private span(b: Beat) { const e = this.edge(b); return [e * 0.55, 1 - e * 1.15] }
  /** One key, one phrase; the space bar, one sentence. Between passages the page moves as it always does, but never past words you have not seen. */
  private keys = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' && !e.shiftKey ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === ' ' ? -1 : 0
    if (!dir || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || this.covered || this.still || (e.target as HTMLElement).closest?.('input, textarea, select, button, a, summary, dialog') && !(e.key !== ' ' && (e.target as HTMLElement).closest('a, button, summary'))) return
    const y = scrollY, big = !e.key.startsWith('Arrow'), b = this.beats.find(b => b.reader?.total && y >= b.top && y <= b.top + b.hold)
    if (b) { const [p, q] = this.span(b), to = b.reader!.step(((y - b.top) / b.hold - p) / (q - p), dir, big); if (to !== null) { e.preventDefault(); scrollTo({ top: b.top + (p + to * (q - p)) * b.hold, behavior: 'instant' }); return } }
    const jump = dir * innerHeight * (big ? 0.7 : 0.12), next = dir > 0 ? this.beats.find(b => b.reader?.total && b.top + b.hold * this.span(b)[0] > y + 2) : undefined, start = next ? next.top + next.hold * this.span(next)[0] + 4 : Infinity
    e.preventDefault(); scrollTo({ top: Math.min(y + jump, start), behavior: 'instant' })
  }
  private dirty = true; private rise = 0; private riseTo = 0; private snap = false
  /** close the eyes for a moment, and open them somewhere else */
  blink() { if (!this.frozen) this.veil = 1; this.snap = true }
  measure() { this.dirty = false; for (const b of this.beats) if (b.reader) { b.reader.measure(); b.el.style.setProperty('--hold', `${Math.round(b.reader.total + 330)}px`) } for (const b of this.beats) { b.words.style.top = `${Math.min(0, innerHeight - b.words.offsetHeight)}px`; b.top = b.el.offsetTop; b.hold = Math.max(1, b.el.offsetHeight - innerHeight); b.read = b.secs ?? 2.4 + (b.words.textContent ?? '').split(' ').length / 3.1 } this.beats.sort((a, b) => a.top - b.top) }
  /** scroll position at which a beat is fully here */
  spot(el: HTMLElement) { this.measure(); const b = this.beats.find(x => x.el === el); return b ? b.top + b.hold * (b.reader ? this.span(b)[0] + 0.004 : 0.5) : 0 }
  private where(y: number) {
    if (this.fixed !== null) return this.fixed
    const B = this.beats; if (!B.length) return 0
    const mid = (b: Beat) => b.top + b.hold * 0.5
    if (y <= mid(B[0])) return B[0].at
    for (let i = 0; i < B.length - 1; i++) { const a = mid(B[i]), b = mid(B[i + 1]); if (y < b) { if (this.still || this.frozen) return y < B[i + 1].top ? B[i].at : B[i + 1].at; return B[i].at + (B[i + 1].at - B[i].at) * (y - a) / (b - a) } }
    return B[B.length - 1].at
  }
  private placeWords() {
    const w = this.world, y = scrollY, tall = innerWidth < 860; this.reading = false
    this.beats.forEach((b, i) => {
      if (y >= b.top - innerHeight / 2) this.index = i
      const q = (this.s - b.top) / b.hold, far = q < -0.6 || q > 1.6
      if (far) { if (b.words.style.opacity !== '0') { b.words.style.opacity = '0'; b.words.classList.remove('here') } return }
      const last = i === this.beats.length - 1, first = i === 0, edge = this.edge(b)
      const go = !first && q < edge ? -clamp((edge - q) / edge) : !last && q > 1 - edge ? clamp((q - 1 + edge) / edge) : 0
      const pin = y < b.top ? b.top - y : y > b.top + b.hold && !last ? b.top + b.hold - y : 0 // undo the page's own movement
      const st = w && this.ok ? w.words({ go, held: clamp(q), i, t: this.t, tall, still: this.still, breath: this.breath, x: this.ptr.sx, y: this.ptr.sy }) : { transform: '', opacity: 1 }
      const o = (this.still ? 1 - Math.abs(go) : st.opacity) * (1 - this.hush)
      b.words.style.opacity = o.toFixed(3); b.words.style.transform = `translate3d(0,${(-pin).toFixed(1)}px,0) ${this.still ? '' : st.transform}`; b.words.style.filter = !this.still && st.blur && st.blur > 0.2 ? `blur(${st.blur.toFixed(1)}px)` : ''
      b.words.style.clipPath = this.still || !('clip' in st) ? '' : (st.clip ?? '')
      b.words.classList.toggle('here', Math.abs(go) < 0.6); b.held?.(q)
      if (b.reader) { const [p, z] = this.span(b), lit = b.reader.show((q - p) / (z - p), this.name); if (Math.abs(go) < 0.6 && q > p && q < z) this.reading = true; if (lit) this.phrase(lit.stop) }
      if (Math.abs(go) < 0.6) this.riseTo = b.lift * (tall && b.lift ? 1.5 : 1)
    })
  }

  /** A phrase has come alight: the place answers, softly and never faster than a slow pulse. */
  private phrase(stop: boolean) { const n = performance.now(); if (n - this.lastLit < 900) return; this.lastLit = n; this.lit = stop ? 1 : 0.6; sound.phrase(stop) }

  private resize = () => {
    if (!this.ok) return
    const w = innerWidth, h = this.canvas.clientHeight || innerHeight
    const r = this.ratio * (this.world?.res ?? 1); this.renderer.setPixelRatio(r); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(r); this.composer.setSize(w, h); this.camera.aspect = w / h; this.dirty = true; this.stir()
  }
  wake = () => { if (!this.raf && this.ok && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick) } }
  /** Keep it smooth on slow machines: fewer pixels first, then fewer sparks, and if even that crawls, pictures that stand still. */
  private speed(raw: number) {
    if (raw > 1.5 || !this.ready || this.still || this.frozen || performance.now() < this.settled) return
    this.slow += raw; if (++this.frames < 90 && this.slow < 1.5) return
    const avg = this.slow / this.frames; this.slow = 0; this.frames = 0; this.strikes = avg > 0.036 ? 2 : avg > 0.022 ? this.strikes + 1 : 0
    this.easy = avg < 0.0172 ? this.easy + 1 : 0
    if (this.climb && this.easy > 1) { this.easy = 0; this.ratio = Math.min(0.9, this.ratio * 1.28); if (this.ratio === 0.9) this.climb = false; this.settled = performance.now() + 300; this.resize() } // room to spare: sharper, until it costs something
    if (this.strikes < 2) return; this.strikes = 0; this.climb = false; this.settled = performance.now() + 300
    if (this.ratio > 0.4) { this.ratio = Math.max(0.4, this.ratio * (avg > 0.06 ? 0.6 : avg > 0.036 ? 0.75 : 0.85)); this.resize() }
    else if (this.thin > 0.4) this.thin = Math.max(0.4, this.thin * 0.6)
    else if (avg > 0.11) { this.onCrawl?.(); this.onCrawl = undefined }
  }
  /** Something changed: in still mode the picture is only drawn again when it has to be. */
  private stir = () => { this.busy = performance.now() + 2500; this.wake() }
  private tick = (now: number) => {
    this.raf = 0; if (document.hidden) return
    const raw = (now - this.last) / 1000, dt = Math.min(0.05, raw); this.last = now
    if (this.covered) return
    if (this.dirty) this.measure()
    if (!this.still) this.t += dt
    this.breath = this.still ? 0.5 : breathing(this.t); this.hush = near(this.hush, this.sitting ? 1 : 0, this.still ? 1e3 : 1.2, dt); this.carryOn(dt)
    if (this.snap) { this.snap = false; this.s = scrollY; this.u = this.where(scrollY) }
    this.s = this.still || Math.abs(scrollY - this.s) > innerHeight * 6 ? scrollY : near(this.s, scrollY, 7, Math.min(0.25, raw))
    this.u = near(this.u, this.where(this.s), this.still || this.frozen ? 1e3 : 5, dt)
    this.placeWords(); this.watchers.forEach(f => f(this.u))
    const w = this.world; if (w && (this.still ? now < this.busy : !this.frozen || now < this.busy || Math.abs(this.u - this.drawn) > 1e-4)) { this.drawn = this.u; this.speed(raw); this.draw(w, dt) }
    this.raf ||= requestAnimationFrame(this.tick) // a resize above may have asked for the next frame already; never run two loops
  }
  private ray = new THREE.Raycaster()
  private draw(w: World, dt: number) {
    const P = this.ptr, C = this.camera, h = this.canvas.clientHeight || innerHeight, tall = innerHeight / innerWidth
    P.sx = near(P.sx, P.x, 4, dt); P.sy = near(P.sy, P.y, 4, dt)
    for (const k in this.want) this.p[k] = near(this.p[k] ?? this.want[k], this.want[k], this.still ? 1e3 : w.rate[k] ?? 1.6, dt)
    const k = travel(w.keys, this.u), sway = this.still ? 0 : 1, frame = { u: this.u, dt, t: this.t, still: this.still || this.frozen, breath: this.breath, x: P.sx, y: P.sy, tall, p: this.p, ray: this.ray.ray }
    w.eye(k, frame); w.at.set(...k.pos)
    const bob = this.still ? 0 : (this.breath - 0.5) * (0.05 + 0.1 * this.hush); C.position.set(k.pos[0], k.pos[1] + bob, k.pos[2]); C.up.set(0, 1, 0); C.lookAt(...k.look)
    C.rotateY(-P.sx * 0.045 * sway); C.rotateX(P.sy * 0.03 * sway); C.rotateZ(k.roll)
    C.fov = k.fov + (tall > 1 ? 14 * Math.min(1, tall - 1) : 0); const wide = this.canvas.clientWidth || innerWidth; this.rise = near(this.rise, this.fixed === null ? this.riseTo : 0, this.still ? 1e3 : 2.5, dt); C.setViewOffset(wide, h, 0, h * this.rise, wide, h); C.updateMatrixWorld()
    this.ray.setFromCamera(new THREE.Vector2(P.sx, P.sy), C)
    w.update(frame)
    const px = h * this.ratio * w.res / (2 * Math.tan(C.fov * Math.PI / 360)); for (const s of Object.values(w.swarms)) s.update(dt, this.t, px, this.thin, this.still)
    C.updateMatrixWorld()
    this.veil = near(this.veil, this.ready ? 0 : 1, this.ready ? 1.1 : 6, dt)
    const U = this.final.uniforms; U.uTime.value = this.t; U.uWash.value = Math.max(w.wash.amount, this.veil < 0.004 ? 0 : this.veil); (U.uWashCol.value as THREE.Vector3).copy(col(w.wash.color)); U.uGrain.value = w.post.grain; U.uVig.value = w.post.vig; U.uBend.value = this.still ? 0 : w.post.bend; U.uBreath.value = (this.breath - 0.5) * (0.07 + 0.14 * this.hush)
    this.lit = near(this.lit, 0, 1.3, dt); this.glow = near(this.glow, this.still ? 0 : this.lit, 3, dt); this.focus = near(this.focus, this.reading && !this.still ? 1 : 0, 1.4, dt); U.uVig.value += this.focus * 0.16
    this.bloom.strength = w.bloom.strength * (1 + this.glow * 0.22); this.bloom.radius = w.bloom.radius; this.bloom.threshold = w.bloom.threshold
    this.composer.render(dt); this.placeLabels(w, h)
  }
  private placeLabels(w: World, h: number) {
    const v = new THREE.Vector3(), floor = this.labels.size && innerWidth < 860 ? (document.querySelector('.here .lab')?.getBoundingClientRect().top ?? h) - 14 : h // on a phone the controls lie under the picture
    for (const [el, l] of this.labels) {
      const o = w.swarms[l.of]?.object; if (!o) continue
      v.set(...l.at).applyMatrix4(o.matrixWorld).project(this.camera); const on = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && (1 - v.y) / 2 * h < floor
      el.style.transform = `translate3d(${Math.min((v.x + 1) / 2 * innerWidth, innerWidth - el.offsetWidth - 14).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px, 0)`; el.style.visibility = on ? '' : 'hidden'
    }
  }
}
let engine: Engine | null = null
export const getEngine = () => engine
export const openEngine = (c: HTMLCanvasElement) => { engine ??= new Engine(c); if (import.meta.env.DEV || location.search === '?measure') (window as unknown as { engine: Engine }).engine = engine; return engine }
