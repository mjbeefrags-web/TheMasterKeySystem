import { useEffect, useRef, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result } from '../ui/controls'

const WHY: [string, string, string][] = [['x0', 'Luck was against me', 'It falls, and touches nothing. It might even be true. It does not lead to the closed door.'], ['x1', 'People here have no taste', 'Over it goes. The dark tile has not moved.'], ['x2', 'I was meant for outdoor work', 'A pleasant thought, standing on its own in the sand.'], ['c', 'I never counted what things cost', 'That one touched the next, and the next, and the door closed. It is not a pleasant tile. It is the only one that you can pick up.']]
const Excuse: Lab = ({ show }) => {
  const [v, set] = useState(''), [chain, setChain] = useState(0), w = WHY.find(q => q[0] === v)
  useEffect(() => { if (v !== 'c') { setChain(0); return } const t0 = performance.now(), t = setInterval(() => { const n = (performance.now() - t0) / 260; setChain(n); if (n > 11) clearInterval(t) }, 40); return () => clearInterval(t) }, [v])
  useEffect(() => show({ world: { x0: +(v === 'x0'), x1: +(v === 'x1'), x2: +(v === 'x2'), chain } }), [v, chain, show])
  return <>
    <Choice label="The tall dark tile: “My shop had to close.” Push the reason" value={v} options={WHY.map(q => [q[0], q[1]])} onChange={set} />
    <Result>{w ? w[2] : 'Three tiles stand by themselves. One stands at the head of a row. From where you sit they all look alike.'}</Result>
  </>
}
const Bridge: Lab = ({ show }) => {
  const [a, set] = useState(0)
  useEffect(() => show({ world: { alive: a } }), [a, show])
  return <>
    <button className="btn" onClick={() => set(a ? 0 : 1)}>{a ? 'Take the seed away' : 'Drop in a seed'}</button>
    <Result>{a ? 'The same atoms. Roots reached down among them, and some of them are petals now.' : 'Minerals, in good order. You could wait here a very long time.'}</Result>
  </>
}
const First: Lab = ({ show }) => {
  const [run, set] = useState(-1), [gap, setGap] = useState(false), t0 = useRef(0), going = run >= 0
  useEffect(() => { if (!going) return; t0.current ||= performance.now(); const t = setInterval(() => set((performance.now() - t0.current) / 230), 40); const e = setTimeout(() => clearInterval(t), 11500); return () => { clearInterval(t); clearTimeout(e) } }, [going])
  useEffect(() => show({ world: { run: Math.max(0, gap ? Math.min(run, 21) : run), gap: gap ? 1 : 0 } }), [run, gap, show])
  const reset = () => { set(-1); setGap(false); t0.current = 0 }, done = gap ? run > 21 : run > 37
  return <>
    <div className="row"><button className="btn" disabled={going} onClick={() => set(0)}>Push the first one</button><button className="btn quiet" disabled={!going || gap || run > 17} onClick={() => setGap(true)}>Help it along in the middle</button>{going && <button className="link" onClick={reset}>Stand them up again</button>}</div>
    <Result>{!going ? 'Thirty-four tiles and a bell. You will need to touch one of them.' : done ? gap ? 'You knocked one over early, and the wave ran into a gap. It would have got there by itself.' : 'The bell. You did one thing, and it was the right one.' : gap ? 'You reached in ahead of it.' : 'Now leave it alone.'}</Result>
  </>
}
const J = ['By the red end', 'By the lamp, near side', 'Behind the battery', 'Behind the lamp']
const Circuit: Lab = ({ show }) => {
  const [at, setAt] = useState(3), [v, set] = useState(''), ok = v === String(at)
  useEffect(() => show({ world: { joint: at, shut: ok ? 1 : 0 } }), [at, ok, show])
  return <>
    <Choice label="The battery is full, and the lamp is good. Press down a joint" value={v} options={J.map((t, i) => [String(i), t])} onChange={set} />
    <Result>{ok ? 'There. The current had been waiting the whole time. One finger’s width of air was stopping it.' : v ? 'That one was already closed. Look along the wire again.' : 'It is dark, and it is nobody’s fault. Somewhere the ring is open.'}</Result>
    {ok && <button className="link" onClick={() => { setAt((at * 2 + 2) % 5 % 4); set('') }}>Break it somewhere else</button>}
  </>
}

