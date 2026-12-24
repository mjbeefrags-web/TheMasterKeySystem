import type { Place } from '../world/Engine'

/** How words arrive in each place. `x` runs from 1, not here yet, to 0, here; `s` is 1 or -1, line about. */
export interface Manner { line: (x: number, s: number) => string; word: (e: number, s: number) => string }
const M = (line: Manner['line'], word: Manner['word']): Manner => ({ line, word }), f = (n: number) => n.toFixed(3)
export const MANNERS: Record<Place, Manner> = {
  // out of the dark, from further along the path
  night: M(x => `translateY(${f(x * .7)}em) scale(${f(1 - x * .22)})`, e => `translateY(${f(-e * .1)}em)`),
  // up through water, swaying
  sea: M((x, s) => `translate(${f(x * (.7 + s * .5))}em, ${f(x * 1.1)}em) rotate(${f(x * 1.4)}deg)`, (e, s) => `translateY(${f(-e * .2)}em) rotate(${f(s * e * 1.2)}deg)`),
  // a beat of the heart
  body: M(x => `scale(${f(1 + x * .16)})`, e => `scale(${f(1 + e * .025)})`),
  // turning to face you in the glass
  mirrors: M(x => `perspective(18em) rotateY(${f(x * 78)}deg)`, (e, s) => `perspective(6em) rotateY(${f(s * e * 12)}deg)`),
  // drawn along the rule, left to right
  house: M(x => `translateX(${f(x * .5)}em) scaleX(${f(1 - x * .55)})`, e => `translateY(${f(-e * .16)}em)`),
  // along the belt
  works: M(x => `translateX(${f(x * 2.6)}em) skewX(${f(-x * 14)}deg)`, e => `translateX(${f(e * .05)}em)`),
  // points of light moving together into a figure
  chart: M((x, s) => `translate(${f(x * (1.2 + s))}em, ${f(x * .4)}em) scale(${f(1 - x * .5)})`, e => `scale(${f(1 + e * .03)})`),
  // facets clicking round
  lattice: M(x => `perspective(16em) rotateX(${f(-x * 88)}deg)`, e => `perspective(7em) rotateX(${f(e * 20)}deg)`),
  // pushing up from below
  soil: M(x => `translateY(${f(x * 1.1)}em) scaleY(${f(1 - x * .7)})`, e => `scaleY(${f(1 + e * .13)})`),
  // tiles standing up
  tiles: M(x => `perspective(14em) rotateX(${f(x * 84)}deg)`, (e, s) => `rotate(${f(s * e * 2.4)}deg)`),
  // iron swinging into line
  filings: M((x, s) => `translate(${f(x * (.9 + s * .6))}em, ${f(x * .5)}em) rotate(${f(x * 9)}deg)`, (e, s) => `rotate(${f(s * e * 3)}deg)`),
  // gathered by the lens
  beam: M(x => `scaleX(${f(1 + x * .3)})`, e => `scale(${f(1 + e * .03)})`),
  // blown in low over the sand
  dunes: M(x => `translateX(${f(x * 2.6)}em) skewX(${f(-x * 22)}deg)`, e => `translateX(${f(-e * .04)}em) skewX(${f(e * 5)}deg)`),
  // a pan tipping, then level
  scale: M((x, s) => `translateY(${f(x * (s < 0 ? 1.1 : .4))}em) rotate(${f(s * x * 5)}deg)`, (e, s) => `translateY(${f(s * e * .1)}em)`),
  // a ring spreading on the pond
  pond: M(x => `scale(${f(1 - x * .45)})`, e => `scale(${f(1 + e * .03)}) translateY(${f(-e * .07)}em)`),
  // the hand coming round
  clock: M(x => `translateY(${f(x * .3)}em) rotate(${f(x * 14)}deg)`, e => `rotate(${f(-e * 3)}deg)`),
  // raised like a drum of stone
  columns: M(x => `translateY(${f(x * 2.1)}em)`, e => `translateY(${f(-e * .09)}em)`),
  // shutters opening
  windows: M(x => `scaleX(${f(1 - x * .85)})`, e => `scaleX(${f(1 + e * .03)})`),
  // only your light finds them; nothing moves in the cave
  cave: M(() => 'none', e => `scale(${f(1 + e * .025)})`),
  // let down on a cord
  vault: M(x => `translateY(${f(-x * .35)}em) scaleY(${f(1 - x * .75)})`, e => `translateY(${f(e * .08)}em)`),
  // coming closer as you climb
  ascent: M(x => `scale(${f(1 - x * .6)}) translateY(${f(-x * 1.4)}em)`, e => `translateY(${f(-e * .15)}em)`),
  // opening like a flower
  garden: M((x, s) => `scale(${f(1 - x * .55)}) rotate(${f(x * (6 + s * 3))}deg)`, (e, s) => `scale(${f(1 + e * .03)}) rotate(${f(s * e * 1.5)}deg)`),
  // set down on water, bobbing
  lamps: M((x, s) => `translate(${f(x * (1.3 + s))}em, ${f(x * .4)}em)`, (e, s) => `translateY(${f(s * e * .1)}em)`),
  // a key turning
  key: M(x => `perspective(16em) rotateY(${f(x * 80)}deg)`, e => `perspective(6em) rotateY(${f(e * 10)}deg)`),
}
