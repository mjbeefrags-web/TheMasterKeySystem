import { getForm } from './forms'
self.onmessage = (e: MessageEvent<{ name: string; n: number }>) => {
  const f = getForm(e.data.name, e.data.n)
  ;(self as unknown as Worker).postMessage({ name: e.data.name, n: e.data.n, ...f })
}
