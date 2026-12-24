import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { WORDS } from './content/book'
import { systemStill, useSaved } from './store'
import { getEngine, openEngine } from './world/Engine'
import { sound } from './world/Sound'
import { Chapter, jump, type ChapterData } from './ui/Chapter'
import { Flow } from './read/Along'
import { Cover } from './ui/Cover'
import { Panels } from './ui/Panels'
import { openPanel } from './ui/panels-state'

const FILES = import.meta.glob<Record<string, ChapterData>>('./chapters/part*.tsx')
const PARTS: Record<number, ChapterData> = {}
const fetchPart = async (n: number) => { const f = FILES[`./chapters/part${String(n).padStart(2, '0')}.tsx`]; if (f) PARTS[n] = Object.values(await f()).find(x => x?.part === n)! }
const route = () => { const [, p, id] = location.hash.split('/'); return { part: +p || 0, id: id || '' } }

function Bar({ part }: { part: number }) {
  return <header className="bar"><a href="#/">The Master Key System</a>{part > 0 && <span>Part {WORDS[part]}</span>}
    <nav aria-label="Tools"><Carry /><Hear /><button onClick={() => openPanel({ kind: 'contents' })}>Contents</button><button onClick={() => openPanel({ kind: 'book', part: part || 1 })}>Book</button><button onClick={() => openPanel({ kind: 'search' })}>Search</button><button onClick={() => openPanel({ kind: 'notebook' })}>Notebook</button><button onClick={() => openPanel({ kind: 'glossary' })}>Glossary</button><button onClick={() => openPanel({ kind: 'settings' })}>Settings</button></nav></header>
}
function Hear() { const [on, set] = useState(sound.on); return <button aria-pressed={on} onClick={() => set(sound.toggle())}>{on ? 'Sound on' : 'Sound'}</button> }
function Carry() {
  const [d, set] = useState(getEngine()?.drift ?? 'off'), e = getEngine()
  useEffect(() => { if (e) e.onDrift = set; return () => { e?.setDrift('off'); if (e) e.onDrift = undefined } }, [e])
  if (!e?.ok) return null
  return <button className={`carry ${d}`} title="Moves by itself at reading pace. It waits at each activity and stops when you scroll." onClick={() => e.setDrift(d === 'on' ? 'off' : 'on')}>{d === 'on' ? 'Stop' : d === 'wait' ? 'Carry on' : 'Carry me'}</button>
}
export function App() {
  const canvas = useRef<HTMLCanvasElement>(null), s = useSaved(), [at, set] = useState(route), [ready, setReady] = useState(false), [ok, setOk] = useState(true), moved = useRef(false), [have, setHave] = useState(0), [crawl, setCrawl] = useState(false), [still, setStill] = useState(() => s.still ?? systemStill())
  useLayoutEffect(() => { const st = openEngine(canvas.current!); setOk(st.ok); document.documentElement.classList.toggle('flat', !st.ok); setReady(true); st.onCrawl = () => setCrawl(true) }, [])
  useEffect(() => { const f = () => { moved.current = true; openPanel(null); set(route()) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => {
    const q = matchMedia('(prefers-reduced-motion: reduce)'), f = () => { const v = s.still ?? systemStill(), rest = crawl && s.still === null; getEngine()?.setStill(v); getEngine()?.freeze(rest); document.documentElement.classList.toggle('rest', rest); setStill(v); document.documentElement.classList.toggle('still', v) }
    f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f)
  }, [s.still, ready, crawl])
  useEffect(() => { const e = getEngine(); if (e) e.pace = s.pace }, [s.pace, ready])
  useEffect(() => { document.documentElement.style.fontSize = `${s.text * 100}%` }, [s.text])
  useEffect(() => { const h = document.documentElement.classList; let t = 0; const f = () => { h.add('awake'); clearTimeout(t); t = window.setTimeout(() => h.remove('awake'), 2600) }; addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f) }, [])
  useEffect(() => { let live = true; const n = at.part; if (!n) { setHave(0); return } void fetchPart(n).then(() => { if (live) setHave(PARTS[n] ? n : 0) }); void fetchPart(n + 1); return () => { live = false } }, [at.part])
  useEffect(() => {
    if (!ready || (at.part && have !== at.part && FILES[`./chapters/part${String(at.part).padStart(2, '0')}.tsx`])) return
    if (at.id) requestAnimationFrame(() => jump(at.id))
    else { scrollTo({ top: 0, behavior: 'instant' }); if (moved.current) document.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }) }
  }, [at, ready, have])
  const flow = ok && !still && s.words !== 'page', was = useRef(flow)
  useLayoutEffect(() => { if (was.current !== flow) { was.current = flow; getEngine()?.resume() } }, [flow])
  const c = have === at.part ? PARTS[at.part] : undefined
  return <><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.querySelector<HTMLElement>('h1')?.focus() }}>Skip to the text</a>
    <canvas ref={canvas} aria-hidden="true" />
    {!ok && <p className="notice">This browser cannot draw the moving pictures, so you are seeing the text alone. The lessons, questions and exercises are complete without them.</p>}
    {crawl && s.still === null && <p className="slow" role="status">This device draws the places slowly, so the picture rests while you read. You can start them moving in Settings.</p>}
    <Bar part={c ? at.part : 0} /><Flow.Provider value={flow}>{ready && (c ? <Chapter key={at.part} c={c} /> : at.part >= 1 && at.part <= 24 ? <main className="blank"><h1 tabIndex={-1}>Part {WORDS[at.part]}</h1></main> : <Cover />)}</Flow.Provider><Panels /></>
}
