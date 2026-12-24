import { describe, expect, it } from 'vitest'
import { BOOK } from '../content/book'
import { OPENINGS } from '../content/openings'
import { phrases } from './phrases'

const sources = import.meta.glob<string>('../chapters/part*.tsx', { eager: true, query: '?raw', import: 'default' })
const every = Object.values(BOOK).flatMap(p => [...p.intro, ...p.lesson.map(l => l.text)])
const cut = (t: string, most = 30) => { const w = t.split(/\s+/); let i = 0; return phrases(w, most).map(n => w.slice(i, i += n).join(' ')) }

describe('reading along', () => {
  it('keeps every word of the book, in order', () => { for (const t of every) expect(cut(t).join(' ')).toBe(t.split(/\s+/).join(' ')) })
  it('keeps lines short enough to take in at one look', () => { for (const t of every) for (const l of cut(t)) if (l.includes(' ')) expect(l.length).toBeLessThanOrEqual(30) })
  it('almost never leaves an article hanging', () => { const all = every.flatMap(t => cut(t)); expect(all.filter(l => /\b(a|an|the)$/.test(l)).length / all.length).toBeLessThan(0.002) })
  it('shows the parts’ own first lines on the cover', () => { expect(OPENINGS).toHaveLength(24); Object.keys(sources).sort().forEach((k, i) => expect(sources[k]).toContain(OPENINGS[i].replace(/'/g, "\\'"))) })
})
