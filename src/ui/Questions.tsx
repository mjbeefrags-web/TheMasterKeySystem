import { useEffect, useState } from 'react'
import { BOOK } from '../content/book'
import { save, toggle, useSaved } from '../store'
import { getEngine } from '../world/Engine'
import { Beat } from './Beat'
import { Haanel } from './voice'

export interface Check { ask: string; options: { text: string; right?: boolean; why: string }[] }

function Original({ part, q, note, tried }: { part: number; q: { n: number; q: string; a: string }; note: string; tried: () => void }) {
  const s = useSaved(), [open, set] = useState(false), mark = `${part}:q${q.n}`, kept = s.marks.includes(mark)
  return <div className="qa">
    <p className="haanel q" id={`ask${q.n}`}><span className="num">{q.n}</span><Haanel part={part} text={q.q} /></p>
    <textarea rows={2} aria-labelledby={`ask${q.n}`} placeholder="Your answer, in your own words" value={s.answers[q.n] ?? ''} onChange={e => save({ answers: { ...s.answers, [q.n]: e.target.value } })} />
    <div className="row">
      <button className="btn quiet" aria-expanded={open} onClick={() => { set(!open); tried() }}>{open ? 'Hide Haanel’s answer' : 'Show Haanel’s answer'}</button>
      <button className="link" aria-pressed={kept} onClick={() => save({ marks: toggle(s.marks, mark) })}>{kept ? 'Saved to notebook' : 'Save question'}</button>
    </div>
    {open && <div className="answer"><p className="haanel"><Haanel part={part} text={q.a} /></p><p>{note}</p></div>}
  </div>
}
function Try({ c, i }: { c: Check; i: number }) {
  const [pick, set] = useState<number | null>(null)
  return <fieldset className="check"><legend>{c.ask}</legend>
    {c.options.map((o, k) => <label key={k} className={pick === k ? (o.right ? 'on right' : 'on') : ''}>
      <input type="radio" name={`check${i}`} checked={pick === k} onChange={() => set(k)} /><span>{o.text}</span></label>)}
    <div className="why" aria-live="polite">{pick !== null && <p><strong>{c.options[pick].right ? 'Yes.' : 'Not quite.'}</strong> {c.options[pick].why}</p>}</div>
  </fieldset>
}
export function Questions({ part, lamps, notes, checks }: { part: number; lamps: string; notes: Record<number, string>; checks: Check[] }) {
  const s = useSaved(), qa = BOOK[part].qa, [seen, see] = useState<number[]>([])
  const lit = qa.filter(q => seen.includes(q.n) || (s.answers[q.n] ?? '').trim()).length, n = qa.length + checks.length + 2, at = (i: number) => 7 + i / (n - 1) * 0.9
  useEffect(() => getEngine()?.set({ lit }), [lit])
  return <section className="questions" id="questions" aria-labelledby="q-h">
    <Beat at={at(0)} gap={120} kind="title"><h2 id="q-h">Haanel’s questions</h2><p>These are the ten questions printed with this part. Try each one before you look: recalling an idea fixes it better than reading it again.</p><p className="soft">{lamps}</p></Beat>
    {qa.map((q, i) => <Beat key={q.n} at={at(i + 1)} hold={46} gap={26} kind={`ask-${i % 3}`}><Original part={part} q={q} note={notes[q.n]} tried={() => see(v => v.includes(q.n) ? v : [...v, q.n])} /></Beat>)}
    <Beat at={at(qa.length + 1)} kind="title"><h2>Check your understanding</h2><p>We wrote these. They ask you to use the ideas, not repeat them. Every answer explains itself, so try more than one.</p></Beat>
    {checks.map((c, i) => <Beat key={i} at={at(qa.length + 2 + i)} hold={50} gap={28} kind={`ask-${i % 3}`}><Try c={c} i={i} /></Beat>)}
  </section>
}