export const part10: ChapterData = {
  part: 10, title: 'Cause and Effect', place: 'tiles', bright: () => true,
  theme: { '--ground': '#e9c27c', '--deep': '#fbeed0', '--ink': '#2c1a0a', '--soft': '#6b4720', '--light': '#8c2f12', '--light-ink': '#fff5e2', '--plate': '#f8e3b6' },
  opening: 'Noon, a flat plain, and a long line of tiles. The first one is already going.',
  letterAfter: <><p>Nature is certainly lavish. One oak drops thousands of acorns. It is also wasteful, and most of them are eaten.</p><p className="key">Under the talk of abundance there is a stricter idea: nothing comes from nothing. Follow the tiles back to where they start. You may find a hand there, and it may be yours.</p></>,
  sections: [
    { id: 'cause', title: 'Nothing without a cause', range: [1, 3], quote: [1, 3], swarm: 'profusion', Lab: Excuse, first: true,
      body: <p>An excuse and a cause look the same standing up. The difference shows when you push them.</p>,
      known: <><p>He says that nature’s abundance shows there is enough for everyone. Nature is lavish with seeds, and most of the seeds die. It is not proof of plenty for each of them.</p><p>And sometimes the cause really is outside you: a bad economy, an illness, an unfair landlord. Impersonal thinking has to be able to find that too.</p></>,
      deeper: <p>Ask of any explanation: if this had been different, would the result have been different? And can I do anything with it? A good cause answers yes to the first. A useful one answers yes to both.</p> },
    { id: 'bridge', title: 'The living bridge', range: [4, 11], quote: [5, 9], swarm: 'lily', Lab: Bridge,
      body: <p>He quotes a Scottish preacher who loved science, Henry Drummond. Dead matter never comes to life by itself, says Drummond. Something living has to bend down into it.</p>,
      known: <><p>For everyday life this is right: living things come only from living things. It is not the whole story of the first life on earth. Most scientists now think that life did arise from chemistry, about four billion years ago. How it happened is still being worked out.</p><p>Also, the barrier is not sealed. Plants make living matter out of air, water and minerals all day long.</p></>,
      deeper: <p>What he wants from the lily is a comparison. As the seed is to the soil, so thought is to the invisible substance. A comparison can be beautiful and still prove nothing. This one is, and does.</p> },
    { id: 'first', title: 'The one you push', range: [12, 15], quote: [14, 15], swarm: 'lily', Lab: First, first: true,
      body: <p>If the law does the work, what is left for you? Less than you fear, he says, and more than nothing: “We must, however, create the ideal”.</p>,
      known: <p>Leaving things alone works when the chain is sound. If you never check, you will not know. He himself says in paragraph 17 that we learn the law “by study, by observation”, and that includes watching whether the bell rings.</p>,
      deeper: <p>“We ourselves contribute nothing to its efficacy.” For a book about personal power this is a surprising sentence. It is meant as a relief. You are asked to begin, and not to carry it.</p> },
    { id: 'circuit', title: 'Close the circuit', range: [16, 23], quote: [19, 23], swarm: 'lily', Lab: Circuit,
      body: <p>Here is his favourite machine again. Current flows only in a ring. If there is a gap anywhere, nothing happens anywhere.</p>,
      known: <><p>Paragraph 20 needs a clear answer. It says that wrong thoughts bring about “disease and possibly death”, and that doctors’ names for illnesses are fancy words for wrong thinking. This is false, and it has done harm.</p><p>Illness has causes that medicine can find and often treat. If you are unwell, or if thoughts cling to you and worry you day after day, a doctor is part of closing the circuit.</p></>,
      deeper: <p>The best line comes at the end: “Knowledge will not apply itself. You must make the application.” Ten parts in, this is a fair moment to ask which of the exercises you have actually done.</p> },
  ],
  lamps: 'Ten lights stand beside the last stretch of the line. Each question you try lights one.',
  notes: { 91: 'He sees wealth as a result, and power as what produces it.', 92: 'Things are worth what they allow you to do. A test for the attic.', 93: 'It lets you plan bravely, because you are not guessing.', 94: 'True today, of every creature you will meet. The very first beginning is another question.', 95: 'The lily, reaching in both directions.', 96: 'The large needs the small in order to act. Compare the channel in Part Four.', 97: 'A battery is a good picture of it. It is a picture.', 98: 'There is a gap somewhere. It is not a judgement on the lamp.', 99: 'Recognition, intention, and a definite purpose. Vague wishes do not close anything.', 100: 'He repeats the claim. Keep the part you tested: a thought that leads to an action has effects.' },
  checks: [
    { ask: 'Your team misses a deadline. Which reason stands at the head of a row?', options: [{ text: 'Mondays are always difficult', why: 'It falls and touches nothing.' }, { text: 'Nobody had agreed who would write the last section', right: true, why: 'Yes. If that had been different, the result would have been different, and next time it can be.' }, { text: 'We are just not a deadline sort of team', why: 'This one sounds like a reason, and is a way of closing the subject.' }] },
    { ask: 'In what sense is the thinker in this part “impersonal”?', options: [{ text: 'He does not care about people', why: 'He will find friendship and love at the end of it, says Haanel.' }, { text: 'He looks for the cause even if it embarrasses him', right: true, why: 'Yes. He follows it back to where it leads, even when it leads to him.' }, { text: 'He leaves the decision to others', why: 'The opposite. He sees the matter clear to the end himself.' }] },
    { ask: 'You know perfectly well how to do something, and nothing is happening. Where would Haanel look?', options: [{ text: 'At how much you know', why: 'The battery is full.' }, { text: 'For the gap between knowing and doing', right: true, why: 'Yes. “Knowledge will not apply itself.”' }, { text: 'At whether you want it enough', why: 'Wanting is part of it. But the lamp is dark because of one open joint.' }] },
  ],
  close: {
    idea: 'Everything that happens was pushed by something. Go back along the line honestly, past the explanations that comfort you, until you find a tile that you can move. Then move it, and let the rest follow.',
    principles: [{ text: 'Know the cause, and you can plan without fear.', ref: 3 }, { text: 'Create the ideal. Do not carry the whole result.', ref: 15 }, { text: 'Nothing flows until the circuit is closed.', ref: 17 }, { text: 'Knowledge will not apply itself.', ref: 23 }],
    practice: { paras: [24, 25], minutes: [5, 10, 15, 20], tip: 'Look at a real wall. The first line is the hardest. When the cone comes, let its point move towards you slowly, and see how your eyes want to follow. If no line appears, trace it in the air with a finger, and then only think of tracing it.' },
    reflect: 'Which explanation do you give most often? What does it touch when it falls?' },
  passage: { lines: ['The last tile goes over, and it is quiet.', 'Go up. It was never a single line.', 'From here they are as fine as filings, and something is turning them.'] },
}
