import { useSyncExternalStore } from 'react'
export type Panel = null | { kind: 'contents' | 'search' | 'notebook' | 'glossary' | 'settings' } | { kind: 'book'; part: number; ref?: string }
let now: Panel = null
const subs = new Set<() => void>()
export const openPanel = (p: Panel) => { now = p; subs.forEach(f => f()) }
export const usePanel = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => now)
