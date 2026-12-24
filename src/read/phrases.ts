/** Breaks a sentence where the voice would: after a stop, before a joining word, never after "the". */
const JOIN = new Set('and or but nor for yet so that which who whom whose when where while because if as than then though although unless until with without within through by from into upon in on at of to between among over under before after against toward towards is are was were will can may must should would'.split(' '))
const CLING = new Set('a an the of to in on at by for from with and or but nor as is are was were be been will can may must shall should would could my your his her its our their this that these those no not very so if into upon which who whom every each all any some than'.split(' '))
const bare = (w: string) => w.toLowerCase().replace(/[^a-z’'-]/g, '')

/** How good it is to end a line after `a`, when `b` comes next. Lower is better. */
function gap(a: string, b: string) {
  if (/[.?!;:][”’"')]*$/.test(a)) return 0
  if (/,[”’"')]*$/.test(a)) return 0.5
  if (CLING.has(bare(a))) return 9
  if (/^[–-]$/.test(b)) return 7
  if (/^[–-]$/.test(a)) return 0.8
  return JOIN.has(bare(b)) ? 1.6 : 5
}
/** Word counts of each line, choosing the breaks that read best together. */
export function phrases(words: string[], most = 30): number[] {
  const n = words.length, ideal = most * 0.72, cost = new Array<number>(n + 1).fill(Infinity), from = new Array<number>(n + 1).fill(0); cost[0] = 0
  for (let j = 1; j <= n; j++) {
    let len = -1
    for (let i = j - 1; i >= 0; i--) {
      len += words[i].length + 1; if (len > most && i < j - 1) break
      const off = (len - ideal) / ideal, end = j === n ? 0 : gap(words[j - 1], words[j]), inside = words.slice(i, j - 1).some(w => /[.?!][”’"')]*$/.test(w)) ? 6 : 0
      const c = cost[i] + off * off * (len < ideal ? 5 : 2.5) + end + inside + (j - i === 1 && len < 9 && n > 1 ? 6 : 0) + 0.6
      if (c < cost[j]) { cost[j] = c; from[j] = i }
    }
  }
  const out: number[] = []; for (let j = n; j > 0; j = from[j]) out.unshift(j - from[j]); return out
}
