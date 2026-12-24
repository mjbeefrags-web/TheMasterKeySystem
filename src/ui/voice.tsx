import type { ReactNode } from 'react'
import { BOOK, FIXES } from '../content/book'
import { Along } from '../read/Along'
import { openPanel } from './panels-state'

/** Typographic quotes only; wording is never touched here. */
export const curl = (t: string) => t.replace(/(^|[\s([-])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s([“])'/g, '$1‘').replace(/'/g, '’').replace(/ - /g, ' – ')

/** Haanel's words. Nothing else on the site may use this component's typeface. */
export function Haanel({ part, text }: { part: number; text: string }) {
  let bits: ReactNode[] = [text]
  FIXES.filter(f => f.part === part).forEach((f, k) => {
    bits = bits.flatMap(b => {
      if (typeof b !== 'string' || !b.includes(f.printed)) return [b]
      const [a, ...rest] = b.split(f.printed)
      return [a, <span key={`fix${k}`} className="fix" title={`This edition prints “${f.printed}”`}>{curl(f.reads)}</span>, rest.join(f.printed)]
    })
  })
  return <>{bits.map((b, i) => typeof b === 'string' ? <span key={i}>{curl(b)}</span> : b)}</>
}

/** The words of a run of text, as the page or the read-along needs them. Not a component: the read-along looks inside. */
export const haanel = (part: number, text: string) => Haanel({ part, text })
export function Passage({ part, paras }: { part: number; paras: number[] }) {
  return <blockquote className="haanel"><Along>{paras.map(n => <p key={n}><span className="num" aria-label={`Paragraph ${n}`}>{n}</span>{haanel(part, BOOK[part].lesson[n - 1].text)}</p>)}</Along></blockquote>
}
export function ToBook({ part, from, to }: { part: number; from: number; to: number }) {
  return <button className="link" onClick={() => openPanel({ kind: 'book', part, ref: `p${from}` })}>Read paragraphs {from}–{to} in the book</button>
}
export const KnownNow = ({ children }: { children: ReactNode }) => <aside className="known"><h3>Known now</h3><Along>{children}</Along></aside>
export const Deeper = ({ children }: { children: ReactNode }) => <details className="deeper"><summary>Go deeper</summary><div>{children}</div></details>
