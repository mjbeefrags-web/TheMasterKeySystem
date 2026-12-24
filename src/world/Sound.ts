/** Each world has a sound, made here and not recorded. Off until it is asked for. */
interface Tone { root: number; chord: number[]; air: number; airHz: number; wave: number; bells: number[]; rate: number; soft: number }
const T = (root: number, chord: number[], air: number, airHz: number, wave: number, bells: number[], rate: number, soft = 700): Tone => ({ root, chord, air, airHz, wave, bells, rate, soft })
const PENTA = [0, 3, 5, 7, 10, 12, 15], MAJ = [0, 2, 4, 7, 9, 12, 16], FIFTH = [0, 7, 12, 19], LYD = [0, 2, 6, 7, 11, 14]
const TONES: Record<string, Tone> = {
  night: T(98, [0, 7, 15], .05, 500, .1, PENTA, .09), sea: T(65, [0, 7, 14], .16, 260, .5, FIFTH, .05, 420), body: T(55, [0, 7, 12], .06, 140, .3, FIFTH, .03, 380), mirrors: T(110, [0, 5, 14], .02, 2400, .1, [12, 17, 19, 24, 26], .16, 1100),
  house: T(130, [0, 4, 7], .03, 900, .1, MAJ, .12, 900), works: T(73, [0, 7, 10], .05, 320, .2, FIFTH, .22, 600), chart: T(87, [0, 7, 14, 18], .02, 1800, .1, LYD, .1, 1200), lattice: T(110, [0, 7, 12, 19], .01, 3000, .1, [12, 19, 24, 31], .2, 1500),
  soil: T(82, [0, 5, 12], .08, 300, .2, MAJ, .07, 500), tiles: T(123, [0, 7, 9], .05, 700, .2, MAJ, .14, 900), filings: T(61, [0, 1, 7], .06, 420, .3, FIFTH, .04, 480), beam: T(92, [0, 7, 12], .03, 800, .1, [12, 19], .04, 800),
  dunes: T(116, [0, 5, 9], .12, 640, .6, MAJ, .08, 900), scale: T(104, [0, 7, 11], .03, 1200, .1, LYD, .13, 1300), pond: T(98, [0, 4, 9], .1, 1500, .3, MAJ, .2, 900), clock: T(146, [0, 7, 12], .06, 900, .4, [0, 7, 12, 14, 19], .14, 1300),
  columns: T(110, [0, 7, 10], .08, 520, .5, PENTA, .06, 800), windows: T(98, [0, 3, 10], .04, 480, .2, PENTA, .1, 800), cave: T(49, [0, 7, 13], .07, 200, .4, FIFTH, .02, 300), vault: T(65, [0, 7, 12, 16], .05, 420, .3, FIFTH, .05, 900),
  ascent: T(87, [0, 7, 14, 16], .14, 760, .5, MAJ, .06, 1300), garden: T(103, [0, 5, 10], .06, 2600, .2, PENTA, .16, 800), lamps: T(116, [0, 4, 11], .09, 560, .4, MAJ, .1, 900), key: T(98, [0, 7, 12, 16], .05, 700, .3, MAJ, .1, 1100),
}
class Sound {
  on = false; private c?: AudioContext; private out?: GainNode; private room?: ConvolverNode; private now?: { stop: (t: number) => void }; private place = 'night'; private timer = 0
  toggle(v = !this.on) { this.on = v; if (v) { this.open(); void this.c!.resume(); this.out!.gain.setTargetAtTime(0.5, this.c!.currentTime, 1.2); this.start() } else if (this.c) { this.out!.gain.setTargetAtTime(0, this.c.currentTime, 0.4); clearTimeout(this.timer); this.now?.stop(1.5); this.now = undefined } return this.on }
  go(place: string) { if (place === this.place && this.now) return; this.place = place; if (this.on) this.start() }
  private open() {
    if (this.c) return
    const c = this.c = new AudioContext(), n = c.sampleRate * 4, b = c.createBuffer(2, n, c.sampleRate); this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(c.destination)
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6) }
    this.room = c.createConvolver(); this.room.buffer = b; const w = c.createGain(); w.gain.value = 0.5; this.room.connect(w).connect(this.out)
    document.addEventListener('visibilitychange', () => { if (this.on) void (document.hidden ? c.suspend() : c.resume()) })
  }
  private start() {
    const c = this.c!, t = TONES[this.place] ?? TONES.night, g = c.createGain(), stops: (AudioScheduledSourceNode)[] = []; this.now?.stop(4); clearTimeout(this.timer)
    g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, 2.2); g.connect(this.out!); const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = t.soft; low.connect(g); low.connect(this.room!)
    const osc = (f: number, to: AudioParam | AudioNode, amt: number, type: OscillatorType = 'sine') => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.value = amt; o.connect(a); a.connect(to as AudioNode); o.start(); stops.push(o) }
    t.chord.forEach((n, i) => { const f = t.root * 2 ** (n / 12); osc(f, low, 0.075 / (1 + i * 0.4), 'triangle'); osc(f * 1.003, low, 0.05 / (1 + i * 0.4)); osc(f * 0.5, low, i ? 0 : 0.09) })
    osc(0.1, low.frequency, t.soft * 0.35) // the same ten second breath as the light
    const len = c.sampleRate * 5, nb = c.createBuffer(1, len, c.sampleRate), d = nb.getChannelData(0); let q = 0; for (let i = 0; i < len; i++) { q = q * 0.97 + (Math.random() * 2 - 1) * 0.16; d[i] = q * Math.min(1, i / 4000, (len - i) / 4000) }
    const air = c.createBufferSource(), bp = c.createBiquadFilter(), ag = c.createGain(); air.buffer = nb; air.loop = true; bp.type = 'bandpass'; bp.frequency.value = t.airHz; bp.Q.value = 0.6; ag.gain.value = t.air * 2; air.connect(bp).connect(ag).connect(g); air.start(); stops.push(air); osc(0.1, ag.gain, t.air * 1.2 * t.wave); osc(0.037, bp.frequency, t.airHz * 0.3)
    const bell = () => { if (!this.on) return; if (Math.random() < 0.75) this.bell(t.root * 4 * 2 ** (t.bells[Math.floor(Math.random() * t.bells.length)] / 12), 0.03); this.timer = window.setTimeout(bell, 1000 / t.rate * (0.5 + Math.random())) }
    this.timer = window.setTimeout(bell, 2500)
    this.now = { stop: s => { g.gain.setTargetAtTime(0, c.currentTime, s / 3); setTimeout(() => { stops.forEach(o => { try { o.stop() } catch { /* already stopped */ } }); g.disconnect() }, s * 2000) } }
  }
  bell(f: number, v = 0.05) { const c = this.c; if (!c || !this.on) return; const a = c.createGain(), n = c.currentTime; a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(v, n + 0.02); a.gain.exponentialRampToValueAtTime(0.0001, n + 5); a.connect(this.out!); a.connect(this.room!); for (const [m, k] of [[1, 1], [2.01, .35], [3.02, .12]]) { const o = c.createOscillator(), b = c.createGain(); o.frequency.value = f * m; b.gain.value = k; o.connect(b).connect(a); o.start(); o.stop(n + 5.2) } }
  /** one quiet note as each phrase arrives, walking up and down this place's own scale and coming home at a full stop */
  phrase(stop: boolean) { if (!this.on) return; const t = TONES[this.place] ?? TONES.night, S = t.bells; this.walk = stop ? 0 : Math.max(0, Math.min(S.length - 1, this.walk + (Math.random() < 0.6 ? 1 : -1))); this.bell(t.root * 2 * 2 ** (S[this.walk] / 12), stop ? 0.03 : 0.016) }
  private walk = 0
  /** the end of a sitting */
  chime() { [1, 1.5, 2].forEach((k, i) => setTimeout(() => this.bell(264 * k, 0.09), i * 900)) }
}
export const sound = new Sound()
