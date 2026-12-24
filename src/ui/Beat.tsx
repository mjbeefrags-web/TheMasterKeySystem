import { useContext, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Flow } from '../read/Along'
import { getEngine } from '../world/Engine'

/** One thing said at one place. It stays while you are there, and the world decides how it comes and goes. */
export function Beat({ at, hold = 62, gap = 34, lift = 0, kind = '', held, read, children }: { held?: (q: number) => void; read?: number; at: number; hold?: number; gap?: number; lift?: number; kind?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), flow = useContext(Flow)
  useLayoutEffect(() => getEngine()?.beat(ref.current!, at, lift, held, read), [at, lift, flow, held, read])
  return <div key={String(flow)} ref={ref} className={`beat ${kind}`} style={{ '--hold': `${hold}svh`, '--gap': `${gap}svh` } as React.CSSProperties}><div className="words"><div className="ink">{children}</div></div></div>
}
