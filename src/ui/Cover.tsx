import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { ACTS, BOOK, WORDS } from '../content/book'
import { OPENINGS } from '../content/openings'
import { Along, Flow } from '../read/Along'
import { save, useSaved } from '../store'
import { getEngine } from '../world/Engine'
import { sound } from '../world/Sound'
import { clamp, smooth } from '../world/Swarm'
import { Beat } from './Beat'
import { openPanel } from './panels-state'
import { haanel } from './voice'

const TITLES = ACTS.flatMap(a => a.parts), PARTS = TITLES.map((title, i) => ({ n: i + 1, title, line: OPENINGS[i] })), N = PARTS.length
const view = (n: number) => `${import.meta.env.BASE_URL}worlds/${n}.webp`

/** All 24 places, seen one after another through the keyhole of the door. */
function Keyhole() {
  const box = useRef<HTMLDivElement>(null), [at, set] = useState(0), s = useSaved(), flat = !getEngine()?.ok, now = useRef(0)
  const held = useCallback((q: number) => {
    const el = box.current; if (!el) return
    const x = clamp((q - 0.04) / 0.92) * N, i = Math.min(N - 1, Math.floor(x)), f = clamp(x - i), e = getEngine(), still = e?.still
    if (i !== now.current) { now.current = i; set(i); if (q > 0 && q < 1) sound.phrase(false) }
    // it opens from a point of light, and closes to one
    const open = still ? 1 : smooth(-0.01, 0.035, q) * (1 - smooth(0.972, 1.004, q))
    el.style.setProperty('--open', (0.02 + 0.98 * open + (still ? 0 : ((e?.breath ?? 0.5) - 0.5) * 0.022)).toFixed(4))
    el.querySelectorAll<HTMLElement>('img').forEach((m, k) => { const d = k - i, o = d === 0 ? (i && !still ? smooth(0, 0.14, f) : 1) : d === -1 ? 1 : 0; m.style.opacity = o.toFixed(3); m.style.visibility = o ? '' : 'hidden'; if (o && !still) m.style.transform = `scale(${(1.03 + 0.1 * (d ? 1 : 0) + 0.1 * f).toFixed(4)})` })
  }, [])
  const go = (k: number) => { const b = box.current!.closest<HTMLElement>('.beat')!, top = b.offsetTop, hold = b.offsetHeight - innerHeight; scrollTo({ top: top + hold * (0.04 + 0.92 * (k + 0.45) / N), behavior: 'instant' }) }
  const p = PARTS[at]
  if (flat) return <section className="gallery" aria-labelledby="places"><h2 id="places">24 parts, 24 places</h2><ol>{PARTS.map(p => <li key={p.n}><a href={`#/${p.n}`}><img src={view(p.n)} alt="" loading="lazy" width="640" height="960" /><b>Part {WORDS[p.n]}</b><span>{p.title}</span></a></li>)}</ol></section>
  return <Beat at={9.02} hold={N * 36} gap={70} kind="keyhole" held={held} read={N * 3.4}>
    <div className="hole" ref={box}><i /><div className="through" aria-hidden="true">{PARTS.map((p, k) => <img key={p.n} src={Math.abs(k - at) < 3 ? view(p.n) : undefined} alt="" decoding="async" />)}</div><a className="enter" href={`#/${p.n}`} tabIndex={-1} aria-hidden="true" /></div>
    <div className="seen" key={at}><p className="part-no">Part {WORDS[p.n]}</p><h2>{p.title}</h2><p className="line">{p.line}</p><a className="btn" href={`#/${p.n}`}>Enter Part {WORDS[p.n]}</a></div>
    <nav className="all" aria-label="All 24 parts"><ol>{PARTS.map((q, k) => <li key={q.n}><button aria-current={k === at ? 'true' : undefined} className={s.done.includes(q.n) ? 'done' : ''} aria-label={`Look at Part ${WORDS[q.n]}, ${q.title}${s.done.includes(q.n) ? ', studied' : ''}`} onClick={() => go(k)}>{q.n}</button></li>)}</ol></nav>
  </Beat>
}

/** The door that Part One ends at. Here it is shut; you look through it, and then it opens. */
export function Cover() {
  const s = useSaved(), l = s.last, flow = useContext(Flow), e = getEngine()
  useEffect(() => {
    const r = document.documentElement; ['--ground', '--deep', '--ink', '--soft', '--light', '--light-ink', '--plate'].forEach(k => r.style.removeProperty(k)); r.dataset.place = 'cover'; document.title = 'The Master Key System'
    const e = getEngine(); e?.hold(null); void e?.load('night'); sound.go('night')
  }, [])
  const begin = l ? <a className="btn" href={`#/${l.part}/${l.section}`}>Continue Part {WORDS[l.part]}</a> : <a className="btn" href="#/1" onClick={() => save({ begun: true })}>Begin Part One</a>
  return <main className="cover">
    <Beat at={8.72} hold={46} gap={100} kind="front">
      <h1 tabIndex={-1}>The Master Key System</h1>
      <div className="foot"><p className="line">Charles F. Haanel’s 24-week course in thinking, first printed as a book in 1916. Here you can read it, test it and take it apart.</p>
        <div className="row">{begin}{l && l.part !== 1 && <a className="btn quiet" href="#/1">Start from Part One</a>}<button className="btn quiet" onClick={() => openPanel({ kind: 'contents' })}>See all 24 parts</button></div>
        {flow && <p className="soft">Or scroll, and look through the keyhole.</p>}</div>
    </Beat>
    <Beat at={8.8} gap={60} kind="how haanels"><Along className="haanel"><p>{haanel(1, 'Words set like this are Haanel’s.')}</p><p>{haanel(1, BOOK[1].lesson[1].text)}</p></Along></Beat>
    <Beat at={8.88} gap={34} kind="how"><Along><p>Words set like this are ours. We explain what he says, and we tell you where it does not hold.</p>
      {flow && <p>You do not have to work through a page here. Keep your eyes on the bright line and scroll. The words come to you, as fast or as slowly as you like, and scrolling back brings back anything you missed.</p>}
      <p>It is better with sound, and better slowly. Press Carry me at the top and the journey moves by itself.</p></Along></Beat>
    <Keyhole />
    <Beat at={9.5} hold={30} gap={90} kind="ajar"><h2>The door is open.</h2><div className="row">{begin}{e?.ok && !e.still && <button className="btn quiet" onClick={() => { scrollTo({ top: 0, behavior: 'instant' }); e.blink() }}>Back to the start</button>}</div></Beat>
  </main>
}
