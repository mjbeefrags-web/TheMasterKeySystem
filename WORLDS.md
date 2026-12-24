# Twenty-four worlds

How each part becomes a place you are inside, and how the whole holds attention. Working design, 24 December 2026.

## Approaches considered

1. One shared stage with different pictures. Cheapest, and already rejected: it feels like a template.
2. Twenty-four separate small sites. Most freedom, but twenty-four engines to keep working on phones and for screen readers.
3. **Chosen: one engine, twenty-four worlds.** Scroll, words, sound, breathing and accessibility are shared and invisible. Place, light, camera path, layout, the way words arrive, and what your hand does are different in each.

## Absorption: what the research supports, and the rule we take from it

- Inductions work by drawing attention in, reducing attention to everything else, and building expectancy. So: one thing on screen at a time; the bar fades while you are reading; every world promises something ahead (a light, a door, a sound).
- Relaxation is not required; active, focused attention works too. So: quiet worlds and vigorous ones alternate. Something to do in every section.
- Slow breathing near six a minute raises heart-rate variability; effects on mood are mixed, and people do not follow a pacer reliably. So: every world's light swells and falls on a ten second cycle, never demanded, never claimed to do more than calm.
- Flashing above three a second can cause seizures; scroll-driven travel can cause nausea. So: no flicker, no strobe, no saturated red flashes, a still mode that changes scenes without travel, and a way out always visible on moving the pointer.
- We never use suggestion on the reader. Absorption serves the book; it does not slip claims past the watchman of Part Two.

Shared instruments: **breath** (10 s light cycle), **sound** (generated, per world, off until asked for), **carry me** (the journey moves by itself at reading pace, waits at each activity, stops at a touch), **sitting** (when the exercise timer runs, all words leave and you are simply in the place).

## Reading along

Words are read a phrase at a time, at one height on the screen, at the speed of the scroll (`src/read`).

- `phrases.ts` breaks each sentence where a voice would. No word is dropped, added or moved; a test compares every passage.
- `Reader.ts` lights the phrase you are on. The phrases before and after stay visible, because looking back and looking ahead are part of understanding what you read. We never flash single words.
- `manner.ts` gives each world its own way for words to arrive: up through water, along a belt, round like a clock hand, open like a flower.
- One turn of the wheel or one arrow key is about one phrase; the space bar goes to the next sentence. Sound, when it is on, plays one soft note as a phrase arrives, at most about one a second, and the light answers with it.
- Settings offers whole pages instead, and still pictures always use them.

The cover is the door that Part One ends at. You look through its keyhole at all 24 places, and then it opens. The views in `public/worlds` are photographs of the places themselves.

## The worlds

| Part | World | You are | Light and colour | Words | Your hand |
|---|---|---|---|---|---|
| 1 | Night country | walking to a lake | violet night, one lamp | low over the path | holds the lamp |
| 2 | The sea | diving | white air to black water | hang in the water | holds a rushlight |
| 3 | The body | carried in the blood | madder, gold nerve | on both walls | clears the cloud |
| 4 | Hall of mirrors | walking between standing mirrors | plum, silver | slide across the glass | turns the mirrors |
| 5 | The drawn house | inside a blueprint being built | cyanotype, white line, timber | drafted left to right on the sheet | builds, furnishes |
| 6 | The works | riding through a colossal clockwork | Prussian blue, brass | swing in on an arc | engages gears, holds the lens |
| 7 | The star chart | floating among constellations | deep blue, white star | gather from scattered stars | draws the figure |
| 8 | The lattice | falling through endless ruled geometry | indigo, cold white | snap to the grid, no softness | sets the rule |
| 9 | Under the garden | the size of a seed, rising to daylight | loam, then green | grow up from below | waters, plants |
| 10 | The line of tiles | riding the falling wave over an ochre plain | full sun | stand up and tip over | lifts one tile out |
| 11 | The field of filings | low over a plain of iron needles | umber, steel | pulled in from the sides | is a magnet |
| 12 | The one beam | in a dark round hall under an oculus | slate green, one shaft | come into focus | holds the target |
| 13 | Dawn on sand | crossing dunes where a city rises | rose, sand, first light ground | shimmer like heat | raises the city |
| 14 | Down the scale | shrinking: greenhouse, leaf, cell, atom | morning green to black | open from their centre | moves the light |
| 15 | The pond | at water level among lily pads | pond green, pale gold | float and bob | rain, sluice |
| 16 | The great clock | among brass rings above the clouds | pale sky | travel round a ring | turns the dial |
| 17 | The colonnade | in a limestone temple of sun and shade | limestone, honey | uncovered by moving sunlight | touches the idols |
| 18 | The windows | drifting between tall houses at dusk | blue hour, amber | windows lighting up | joins the threads |
| 19 | The narrow place | in a cave with one light | near black | seen only in your light | carries the light |
| 20 | The unlit cathedral | rising through vast architecture found by light | charcoal, pale stone | swell with the breath | sends light out |
| 21 | The ascent | climbing from a pebble to orbit | wide, cool, bright | fall away beneath | widens the frame |
| 22 | The night garden | among plants that open in the dark | moonlit green, warm soil | bloom | sows |
| 23 | The river of lamps | in a boat through a town at dusk | blue, lantern gold | carried past by the current | launches lamps |
| 24 | The room again | in orbit, then in the first dark room, then outside | black to full daylight | simply there | turns the key |

## Handing over

1 a door → 2 the sea · 2 a nerve → 3 the body · 3 one light in the head → 4 mirrors · 4 mirrors break into a stream of grains → 5 white lines · 5 the house frame begins to turn → 6 clockwork · 6 sparks hang as stars → 7 · 7 stars settle into a lattice → 8 · 8 the lattice folds to a seed → 9 · 9 a sprout's shadow is a standing tile → 10 · 10 from above, the tiles are filings → 11 · 11 the field draws to one point → 12 the beam · 12 the beam lands on bare sand → 13 · 13 a leaf in the sand → 14 · 14 the last particle is a drop → 15 · 15 ripples become rings → 16 · 16 the rings stand as arches → 17 · 17 the sun goes down between columns → 18 · 18 lights go out but one → 19 · 19 the walls are stone vaults → 20 · 20 the roof opens → 21 · 21 the world becomes a seed → 22 · 22 the flowers are lamps → 23 · 23 a door at the end of the river → 24 · 24 the first door, open → 1

## Build state

All 24 parts are built, each with five or six activities, ten questions with notes, three checks, the original exercise and a handover to the next place. The text is that of 1919, see README.
