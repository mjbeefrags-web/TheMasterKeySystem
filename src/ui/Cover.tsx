import { useEffect } from 'react'
import { WORDS } from '../content/book'
import { save, useSaved } from '../store'
import { getEngine } from '../world/Engine'
import { sound } from '../world/Sound'
import { openPanel } from './panels-state'

/** The door that Part One ends at, seen from outside, shut. */
export function Cover() {
  const s = useSaved(), l = s.last
  useEffect(() => { const r = document.documentElement; ['--ground', '--deep', '--ink', '--soft', '--light', '--light-ink', '--plate'].forEach(k => r.style.removeProperty(k)); r.dataset.place = 'cover'; document.title = 'The Master Key System'; const e = getEngine(); e?.hold(8.55); void e?.load('night'); sound.go('night') }, [])
  return <main className="cover">
    <div><h1 tabIndex={-1}>The Master Key System</h1>
      <p className="line">Charles F. Haanel’s 24-week course in thinking, first printed as a book in 1916. Here you can read it, test it and take it apart.</p></div>
    <div><div className="row">
      {l ? <a className="btn" href={`#/${l.part}/${l.section}`}>Continue Part {WORDS[l.part]}</a> : <a className="btn" href="#/1" onClick={() => save({ begun: true })}>Begin Part One</a>}
      {l && l.part !== 1 && <a className="btn quiet" href="#/1">Start from Part One</a>}
      <button className="btn quiet" onClick={() => openPanel({ kind: 'contents' })}>See all 24 parts</button>
    </div>
    <div className="voices">
      <p className="haanel">Words set like this are Haanel’s.</p>
      <p>Words set like this are ours. We explain what he says, and we tell you where it does not hold.</p>
      <p className="small">It is better with sound, and better slowly. Press Carry me at the top and the journey moves by itself.</p>
    </div></div>
  </main>
}
