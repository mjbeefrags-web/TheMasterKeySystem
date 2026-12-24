import { Children, Fragment, createContext, isValidElement, useContext, type ReactElement, type ReactNode } from 'react'
import { phrases } from './phrases'

/** True while words are read along with the scroll; false gives the same words as ordinary paragraphs. */
export const Flow = createContext(false)

interface Bit { text: string; wrap?: ReactElement; lead?: ReactNode }
interface Para { className?: string; bits: Bit[] }
const props = (e: ReactElement) => e.props as { children?: ReactNode; className?: string }

/** Every word of a paragraph in order, each keeping its own emphasis. */
function words(node: ReactNode, wrap?: ReactElement, out: Bit[] = [], glue = { on: false }): Bit[] {
  Children.forEach(node, n => {
    if (typeof n === 'string' || typeof n === 'number') String(n).split(/(\s+)/).forEach(t => {
      if (!t) return
      if (/^\s+$/.test(t)) { glue.on = false; return }
      // a comma after an emphasised word belongs to that word
      if (glue.on && out.length) out.push({ text: `\u2060${t}`, wrap }); else out.push({ text: t, wrap })
      glue.on = true
    })
    else if (isValidElement(n)) {
      if (n.type === Fragment) words(props(n).children, wrap, out, glue)
      else if (props(n).className === 'num') { out.push({ text: '', lead: n }); glue.on = false }
      else words(props(n).children, n, out, glue)
    }
  })
  return out
}
function paras(node: ReactNode, out: Para[] = []): Para[] {
  Children.forEach(node, n => {
    if (!isValidElement(n)) { if (typeof n === 'string' && n.trim()) out.push({ bits: words(n) }); return }
    if (n.type === 'p') out.push({ className: props(n).className, bits: words(props(n).children) })
    else paras(props(n).children, out)
  })
  return out
}
const dress = (b: Bit) => { if (!b.wrap) return b.text; const { children: _, ...rest } = props(b.wrap) as Record<string, unknown>, T = b.wrap.type as 'em'; return <T {...rest}>{b.text}</T> }

/** Paragraphs that are read a phrase at a time, at one height, as fast as you scroll. The engine moves them; nothing is left out. */
export function Along({ children, className = '' }: { children: ReactNode; className?: string }) {
  const on = useContext(Flow)
  if (!on) return <div className={`plain ${className}`}>{children}</div>
  const most = innerWidth < 860 ? 26 : 30
  return <div className={`along ${className}`}><div className="roll">{paras(children).map((p, k) => {
    const lead = p.bits.find(b => b.lead)?.lead, all: Bit[][] = [] // a word and whatever is stuck to it
    for (const b of p.bits) { if (b.lead) continue; if (b.text.startsWith('\u2060') && all.length) all[all.length - 1].push({ ...b, text: b.text.slice(1) }); else all.push([b]) }
    let at = 0
    return <p key={k} className={p.className}>{phrases(all.map(w => w.map(b => b.text).join('')), most).map((n, i) => {
      const own = all.slice(at, at + n); at += n
      return <span key={i} className="phrase">{i === 0 && lead}{own.map((w, j) => <Fragment key={j}><span className="w">{w.map((b, q) => <Fragment key={q}>{dress(b)}</Fragment>)}</span>{' '}</Fragment>)}</span>
    })}</p>
  })}</div></div>
}
