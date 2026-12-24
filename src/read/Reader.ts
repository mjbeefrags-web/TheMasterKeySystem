import { clamp, smooth } from '../world/Swarm'
import { MANNERS, type Manner } from './manner'

interface Line { el: HTMLElement; words: HTMLElement[]; start: number; len: number; mid: number; shown: string; lit: number; stop: boolean }
interface Block { el: HTMLElement; roll: HTMLElement; lines: Line[]; eye: number }
/** How far you scroll for a phrase: about one turn of a mouse wheel, a little more at a full stop. */
const reach = (t: string) => 30 + t.length * 1.45 + (/[.?!][”’]*$/.test(t) ? 34 : /[,;:]$/.test(t) ? 10 : 0)

/** Leads the eye through the words of one beat. */
export class Reader {
  blocks: Block[]; total = 0; at = -1
  constructor(root: HTMLElement) {
    let start = 0
    this.blocks = [...root.querySelectorAll<HTMLElement>('.along')].map(el => ({
      el, roll: el.firstElementChild as HTMLElement, eye: 0, lines: [...el.querySelectorAll<HTMLElement>('.phrase')].map(p => {
        const t = (p.textContent ?? '').trim(), len = reach(t), l = { el: p, words: [...p.querySelectorAll<HTMLElement>('.w')], start, len, mid: 0, shown: '', lit: -1, stop: /[.?!][”’]*$/.test(t) }; start += len; return l
      }),
    })); this.total = start
  }
  measure() {
    const room = innerHeight * (innerWidth < 860 ? 0.4 : 0.44)
    for (const b of this.blocks) {
      const tall = b.lines[0]?.el.offsetHeight ?? 0, h = Math.min(room, b.roll.offsetHeight + tall * 1.2); b.el.style.height = `${h.toFixed(0)}px`; b.eye = Math.min(h * 0.42, tall * 2.4)
      for (const l of b.lines) l.mid = l.el.offsetTop + l.el.offsetHeight / 2
      b.el.style.setProperty('--eye', `${b.eye.toFixed(0)}px`)
    }
  }
  /** Phrase boundaries as shares of the whole, for stepping from the keyboard. */
  step(share: number, dir: 1 | -1, sentence: boolean) {
    const x = share * this.total, L = this.blocks.flatMap(b => b.lines), starts = L.filter((_, i) => !sentence || !i || L[i - 1].stop).map(l => l.start + Math.min(6, l.len * 0.1))
    const to = dir > 0 ? starts.find(s => s > x + 3) : starts.filter(s => s < x - 12).pop()
    return to === undefined ? null : to / this.total
  }
  /** share: 0..1 through all the words. Returns the phrase just reached, when it is a new one. */
  show(share: number, place: string): { stop: boolean } | null {
    const x = clamp(share, 0, 0.9999) * this.total, m = MANNERS[place] ?? MANNERS.night; let n = 0, now: Line | null = null, count = -1
    for (const b of this.blocks) {
      if (!b.lines.length) continue
      const first = b.lines[0], last = b.lines[b.lines.length - 1]
      let c = b.lines.findIndex(l => x < l.start + l.len); if (c < 0) c = b.lines.length - 1
      const cur = b.lines[c], f = clamp((x - cur.start) / cur.len), next = b.lines[c + 1], go = smooth(0.7, 1, f)
      const y = cur.mid + (next ? (next.mid - cur.mid) * go : 0), here = x >= first.start && x < last.start + last.len, before = x < first.start
      b.roll.style.transform = `translate3d(0,${(b.eye - y).toFixed(1)}px,0)`; b.el.style.setProperty('--glow', here ? '1' : '0')
      if (here) { now = cur; count = n + c }
      b.lines.forEach((l, i) => this.line(l, i - c - (next ? go : 0), i === c && here ? f : i < c || (!here && !before) ? 1 : 0, i, m, y - l.mid > b.eye - l.el.offsetHeight * 0.35, b.eye + l.mid - y > b.el.offsetHeight + 4))
      n += b.lines.length
    }
    if (count === this.at) return null
    const fresh = count > this.at && this.at >= 0; this.at = count; return fresh && now ? { stop: now.stop } : null
  }
  /** d: lines still to come (positive) or already read (negative). f: how much of this one is lit. */
  private line(l: Line, d: number, f: number, i: number, m: Manner, above: boolean, below: boolean) {
    const s = i % 2 ? -1 : 1, far = clamp((d - 1.1) / 2.6)
    const o = above || below ? 0 : f > 0 && f < 1 ? 1 : f >= 1 ? (d > -0.98 ? 1 : 0.7) * (1 - clamp((-d - 1) / 1.7)) : 1 - far
    const shown = o < 0.02 ? 'off' : `${o.toFixed(2)}|${far > 0.01 ? m.line(far, s) : ''}`
    if (shown !== l.shown) { l.shown = shown; if (shown === 'off') { l.el.style.opacity = '0'; l.el.style.transform = ''; return } const [a, t] = shown.split('|'); l.el.style.opacity = a; l.el.style.transform = t }
    if (o < 0.02 || f === l.lit) return
    l.lit = f; const n = l.words.length
    for (let j = 0; j < n; j++) { const k = f >= 1 ? 1 : f <= 0 ? 0 : clamp((f / 0.72 * (n + 1.2) - j) / 2.2), e = 4 * k * (1 - k), w = l.words[j].style; w.opacity = (0.5 + 0.5 * k).toFixed(2); w.transform = e > 0.01 ? m.word(e, j % 2 ? -1 : 1) : '' }
  }
}
