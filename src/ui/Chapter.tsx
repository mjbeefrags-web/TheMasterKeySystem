import { useCallback, useEffect, useRef, useState, type FC, type ReactNode } from 'react'
import { BOOK, WORDS } from '../content/book'
import type { Label } from '../engine/types'
import { save, toggle, useSaved } from '../store'
import { getEngine, type Place } from '../world/Engine'
import type { Look } from '../world/Swarm'
import { Along } from '../read/Along'
import { Beat } from './Beat'
import { sound } from '../world/Sound'
import { useAnchor, useCentred } from './hooks'
import { openPanel } from './panels-state'
import { Practice } from './Practice'
import { Questions, type Check } from './Questions'
import { Deeper, haanel, KnownNow, Passage, ToBook } from './voice'

/** What a lab changes: the figure in front of you, and the world around you. */
export type Patch = Look & { labels?: Label[]; world?: Record<string, number> }
export type Lab = FC<{ show: (p: Patch) => void; active: boolean }>
export interface SectionData { id: string; title: string; range: [number, number]; quote: number[]; swarm: string; body: ReactNode; Lab: Lab; known?: ReactNode; deeper?: ReactNode
  /** do it first and read his words afterwards */
  first?: boolean }
export interface ChapterData {
  part: number; title: string; place: Place; theme: Record<string, string>
  opening: string
  letterAfter: ReactNode
  sections: SectionData[]
  lamps: string; notes: Record<number, string>; checks: Check[]
  close: { idea: string; principles: { text: string; ref: number }[]; practice: { paras: number[]; minutes: number[]; tip: string }; reflect: string }
  passage: { lines: string[]; next?: ReactNode }
  /** where the place is bright enough that the bar must be dark */
  bright?: (u: number) => boolean
}

function Anchored({ label, of }: { label: Label; of: string }) { return <span ref={useAnchor(label.at, of)} className="anchor"><i />{label.text}</span> }

