import { useEffect, useState } from 'react'
import { BOOK } from '../content/book'
import { createPortal } from 'react-dom'
import { getEngine } from '../world/Engine'
import { sound } from '../world/Sound'
import { get, save, useSaved } from '../store'
import { Haanel } from './voice'

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** The weekly exercise, with a silent timer and a log. */
export function Practice({ part, paras, minutes, tip }: { part: number; paras: number[]; minutes: number[]; tip: string }) {
  const s = useSaved(), [len, setLen] = useState(minutes[0]), [end, setEnd] = useState<number | null>(null), [left, setLeft] = useState(0), [msg, setMsg] = useState('')
  useEffect(() => {
    if (end === null) return
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setLeft(l)
      if (l === 0) { setEnd(null); save({ practice: [...get().practice, { part, date: new Date().toLocaleDateString('en-CA'), minutes: len }] }); sound.chime(); setMsg(`${len} minutes finished and added to your log.`) }
    }, 250)
    return () => clearInterval(t)
  }, [end, len, part])
  // while the timer runs the words leave, and you are simply in the place
  const on = end !== null
  useEffect(() => { getEngine()?.setSitting(on); return () => getEngine()?.setSitting(false) }, [on])
  useEffect(() => { if (!on) return; const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { setEnd(null); setMsg('Stopped. Nothing was logged.') } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [on])
  const log = s.practice.filter(p => p.part === part)
  return <div className="practice">
    <h3>This week’s exercise</h3>
    <div className="haanel">{paras.map(n => <p key={n}><span className="num">{n}</span><Haanel part={part} text={BOOK[part].lesson[n - 1].text} /></p>)}</div>
    <p>{tip}</p>
    {end === null
      ? <div className="row">
        <label>Sit for <select value={len} onChange={e => setLen(+e.target.value)}>{minutes.map(m => <option key={m} value={m}>{m} minutes</option>)}</select></label>
        <button className="btn" onClick={() => { setMsg(''); setLeft(len * 60); setEnd(Date.now() + len * 60000) }}>Start the timer</button>
      </div>
      : createPortal(<div className="sit"><p>Only the place is left. Its light rises and falls slowly; breathe with it if you like.</p><output role="timer" aria-live="off">{clock(left)}</output><button autoFocus className="btn quiet" onClick={() => { setEnd(null); setMsg('Stopped. Nothing was logged.') }}>Stop</button></div>, document.body)}
    <p role="status" className="small">{msg || (log.length ? `Practised ${log.length} ${log.length === 1 ? 'time' : 'times'} so far. Last: ${log[log.length - 1].date}.` : 'Haanel asks for a week on each exercise before moving on.')}</p>
  </div>
}
