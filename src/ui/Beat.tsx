import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { getEngine } from '../world/Engine'

/** One thing said at one place. It stays while you are there, and the world decides how it comes and goes. */
export function Beat({ at, hold = 62, gap = 34, lift = 0, kind = '', children }: { at: number; hold?: number; gap?: number; lift?: number; kind?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => getEngine()?.beat(ref.current!, at, lift), [at, lift])
  return <div ref={ref} className={`beat ${kind}`} style={{ '--hold': `${hold}svh`, '--gap': `${gap}svh` } as React.CSSProperties}><div className="words"><div className="ink">{children}</div></div></div>
}
