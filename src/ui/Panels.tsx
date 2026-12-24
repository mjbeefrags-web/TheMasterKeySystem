import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ACTS, BOOK, GLOSSARY, WORDS, passages, search } from '../content/book'
import { getEngine } from '../world/Engine'
import { exportNotes, save, systemStill, toggle, useSaved } from '../store'
import { openPanel, usePanel, type Panel } from './panels-state'
import { curl, Haanel } from './voice'

const refName = (part: number, ref: string) => `Part ${part}, ${{ p: 'paragraph', q: 'question', i: 'introduction, paragraph' }[ref[0]]} ${ref.slice(1)}`
const Ref = ({ part, at, children }: { part: number; at: string; children?: ReactNode }) => <button className="link" onClick={() => openPanel({ kind: 'book', part, ref: at })}>{children ?? refName(part, at)}</button>

function Contents() {
  const s = useSaved()
  let n = 0
  return <><p className="small">The five acts and the chapter titles are ours. Haanel only numbered his parts.</p>
    <div className="acts">{ACTS.map((a, i) => <section key={a.name}><h3>Act {i + 1}: {a.name}</h3><ol start={n + 1}>{a.parts.map(t => {
      const p = ++n, open = !!BOOK[p]
      return <li key={t} value={p}>{open ? <a href={`#/${p}`} onClick={() => openPanel(null)}>{t}</a> : <span className="shut">{t}</span>}<small>{s.done.includes(p) ? ' Studied' : s.last?.part === p ? ' You are here' : open ? '' : ' Not open yet'}</small></li>
    })}</ol></section>)}</div>
    <p className="small">Haanel’s text follows the edition of 1919, now in the public domain, from the copy at the <a href="https://archive.org/details/1922HaanelTheMasterKeySystem">University of Michigan</a>. His introductions come from a booklet of the same years, from the copy at <a href="https://archive.org/details/masterkeysystem1919haan">Brigham Young University</a>. The commentary and pictures are ours. <a href="licences.txt">Font and software licences</a></p></>
}

