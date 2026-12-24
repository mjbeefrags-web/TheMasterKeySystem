import { useEffect, useRef, useState, type RefObject } from 'react'
import type { V3 } from '../engine/types'
import { getEngine } from '../world/Engine'

/** True while the element crosses the middle of the screen. */
export function useCentred(ref: RefObject<HTMLElement | null>) {
  const [on, set] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: '-49% 0px -49% 0px' })
    if (ref.current) o.observe(ref.current)
    return () => o.disconnect()
  }, [ref])
  return on
}
export function useAnchor(at: V3, of: string) {
  const ref = useRef<HTMLSpanElement>(null), key = at.join()
  useEffect(() => ref.current ? getEngine()?.label(ref.current, key.split(',').map(Number) as V3, of) : undefined, [key, of])
  return ref
}
