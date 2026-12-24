import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { BOOK } from '../content/book'

vi.stubGlobal('innerWidth', 1280)
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }))
const { Along, Flow } = await import('./Along')
const { haanel } = await import('../ui/voice')
const parts = import.meta.glob<Record<string, any>>('../chapters/part*.tsx', { eager: true })
const say = (n: ReactNode, on: boolean) => renderToStaticMarkup(<Flow.Provider value={on}><Along>{n}</Along></Flow.Provider>).replace(/<\/p>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

it('says exactly the same words read along as on the page', () => {
  let n = 0
  const same = (x: ReactNode) => { n++; const plain = say(x, false); expect(plain.length).toBeGreaterThan(3); expect(say(x, true)).toBe(plain) }
  for (const c of Object.values(parts).map(m => Object.values(m).find(x => x?.part))) {
    same(c.letterAfter); same(<p>{c.close.idea}</p>)
    for (const s of c.sections) { same(s.body); if (s.known) same(s.known) }
  }
  for (const p of Object.values(BOOK)) for (const t of [...p.intro, ...p.lesson.map(l => l.text)]) same(<p>{haanel(p.part, t)}</p>)
  expect(n).toBeGreaterThan(900)
})