function Line({ part, id, n, text }: { part: number; id: string; n?: number; text: string }) {
  const s = useSaved(), key = `${part}:${id}`, note = refName(part, id), [open, set] = useState(!!s.notes[note]), kept = s.marks.includes(key)
  return <div className="para" id={`book-${id}`} tabIndex={-1}>
    <p className="haanel">{n && <span className="num">{n}</span>}<Haanel part={part} text={text} /></p>
    <div className="tools"><button className="link" aria-pressed={kept} aria-label={`Bookmark ${note}`} onClick={() => save({ marks: toggle(s.marks, key) })}>{kept ? 'Bookmarked' : 'Bookmark'}</button><button className="link" aria-expanded={open} aria-label={`Note on ${note}`} onClick={() => set(!open)}>{s.notes[note] ? 'Your note' : 'Add a note'}</button></div>
    {open && <textarea rows={2} aria-label={`Your note on ${note}`} value={s.notes[note] ?? ''} onChange={e => save({ notes: { ...s.notes, [note]: e.target.value } })} />}
  </div>
}
function Book({ part, at }: { part: number; at?: string }) {
  const b = BOOK[part]
  useEffect(() => {
    if (!at) return
    const el = document.getElementById(`book-${at}`); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }); el?.classList.add('found')
    return () => el?.classList.remove('found')
  }, [part, at])
  return <>
    <div className="row" role="group" aria-label="Choose a part">{Object.values(BOOK).map(p => <button key={p.part} className={p.part === part ? 'btn' : 'btn quiet'} aria-pressed={p.part === part} onClick={() => openPanel({ kind: 'book', part: p.part })}>Part {WORDS[p.part]}</button>)}</div>
    <p className="small">The complete lessons and questions of the edition copyrighted in 1919. Words with a dotted underline are misprints we corrected; point at one to see what was printed.</p>
    <h3>Haanel’s introduction</h3><p className="small">From a booklet he sent to people who asked about the course.</p>{b.intro.map((t, i) => <Line key={`${part}i${i}`} part={part} id={`i${i + 1}`} text={t} />)}
    <h3>The lesson</h3>{b.lesson.map(l => <Line key={`${part}p${l.n}`} part={part} id={`p${l.n}`} n={l.n} text={l.text} />)}
    {!!b.epigraph.length && <><h3>The words at the end</h3><p className="haanel">{curl(b.epigraph[0])}</p></>}
    <h3>Questions and answers</h3>{b.qa.map(q => <div className="para" id={`book-q${q.n}`} key={q.n} tabIndex={-1}><p className="haanel q"><span className="num">{q.n}</span><Haanel part={part} text={q.q} /></p><details><summary>Haanel’s answer</summary><p className="haanel"><Haanel part={part} text={q.a} /></p></details></div>)}
  </>
}
function Mark({ text, term }: { text: string; term: string }) {
  const words = term.toLowerCase().split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const first = text.toLowerCase().search(new RegExp(words.join('|') || '$^')), from = first > 90 ? text.indexOf(' ', first - 90) + 1 : 0, cut = curl(text.slice(from, from + 260))
  return <>{from > 0 && '…'}{cut.split(new RegExp(`(${words.join('|')})`, 'gi')).map((b, i) => i % 2 ? <mark key={i}>{b}</mark> : b)}{from + 260 < text.length && '…'}</>
}
function Search() {
  const [q, set] = useState(''), hits = useMemo(() => search(q), [q]), typed = q.trim().length > 1
  return <><label className="field">Search the introductions, lessons and questions of all 24 parts<input type="search" value={q} onChange={e => set(e.target.value)} autoFocus /></label>
    <p role="status" className="small">{!typed ? 'Try: habit, fear, harmony, watchman.' : hits.length ? `${hits.length} ${hits.length === 1 ? 'passage' : 'passages'}${hits.length > 60 ? ', first 60 shown' : ''}` : `Nothing in the book contains “${q.trim()}”. Try a single word.`}</p>
    <ul className="hits">{hits.slice(0, 60).map(h => <li key={`${h.part}${h.ref}`}><Ref part={h.part} at={h.ref} /><p className="haanel"><Mark text={h.text} term={q} /></p></li>)}</ul></>
}
function Notebook() {
  const s = useSaved(), notes = Object.entries(s.notes).filter(([, v]) => v.trim()), answers = Object.entries(s.answers).filter(([, v]) => v.trim()), all = useMemo(() => new Map(passages().map(p => [`${p.part}:${p.ref}`, p])), [])
  const empty = !notes.length && !answers.length && !s.marks.length && !s.practice.length
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportNotes()], { type: 'text/plain' })); a.download = 'master-key-notebook.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
  if (empty) return <p>Your notebook is empty. Answer a question, bookmark a paragraph in the book or write a reflection, and it will be kept here, in this browser only.</p>
  return <><p className="small">Kept in this browser only. Download a copy if you want to be sure of keeping it.</p><div className="row"><button className="btn quiet" onClick={download}>Download as text</button></div>
    {!!s.marks.length && <><h3>Bookmarks and saved questions</h3><ul className="hits">{s.marks.map(m => { const [p, r] = m.split(':'), h = all.get(m); return h && <li key={m}><Ref part={+p} at={r} /><p className="haanel">{h.text.length > 170 ? `${curl(h.text.slice(0, 168))}…` : curl(h.text)}</p><button className="link" onClick={() => save({ marks: toggle(s.marks, m) })}>Remove</button></li> })}</ul></>}
    {!!notes.length && <><h3>Notes and reflections</h3><dl>{notes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></>}
    {!!answers.length && <><h3>Your answers</h3><dl>{answers.map(([k, v]) => <div key={k}><dt>Question {k}</dt><dd>{v}</dd></div>)}</dl></>}
    {!!s.practice.length && <><h3>Practice log</h3><ul>{s.practice.map((p, i) => <li key={i}>{p.date}: Part {WORDS[p.part]}, {p.minutes} minutes</li>)}</ul></>}
  </>
}
const Glossary = () => <><p className="small">Our definitions of words as Haanel uses them.</p><dl>{GLOSSARY.map(g => <div key={g.term}><dt>{g.term}</dt><dd>{g.means}<span className="refs">{g.at.map(([p, r]) => <Ref key={`${p}${r}`} part={p} at={r} />)}</span></dd></div>)}</dl></>
function Settings() {
  const s = useSaved(), still = s.still ?? /\b(still|rest)\b/.test(document.documentElement.className)
  return <>
    <fieldset className="choice"><legend>Motion</legend><div>
      <label className={!still ? 'on' : ''}><input type="radio" name="motion" checked={!still} onChange={() => save({ still: false })} /><span>Moving pictures</span></label>
      <label className={still ? 'on' : ''}><input type="radio" name="motion" checked={still} onChange={() => save({ still: true })} /><span>Still pictures</span></label></div></fieldset>
    <p className="small">Still pictures change without travelling. Every activity works either way.{s.still === null && ' At the moment this follows your device’s setting.'}</p>
    <fieldset className="choice"><legend>Words</legend><div>{([['along', 'Read along'], ['page', 'Whole pages']] as const).map(([v, t]) => <label key={v} className={s.words === v ? 'on' : ''}><input type="radio" name="words" checked={s.words === v} onChange={() => save({ words: v })} /><span>{t}</span></label>)}</div></fieldset>
    <p className="small">Read along lights each phrase as you scroll. Whole pages shows the same words all at once, and is what you get with still pictures.</p>
    <fieldset className="choice"><legend>Pace when you are carried</legend><div>{([[0.75, 'Slow'], [1, 'Steady'], [1.35, 'Quick']] as const).map(([v, t]) => <label key={v} className={s.pace === v ? 'on' : ''}><input type="radio" name="pace" checked={s.pace === v} onChange={() => save({ pace: v })} /><span>{t}</span></label>)}</div></fieldset>
    <fieldset className="choice"><legend>Text size</legend><div>{([[1, 'Standard'], [1.15, 'Larger'], [1.35, 'Largest']] as const).map(([v, t]) => <label key={v} className={s.text === v ? 'on' : ''}><input type="radio" name="text" checked={s.text === v} onChange={() => save({ text: v })} /><span>{t}</span></label>)}</div></fieldset>
  </>
}

