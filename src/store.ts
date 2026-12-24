import { useSyncExternalStore } from 'react'

export interface Saved {
  last: { part: number; section: string } | null
  done: number[]
  answers: Record<string, string>
  notes: Record<string, string>
  marks: string[]
  practice: { part: number; date: string; minutes: number }[]
  still: boolean | null
  text: number
  begun: boolean
  /** read along with the scroll, or whole pages */
  words: 'along' | 'page'
  pace: number
}
const KEY = 'master-key'
const blank: Saved = { last: null, done: [], answers: {}, notes: {}, marks: [], practice: [], still: null, text: 1, begun: false, words: 'along', pace: 1 }
function read(): Saved { try { return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return blank } }
let state = read()
const subs = new Set<() => void>()

export const get = () => state
export function save(patch: Partial<Saved>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private window or full: keep going in memory */ }
  subs.forEach(f => f())
}
export const useSaved = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, get)
export const toggle = <T,>(list: T[], v: T) => list.includes(v) ? list.filter(x => x !== v) : [...list, v]
export const systemStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Everything the reader wrote, as text they can keep. */
export function exportNotes(): string {
  const s = state, out = ['The Master Key System: my notebook', '']
  const put = (title: string, rows: string[]) => { if (rows.length) out.push(title, ...rows, '') }
  put('Notes', Object.entries(s.notes).filter(([, v]) => v.trim()).map(([k, v]) => `[${k}] ${v}`))
  put('Answers', Object.entries(s.answers).filter(([, v]) => v.trim()).map(([k, v]) => `[Question ${k}] ${v}`))
  put('Practice', s.practice.map(p => `${p.date}: Part ${p.part}, ${p.minutes} min`))
  return out.join('\n')
}
