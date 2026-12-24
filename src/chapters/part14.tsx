import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'
import { sound } from '../world/Sound'

const Beds: Lab = ({ show, active }) => {
  const [v, set] = useState(''), [late, setLate] = useState(false)
  useEffect(() => show({ world: { side: v === 'l' ? -1 : v === 'r' ? 1 : 0, va: v === 'r' ? 0.05 : v ? 1 : 0.9, vb: v === 'l' ? 0.05 : v ? 1 : 0.9 } }), [v, show])
  useEffect(() => { setLate(false); if (!v || !active) return; const t = setTimeout(() => setLate(true), 4200); return () => clearTimeout(t) }, [v, active])
  return <>
    <Choice label="There is light for one. Give it to" value={v} options={[['l', 'The plant on the left'], ['r', 'The plant on the right']]} onChange={set} />
    <Result>{!v ? 'Say that one of them is a grudge, or a worry. You have been watering both.' : late ? 'Now you can see it. The change had begun long before it showed.' : 'Nothing seems to happen to the other one. Wait.'}</Result>
  </>
}
const Atom: Lab = ({ show }) => {
  const [v, set] = useState('then')
  useEffect(() => show({ world: { cloud: v === 'now' ? 1 : 0 } }), [v, show])
  return <>
    <Choice label="One atom, two pictures of it" value={v} options={[['then', 'As he knew it'], ['now', 'As we describe it']]} onChange={set} />
    <Result>{v === 'then' ? 'Small bodies circling a centre, like planets. The picture was three years old when this course was printed, and it was thrilling.' : 'No paths. A cloud that shows where an electron is likely to be found. It is stranger than the first picture, and it is measured to many decimal places.'}</Result>
  </>
}
const WORK: [string, string][] = [['Carry', 'Red cells. Twenty million million of them are on their way round you now, each with a little oxygen on board.'], ['Repair', 'You cut yourself, and threads are laid across the gap within minutes. New cells move in behind them. Nobody told them to.'], ['Defend', 'A white cell. It follows a chemical trail, closes round the intruder, and dissolves it.'], ['Clear away', 'The same family of cells also eats what is worn out. About a hundred thousand million of your blood cells are replaced on an ordinary day.']]
const Workers: Lab = ({ show }) => {
  const [v, set] = useState('')
  useEffect(() => { if (v === '') { show({ world: { job: -1, act: 0 } }); return } show({ world: { job: +v, act: 0 } }); const t = setTimeout(() => show({ world: { job: +v, act: 1 } }), 700); return () => clearTimeout(t) }, [v, show])
  return <>
    <Choice label="You are inside one of your own veins. Watch them" value={v} options={WORK.map((w, i) => [String(i), w[0]])} onChange={set} />
    <Result>{v === '' ? 'Busy down here, and very quiet up there.' : WORK[+v][1]}</Result>
  </>
}
const Drop: Lab = ({ show }) => {
  const [d, set] = useState(false), [n, count] = useState(0)
  useEffect(() => show({ world: { fall: d ? 1 : 0 } }), [d, show])
  return <>
    <button className="btn" onClick={() => { set(!d); if (!d) count(n + 1) }}>{d ? 'Lift it out again' : 'Let it go'}</button>
    <Result>{d ? 'Where is it now? You could say that it has gone, or that it has become very large.' : n ? 'Is it the same drop? It is the same water.' : 'One drop. It has an edge all the way round. Inside, it is what the sea is.'}</Result>
  </>
}
const Chord: Lab = ({ show }) => {
  const [a, setA] = useState(12), [b, setB] = useState(30), da = Math.abs(a - 50), db = Math.abs(b - 75), mis = Math.min(1, Math.max(0, da + db - 7) / 40), ok = mis === 0
  useEffect(() => show({ world: { t1: a / 100, t2: b / 100, mis } }), [a, b, mis, show])
  const strike = () => [220, 220 * (1 + 0.5 * a / 100), 220 * (1 + 0.6667 * b / 100)].forEach((f, i) => setTimeout(() => sound.bell(f, 0.09), i * 90))
  return <>
    <div className="pair"><Slide label="Second note" value={a} onChange={setA} text={da < 5 ? 'in tune' : 'out of tune'} /><Slide label="Third note" value={b} onChange={setB} text={db < 5 ? 'in tune' : 'out of tune'} /></div>
    <Result>{ok ? 'There. Three different waves, and none has given way to the others. They fit.' : mis < 0.4 ? 'Nearly. Watch the middle of the pool.' : 'Three notes are ringing in one pool. Move the other two until the water makes a pattern.'}</Result>
    <button className="btn quiet" onClick={strike}>Strike the chord{sound.on ? '' : ' (turn on Sound to hear it)'}</button>
  </>
}