const TITLES = { contents: 'Contents', book: 'The book', search: 'Search', notebook: 'Notebook', glossary: 'Glossary', settings: 'Settings' }
export function Panels() {
  const panel = usePanel(), ref = useRef<HTMLDialogElement>(null), s = useSaved(), kind = panel?.kind
  useEffect(() => {
    const d = ref.current!
    if (panel && !d.open) d.showModal(); if (!panel && d.open) d.close()
    getEngine()?.setCovered(!!panel); document.documentElement.classList.toggle('held', !!panel)
  }, [panel])
  useEffect(() => { const at = panel?.kind === 'book' && panel.ref; if (!at) ref.current?.querySelector('.inside')?.scrollTo(0, 0) }, [panel])
  const go = (k: keyof typeof TITLES) => openPanel(k === 'book' ? { kind: 'book', part: s.last?.part ?? 1 } : { kind: k } as Panel)
  return <dialog ref={ref} className="panel" aria-labelledby="panel-h" onClose={() => openPanel(null)} onClick={e => { if (e.target === e.currentTarget) openPanel(null) }}>
    {panel && kind && <div className="sheet">
      <header><nav aria-label="Panels">{(Object.keys(TITLES) as (keyof typeof TITLES)[]).map(k => <button key={k} aria-current={k === kind ? 'page' : undefined} onClick={() => go(k)}>{TITLES[k]}</button>)}</nav><button className="btn quiet" onClick={() => openPanel(null)}>Close</button></header>
      <div className="inside"><h2 id="panel-h">{TITLES[kind]}{panel.kind === 'book' && `: Part ${WORDS[panel.part]}`}</h2>
        {panel.kind === 'contents' && <Contents />}{panel.kind === 'book' && <Book key={panel.part} part={panel.part} at={panel.ref} />}{panel.kind === 'search' && <Search />}
        {panel.kind === 'notebook' && <Notebook />}{panel.kind === 'glossary' && <Glossary />}{panel.kind === 'settings' && <Settings />}</div>
    </div>}
  </dialog>
}
