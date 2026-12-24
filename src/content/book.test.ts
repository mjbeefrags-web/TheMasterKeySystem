import { describe, expect, it } from 'vitest'
import { ACTS, BOOK, FIXES, GLOSSARY, passages, search } from './book'
const parts = Object.values(import.meta.glob<Record<string, import('../ui/Chapter').ChapterData>>('../chapters/part*.tsx', { eager: true })).map(m => Object.values(m).find(x => x?.part)!)

const text = (p: number) => passages().filter(h => h.part === p).map(h => h.text).join(' ')
const refs = new Set(passages().map(h => `${h.part}:${h.ref}`))

describe('the book', () => {
  it('has unbroken numbering', () => Object.values(BOOK).forEach(p => {
    expect(p.lesson.map(l => l.n)).toEqual(p.lesson.map((_, i) => i + 1))
    expect(p.qa.map(q => q.n)).toEqual(Array.from({ length: 10 }, (_, i) => (p.part - 1) * 10 + i + 1))
  }))
  it('corrects only misprints that are really there', () => FIXES.forEach(f => expect(text(f.part), f.printed).toContain(f.printed)))
  it('names 24 parts', () => expect(ACTS.flatMap(a => a.parts)).toHaveLength(24))
  it('points the glossary at real passages', () => GLOSSARY.forEach(g => g.at.forEach(([p, r]) => expect(refs.has(`${p}:${r}`), `${g.term} ${p}${r}`).toBe(true))))
  it('finds words together and survives symbols', () => { expect(search('watchman gate').length).toBeGreaterThan(1); expect(search('(((')).toEqual([]); expect(search('zzzz')).toEqual([]) })
})
describe.each(parts)('part $part', c => {
  const n = BOOK[c.part].lesson.length
  it('leaves no paragraph out', () => {
    const seen = new Set(c.close.practice.paras)
    c.sections.forEach(s => { for (let i = s.range[0]; i <= s.range[1]; i++) seen.add(i); s.quote.forEach(q => { expect(q).toBeGreaterThanOrEqual(s.range[0]); expect(q).toBeLessThanOrEqual(s.range[1]) }) })
    expect([...seen].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i + 1))
  })
  it('explains all ten questions', () => BOOK[c.part].qa.forEach(q => expect(c.notes[q.n]).toBeTruthy()))
  it('gives each check one right answer and a reason for all', () => c.checks.forEach(k => { expect(k.options.filter(o => o.right)).toHaveLength(1); k.options.forEach(o => expect(o.why).toBeTruthy()) }))
})
/** Every quotation in our own prose must be in the book, word for word. */
it('quotes Haanel exactly', async () => {
  const flat = (s: string) => s.toLowerCase().replace(/[“”"]/g, '').replace(/[‘’]/g, "'").replace(/[.,;:?!]+$/, '').replace(/\s+/g, ' ').trim()
  const book = flat(Object.values(BOOK).map(p => text(p.part)).join(' '))
  const src = import.meta.glob('../chapters/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
  const odd = Object.entries(src).flatMap(([f, s]) => [...s.replace(/<\/?em>/g, '').matchAll(/“([^”]+)”/g)].map(m => m[1]).filter(q => q.split(' ').length > 3 && !book.includes(flat(q))).map(q => `${f}: ${q}`))
  // the only other long phrases in quotation marks are example thoughts we wrote, shown as thoughts
  const ours = ['I can find a way', 'It always goes wrong', 'You made one mistake', 'You learned a hard thing', 'Everyone is running', 'This work matters to me', 'Without this, people', 'That pain has lasted', 'say what, not how', 'I am having the thought', 'most of it, and more', 'people like us', 'I can do the next', 'I am perfect and', 'I must not think', 'I got through', 'My shop had to', 'I thought of my cousin', 'You are an authority', 'I was short with Ana', 'I am a terrible person', 'I should do something', 'I want to be rich', 'I tried it and it', 'I am not a brave', 'She did stop to', 'They all saw me', 'Ten millionaires all', 'It must be the power', 'We are not meant', '${at(k - 1)', 'just turn on the light', 'Show me the individual facts', 'We know … we know']
  expect(odd.filter(q => !ours.some(o => q.includes(o)))).toEqual([])
})