export const part14: ChapterData = {
  part: 14, title: 'Where Attention Goes', place: 'scale', bright: x => x < 2.8 || x > 4.85,
  theme: { '--ground': '#d7e6c8', '--deep': '#f6fae9', '--ink': '#10301f', '--soft': '#3f6049', '--light': '#1f6b3a', '--light-ink': '#f5fbe8', '--plate': '#e6f0d6' },
  opening: 'A greenhouse, early. Come closer to one leaf. Then closer than that.',
  letterAfter: <><p>He goes from the source of all energy to a single cell in a few lines. We will do the same, and then stop, because the cell is worth stopping for.</p><p className="key">He is honest about time later on: a change of thought does not show at once. Cut a plant at the root, and it stays green for days. And taking your mind off a worry is not the same as ignoring a problem. A leaking roof goes on leaking.</p></>,
  sections: [
    { id: 'beds', title: 'Two plants', range: [1, 6], quote: [4, 6], swarm: 'atom', Lab: Beds, first: true,
      body: <p>What you attend to, you feed. That is half of this part, and you can watch it here with a delay left in.</p>,
      known: <><p>For worries and grudges there is good evidence that going over them again and again keeps them strong. Pushing a thought away by force, however, tends to bring it back. Turning to something else works better, which is what he describes.</p><p>For an illness, a debt or someone who harms you, turning away is the wrong advice. Those need attention, and usually other people.</p></>,
      deeper: <p>In paragraph 4 he meets the obvious question: if this is true, why doesn’t it work? “We do” get results, he says, according to our understanding. As in Part Twelve, no result could ever count against him. It is worth noticing each time.</p> },
    { id: 'electron', title: 'All the way down', range: [7, 10], quote: [7, 8], swarm: 'atom', Lab: Atom,
      body: <p>Through the leaf, through the cell, past the molecule. For readers in 1916 this was the edge of the known world.</p>,
      known: <><p>He was excited by the newest physics, and some of it has held up well: atoms do contain electrons, and Rømer did find in 1676 that light takes time. (Rømer’s own figure was a good deal too slow.)</p><p>Some has not. Electrons do not fill empty space, are not one substance from which everything is made, and have mass, so they never quite reach the speed of light. Nothing we know of suggests that Mind directs them.</p></>,
      deeper: <p>Hydrogen as “1,700 times heavier than an electron” is quite close. Today’s figure is about 1,836. It is a pleasure to see where he was nearly right.</p> },
    { id: 'cells', title: 'The workers', range: [11, 15], quote: [11, 12], swarm: 'mend', Lab: Workers,
      body: <p>Up again, and somewhere else: inside you. Builders, carriers, surgeons and guards. He calls them intelligent, and it is easy to see why.</p>,
      known: <><p>His list of jobs is good biology. The rest is not. Cells are not made of electrons that “manifest”, and they do not think. They respond to chemical signals with extraordinary precision.</p><p>Paragraph 14 calls this “the scientific explanation for metaphysical healing”. It is not. You cannot order your cells about. Sleep, food, movement and medicine are the languages they understand.</p></>,
      deeper: <p>One thing does reach them from above. Long stress changes hormone levels, and these slow the healing of wounds a little. It is a real path from mind to cell. It is also a narrow one.</p> },
    { id: 'drop', title: 'A drop and the ocean', range: [16, 24], quote: [20, 21], swarm: 'mend', Lab: Drop, first: true,
      body: <p>This is the picture at the heart of his whole philosophy. You are to the Universal as the drop is to the sea: the same in kind, different in degree.</p>,
      known: <p>Many traditions have used this image, long before him. It cannot be tested, and it does not need to be, as long as nobody turns it into a promise. He does so in paragraph 22: “no limit can be placed upon its activities”. A drop may be the same water as the ocean. It cannot float a ship.</p>,
      deeper: <p>Paragraph 23 says that there is “nothing either religious or mysterious” about prayer. Many who pray would disagree with him, and so would many who don’t.</p> },
    { id: 'harmony', title: 'Harmony', range: [25, 30], quote: [26, 29], swarm: 'mend', Lab: Chord,
      body: <p>Back to our own size. The word for the week is harmony, and it is worth knowing what it asks of the notes.</p>,
      known: <p>Paragraph 26 is honest about time: twenty or thirty years do not melt away “as the result of fifteen or twenty minutes of right thinking”. Paragraph 25 is less careful. If thought were the only reality, nobody would need to be told so.</p>,
      deeper: <p>Notes in harmony are not the same note. A chord needs differences that stand in a good relation to one another. It may be the most useful thing to take from this word into a family or an office.</p> },
  ],
  lamps: 'Ten small lamps hang among the plants. Each question you try lights one.',
  notes: { 131: 'The one source, again. He never moves from this.', 132: 'Here energy is one side of the Universal Mind. For a physicist it is something that you can measure.', 133: 'In the Universal, and not in you. You are the channel, as in Part Four.', 134: 'Four words. In Part Nineteen he will build on them.', 135: 'The individual is how the whole takes on particular shapes.', 136: 'By thinking. The answer hardly changes from part to part. That is the point of the course.', 137: 'As far as was known in 1916. We know of smaller and stranger things.', 138: 'His belief, put briefly.', 139: 'Sometimes slowly, as with the plant.', 140: 'A matrix here means a mould, in which something is cast.' },
  checks: [
    { ask: 'You decide to stop feeding an old grudge. A week later it is still there. What would the plant say?', options: [{ text: 'It has failed. Try something else', why: 'The leaves stay green for a while after the root is cut.' }, { text: 'Go on turning elsewhere, and give it time', right: true, why: 'Yes. It fades slowly, from the root up, and one day it is gone.' }, { text: 'Think hard about not thinking of it', why: 'That is watering it with great effort.' }] },
    { ask: 'For which of these is taking your attention away a poor plan?', options: [{ text: 'A rude remark from a stranger last month', why: 'A good candidate. It can wither.' }, { text: 'A lump that was not there before', right: true, why: 'Yes, a poor plan. This one needs attention, and a doctor’s.' }, { text: 'A tune that you cannot get out of your head', why: 'It will go if you let it.' }] },
    { ask: 'What does the picture of the drop actually claim?', options: [{ text: 'That you can do anything the ocean can', why: 'The same in kind, different in degree. The degree matters.' }, { text: 'That you are made of the same stuff as the whole', right: true, why: 'Yes. It is a claim about kinship and not about size.' }, { text: 'That you do not really exist', why: 'He never says that. The drop is quite real.' }] },
  ],
  close: {
    idea: 'What you look at grows, and what you turn from fades, slowly. That holds for worries, and for kindness. It does not hold for facts that need dealing with. Inside and around you, different things are fitting together. That is harmony.',
    principles: [{ text: 'Results come according to understanding and use.', ref: 4 }, { text: 'You are of one kind with the whole.', ref: 21 }, { text: 'Steady change takes time and a decision.', ref: 27 }, { text: 'The world without reflects the world within.', ref: 30 }],
    practice: { paras: [31], minutes: [10, 15, 20, 5], tip: 'A single word is hard to sit with. Give it a body: a chord, a well-laid table, two people carrying something heavy. When you lose it, look for what in the room already fits together.' },
    reflect: 'What have you been watering without meaning to?' },
  passage: { lines: ['A drop has gathered at the tip of one leaf.', 'It holds the whole greenhouse, upside down.', 'It is going to let go. There is water underneath.'] },
}
