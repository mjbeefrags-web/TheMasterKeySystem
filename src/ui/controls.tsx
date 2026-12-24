import { useEffect, useId, useState, type ReactNode } from 'react'
import { getEngine } from '../world/Engine'
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  const id = useId()
  return <fieldset className="choice"><legend>{label}</legend><div>{options.map(([v, t]) =>
    <label key={v} className={v === value ? 'on' : ''}><input type="radio" name={id} checked={v === value} onChange={() => onChange(v)} /><span>{t}</span></label>)}</div></fieldset>
}
export function Slide({ label, value, onChange, ends, min = 0, max = 100, text }: { label: string; value: number; onChange: (v: number) => void; ends?: [string, string]; min?: number; max?: number; text?: string }) {
  const id = useId()
  return <div className="slide"><label htmlFor={id}>{label}</label>
    <input id={id} type="range" min={min} max={max} value={value} aria-valuetext={text} onChange={e => onChange(+e.target.value)} style={{ '--v': `${(value - min) / (max - min) * 100}%` } as React.CSSProperties} />
    {ends && <div className="ends" aria-hidden="true"><span>{ends[0]}</span><span>{ends[1]}</span></div>}</div>
}
export const Result = ({ children }: { children: ReactNode }) => <p className="result" aria-live="polite">{children}</p>
/** Any number of things switched on or off. */
export function Toggles({ label, options, on, onChange }: { label: string; options: string[]; on: string[]; onChange: (v: string[]) => void }) {
  return <fieldset className="choice"><legend>{label}</legend><div>{options.map(o => <label key={o} className={on.includes(o) ? 'on' : ''}><input type="checkbox" checked={on.includes(o)} onChange={() => onChange(on.includes(o) ? on.filter(x => x !== o) : [...on, o])} /><span>{o}</span></label>)}</div></fieldset>
}
/** Reads a number the world is keeping, a few times a second, while the lab is in front of you. */
export function useWorld(key: string, active: boolean) {
  const [v, set] = useState(0)
  useEffect(() => { if (!active) return; const t = setInterval(() => set(getEngine()?.world?.out[key] ?? 0), 200); return () => clearInterval(t) }, [key, active])
  return v
}