/** Long introductions are split where Haanel ends a sentence, never inside one. */
function pages(paras: string[], most = 78) {
  const out: string[] = []
  for (const p of paras) {
    let now = ''
    for (const s of p.match(/[^.?!]+[.?!]+["”']*\s*|[^.?!]+$/g) ?? [p]) { if (now && (now + s).split(' ').length > most) { out.push(now.trim()); now = '' } now += s }
    if (now.trim()) { if (now.split(' ').length < 14 && out.length) out[out.length - 1] += `\n${now.trim()}`; else out.push(now.trim()) }
  }
  return out
}
function Letter({ c }: { c: ChapterData }) {
  const P = pages(BOOK[c.part].intro), n = P.length + 1, end = c.place === 'body' ? 0.5 : 0.75
  return <section className="letter" id="letter" aria-labelledby="letter-h">
    {P.map((t, i) => <Beat key={i} at={1 + i / n * end} gap={i ? 30 : 70} kind={`quote q-${i % 4} ${i ? '' : 'first'}`}>
      {i === 0 && <h2 id="letter-h">Haanel introduces Part {WORDS[c.part]}</h2>}
      <Along className="haanel">{t.split('\n').map((x, k) => <p key={k}>{haanel(c.part, x)}</p>)}</Along></Beat>)}
    <Beat at={1 + end} kind="guide q-1"><Along>{c.letterAfter}</Along></Beat>
  </section>
}
function Section({ c, s, base }: { c: ChapterData; s: SectionData; base: number }) {
  const ref = useRef<HTMLElement>(null), on = useCentred(ref), L = s.Lab
  const [{ labels, world, ...look }, set] = useState<Patch>({}), show = useCallback((p: Patch) => set(p), []), key = JSON.stringify([look, world])
  useEffect(() => { if (!on) return; const [l, w] = JSON.parse(key) as [Look, Record<string, number> | null], e = getEngine(); e?.look(s.swarm, l); if (w) e?.set(w) }, [on, key, s.swarm])
  useEffect(() => { if (on) save({ last: { part: c.part, section: s.id } }) }, [on, c.part, s.id])
  const title = <h2 id={`${s.id}-h`}>{s.title}</h2>
  const lab = (at: number) => <Beat at={at} hold={110} lift={c.place === 'body' ? 0.02 : c.place === 'sea' ? 0.19 : 0.15} kind="try"><div className="lab"><L show={show} active={on} /></div></Beat>
  const after = (at: number) => <Beat at={at} hold={70} kind="after">{s.known && <KnownNow>{s.known}</KnownNow>}<div>{s.deeper && <Deeper>{s.deeper}</Deeper>}<ToBook part={c.part} from={s.range[0]} to={s.range[1]} /></div></Beat>
  let inner: ReactNode
  // one wall holds about a hundred words; the rest waits further along
  const walls = s.quote.reduce<number[][]>((a, q) => { const n = (k: number) => BOOK[c.part].lesson[k - 1].text.split(' ').length, last = a[a.length - 1]; if (last && last.reduce((t, k) => t + n(k), 0) + n(q) <= 105) last.push(q); else a.push([q]); return a }, [])
  if (c.place === 'body') inner = <>
    <Beat at={base} hold={26} gap={110} kind="title">{title}</Beat>
    {walls.map((q, i) => <Beat key={q[0]} at={base + 0.16 + i * 0.12} hold={90} kind={i < walls.length - 1 ? `quote q-${i}` : 'walls'}><Passage part={c.part} paras={q} />{i === walls.length - 1 && <div className="guide"><Along>{s.body}</Along></div>}</Beat>)}
    {lab(base + 0.5)}{after(base + 0.62)}</>
  else {
    const n = s.quote.length + 1, at = (i: number) => base + i / (n + 1) * 0.43, Q = s.quote.length
    if (s.first) inner = <>
      <Beat at={base} hold={26} gap={110} kind="title">{title}</Beat>
      <Beat at={base + 0.22} hold={80} kind={`guide q-${base % 4}`}><Along>{s.body}</Along></Beat>
      {lab(base + 0.45)}
      {s.quote.map((q, i) => <Beat key={q} at={base + 0.45 + (i + 1) / (Q + 1) * 0.23} kind={`quote q-${(i + base + 1) % 4}`}><Passage part={c.part} paras={[q]} /></Beat>)}
      {after(base + 0.68)}</>
    else     inner = <>
      <Beat at={base} hold={26} gap={110} kind="title">{title}</Beat>
      {s.quote.map((q, i) => <Beat key={q} at={at(i + 1)} kind={`quote q-${(i + base) % 4}`}><Passage part={c.part} paras={[q]} /></Beat>)}
      <Beat at={at(n)} hold={80} kind={`guide q-${(n + base) % 4}`}><Along>{s.body}</Along></Beat>
      {lab(base + 0.45)}{after(base + 0.68)}</>
  }
  return <section ref={ref} className="lesson" id={s.id} aria-labelledby={`${s.id}-h`}>{inner}{on && labels?.map(l => <Anchored key={l.id} label={l} of={s.swarm} />)}</section>
}
function Close({ c }: { c: ChapterData }) {
  const s = useSaved(), key = `Part ${c.part} reflection`, done = s.done.includes(c.part)
  return <section className="close" id="close" aria-labelledby="close-h">
    <Beat at={8} hold={80} gap={120} kind="wide"><h2 id="close-h">What to carry forward</h2>
      <Along className="idea"><p>{c.close.idea}</p></Along>
      <ul className="principles">{c.close.principles.map(p => <li key={p.text}>{p.text} <button className="link" onClick={() => openPanel({ kind: 'book', part: c.part, ref: `p${p.ref}` })}>Paragraph {p.ref}</button></li>)}</ul></Beat>
    <Beat at={8.4} hold={80} kind="wide"><Practice part={c.part} {...c.close.practice} /></Beat>
    <Beat at={8.75} hold={70} kind="ask-1"><h3>Reflection</h3>
      <label htmlFor="reflect">{c.close.reflect}</label>
      <textarea id="reflect" rows={4} value={s.notes[key] ?? ''} onChange={e => save({ notes: { ...s.notes, [key]: e.target.value } })} />
      <p className="small">Saved in your notebook, in this browser only.</p>
      <button className={done ? 'btn quiet' : 'btn'} aria-pressed={done} onClick={() => save({ done: toggle(s.done, c.part) })}>{done ? `Part ${WORDS[c.part]} is marked as studied` : `Mark Part ${WORDS[c.part]} as studied`}</button></Beat>
  </section>
}

/** Go to a section. The view closes and opens again there, like a blink. */
export function jump(id: string) {
  const el = document.getElementById(id), e = getEngine(); if (!el) return
  const beat = el.querySelector<HTMLElement>('.beat')
  if (e?.ok && beat) { e.blink(); scrollTo({ top: e.spot(beat), behavior: 'instant' }) } else el.scrollIntoView({ behavior: 'instant' })
  const h = el.querySelector<HTMLElement>('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
}
function Rail({ c }: { c: ChapterData }) {
  const items = [{ id: 'letter', title: 'Introduction' }, ...c.sections, { id: 'questions', title: 'Questions' }, { id: 'close', title: 'What to carry forward' }]
  const [at, set] = useState('')
  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(e.target.id) }), { rootMargin: '-49% 0px -49% 0px' })
    items.forEach(i => { const el = document.getElementById(i.id); if (el) o.observe(el) }); return () => o.disconnect()
    // eslint-disable-next-line
  }, [c.part])
  return <nav className="rail" aria-label={`Sections of Part ${WORDS[c.part]}`}><ol>{items.map(i => <li key={i.id}><button aria-current={at === i.id ? 'step' : undefined} onClick={() => jump(i.id)}><span>{i.title}</span></button></li>)}</ol></nav>
}

export function Chapter({ c }: { c: ChapterData }) {
  useEffect(() => {
    const r = document.documentElement; Object.entries(c.theme).forEach(([k, v]) => r.style.setProperty(k, v)); r.dataset.place = c.place
    document.title = `Part ${WORDS[c.part]}: ${c.title} | The Master Key System`
    const e = getEngine(); e?.hold(null); void e?.load(c.place); sound.go(c.place)
  }, [c])
  useEffect(() => { const h = document.documentElement.classList, stop = getEngine()?.watch(u => h.toggle('bright', !!c.bright?.(u))); return () => { stop?.(); h.remove('bright') } }, [c])
  // tabbing into words that are not here yet takes you to where they are
  const follow = (ev: React.FocusEvent) => { const b = (ev.target as HTMLElement).closest<HTMLElement>('.beat'), e = getEngine(); if (b && e?.ok && !b.querySelector('.words.here')) scrollTo({ top: e.spot(b), behavior: 'instant' }) }
  const L = c.passage.lines
  return <main className={`chapter in-${c.place}`} data-part={c.part} onFocus={follow}>
    <header className="opening" id="top"><Beat at={0} hold={40} gap={100} kind="open"><p className="part-no">Part {WORDS[c.part]}</p><h1 tabIndex={-1}>{c.title}</h1><p className="line">{c.opening}</p>
      <div className="row"><button className="btn" onClick={() => jump('letter')}>Go in</button><span className="soft">or scroll</span></div></Beat></header>
    <Rail c={c} /><Letter c={c} />
    {c.sections.map((s, i) => <Section key={s.id} c={c} s={s} base={i + 2} />)}
    <Questions part={c.part} lamps={c.lamps} notes={c.notes} checks={c.checks} />
    <Close c={c} />
    <section className="threshold" aria-label="On to the next part">
      {L.map((l, i) => <Beat key={l} at={9.12 + i * 0.32} hold={34} gap={i ? 60 : 120} kind="drift"><p>{l}</p></Beat>)}
      <Beat at={10} hold={12} gap={110} kind="next">{c.passage.next ?? <a className="btn" href={`#/${c.part + 1}`}>Go on to Part {WORDS[c.part + 1]}</a>}</Beat>
    </section>
  </main>
}
