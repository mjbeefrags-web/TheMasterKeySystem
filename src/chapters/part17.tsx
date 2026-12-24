import { useEffect, useRef, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'

const Effort: Lab = ({ show }) => {
  const [v, set] = useState(85)
  useEffect(() => show({ world: { effort: v / 100 } }), [v, show])
  return <>
    <Slide label="Somebody is standing there. How hard will you try to see them?" value={v} onChange={set} ends={['Not at all', 'With all my might']} text={v < 12 ? 'drifting' : v < 42 ? 'easy attention' : 'straining'} />
    <Result>{v < 12 ? 'Your mind has gone for a walk, and the figure goes too.' : v < 42 ? 'There. You are interested, and you are not doing anything about it.' : v < 70 ? 'You are beginning to watch yourself trying.' : 'You are pushing so hard that you see mostly the push. Ease off, slowly.'}</Result>
  </>
}
const Rake: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ world: { rake: v / 100 } }), [v, show])
  return <>
    <Slide label="A blank wall. Move the light round it" value={v} onChange={set} ends={['Straight at it', 'From the side']} text={v > 65 ? 'from the side' : 'from the front'} />
    <Result>{v > 72 ? 'Shells. This stone was the floor of a sea. They were in the wall all the time, a finger’s breadth deep.' : v > 30 ? 'Is that a line? Go on.' : 'You could walk past it for years. Most people do.'}</Result>
  </>
}
const Guest: Lab = ({ show, active }) => {
  const [v, set] = useState(''), [here, come] = useState(false), t = useRef(0)
  useEffect(() => { clearTimeout(t.current); come(false); if (v === 'wait' && active) t.current = window.setTimeout(() => come(true), 5200); return () => clearTimeout(t.current) }, [v, active])
  useEffect(() => show({ world: { door: v === 'wait' ? 1 : v === 'call' ? 0.25 : 0, bird: here ? 1 : 0 } }), [v, here, show])
  return <>
    <Choice label="You would like an idea to come" value={v} options={[['call', 'Call it, loudly'], ['busy', 'Be busy, and see'], ['wait', 'Open the door, and be quiet']]} onChange={set} />
    <Result>{v === 'call' ? 'Something was near, and now it is not.' : v === 'busy' ? 'Perhaps it knocked. You could not have heard it.' : v === 'wait' ? here ? 'It came by itself, once you had stopped looking at the door. Have a pencil ready.' : 'Do not press anything. Listen for a moment.' : 'He calls it “the intuitive visitor”, and has views on how to treat a guest.'}</Result>
  </>
}
const THREE: [string, string, string][] = [['Fame', 'Honour', 'A thousand people who know your name fall away. Someone is left standing who can look in the mirror.'], ['Riches', 'Wealth', 'A heap falls away. What is left is a thing that grows, and bears, and can be shared.'], ['Position', 'Service', 'A high chair falls away. What is left is two people, and one of them is helping.']]
const Ashes: Lab = ({ show }) => {
  const [on, set] = useState<number[]>([]), last = on[on.length - 1]
  useEffect(() => show({ world: { i0: +on.includes(0), i1: +on.includes(1), i2: +on.includes(2) } }), [on, show])
  return <>
    <p className="legend">Three things on three plinths. Reach for one</p>
    <div className="row">{THREE.map((t, i) => <button key={t[0]} className="btn quiet" disabled={on.includes(i)} onClick={() => set([...on, i])}>{on.includes(i) ? t[1] : t[0]}</button>)}{on.length > 0 && <button className="link" onClick={() => set([])}>Put them back</button>}</div>
    <Result>{last === undefined ? 'They look very well from here.' : <>{THREE[last][2]}{on.length === 3 && ' None of the three was ever on top. They were behind.'}</>}</Result>
  </>
}

export const part17: ChapterData = {
  part: 17, title: 'Symbol and Reality', place: 'columns', bright: x => x < 9.02,
  theme: { '--ground': '#e6e0d4', '--deep': '#f7f3ea', '--ink': '#2b1f38', '--soft': '#61546c', '--light': '#6a3a7e', '--light-ink': '#fdf8ff', '--plate': '#ece6da' },
  opening: 'A long row of columns, with the sun moving between them. On the plinths stand things that people have knelt to.',
  letterAfter: <><p>“To be” in order “to have”. Most of us try it the other way round.</p><p className="key">The plinths hold symbols: things that stand for power and are not power. We show plain shapes, and nobody’s sacred image. Look at the last few as you pass. They are the ones that people kneel to now, and they are the ones he is warning you about.</p></>,
  sections: [
    { id: 'effort', title: 'Without effort', range: [1, 13], quote: [6, 11], swarm: 'muse', Lab: Effort, first: true,
      body: <p>If you have been frowning at these exercises, here is good news. Concentration is not effort. Think of a great actor, he says, who has forgotten that there is a stage.</p>,
      known: <><p>This matches what psychologists found much later. When a task fits your skill and you are interested in it, attention holds itself, and people forget the time. It is often called flow. Straining and checking on yourself get in the way.</p><p>Not everything can feel like this. Learning something hard is often effortful, and that does not mean you are doing it wrongly.</p></>,
      deeper: <p>“There is always the cry “to have” but never the cry “to be”.” He comes back in one line to Part Three, and to a very old thought. A thing that you only have can be taken away.</p> },
    { id: 'desire', title: 'Ask it again', range: [14, 21], quote: [14, 15], swarm: 'muse', Lab: Rake,
      body: <p>Astronomers get stars, and geologists get stones. You learn about whatever you care for long enough to look at twice.</p>,
      known: <><p>“Desire added to concentration will wrench any secret from nature.” Any? Many people have wanted a secret all their lives, and died without it. But no secret was ever found by someone who did not care.</p><p>Paragraph 17 promises that one intense moment may take you further than years of slow work. It can feel so. Look closely, and there have usually been years of slow work before the moment.</p></>,
      deeper: <p>Geologists really do this. They wait for low evening sun, because marks that are invisible at noon stand out from the side. If you are stuck, you may not need more light. You may need it from somewhere else.</p> },
    { id: 'guest', title: 'The welcome guest', range: [22, 27], quote: [23, 24], swarm: 'bird', Lab: Guest, first: true,
      body: <p>“If the intuitive visitor is given a royal welcome when he comes, he will come again.” This is one of the loveliest sentences in the course.</p>,
      known: <><p>He says that intuition works “without the aid of experience”. Research suggests nearly the reverse. A fire chief or a nurse who simply <em>knows</em> is recognising a pattern from thousands of earlier cases. Where you have no experience, a strong hunch is mostly a guess.</p><p>So welcome the guest warmly, and check the papers.</p></>,
      deeper: <p>Every businessman should have a private office, he says, and if you have none, find a place to be alone for a few minutes a day. It is one of the few places where he remembers that some readers cannot afford things.</p> },
    { id: 'ashes', title: 'Ashes', range: [28, 32], quote: [28, 30], swarm: 'idols', Lab: Ashes,
      body: <p>Fame instead of honour, riches instead of wealth, position instead of service. They “turn to ashes just as you overtake them.”</p>,
      known: <p>Studies that follow people over many years find that those who strive mainly for money and fame tend to be less content, even when they get them.</p>,
      deeper: <p>The man with a large account does not carry gold in his pockets, he says. It is a good test. Someone who has the thing itself does not need to show it to you.</p> },
  ],
  lamps: 'Ten little fires burn along the rest of the way. Each question you try lights one.',
  notes: { 161: 'To forget yourself in it. The actor again.', 162: 'He says irresistibly. We would say: you understand it better, and act better because of that.', 163: 'Truth, and not wishing, is in charge.', 164: 'A wish that fights the way things are will lose.', 165: 'Thought becomes character, and character shapes your surroundings. Each step is one you could watch.', 166: 'Behind every trade there is somebody who wants something.', 167: 'His central belief, in the form he gives it most often.', 168: 'Four words for seeing well: perception, wisdom, intuition, sagacity.', 169: 'His reasons. Modern research would answer that it does depend on experience, and that you cannot see it doing so.', 170: 'The outside of a thing falls away when there is nothing inside.' },
  checks: [
    { ask: 'You want to concentrate, and notice that your jaw is tight. What would he say?', options: [{ text: 'Good. It shows that you mean it', why: 'He calls this the great misunderstanding.' }, { text: 'Let go, and get interested instead', right: true, why: 'Yes. “There seems to be an idea of effort or activity associated with it, when just the contrary is necessary.”' }, { text: 'Stop for today', why: 'You may. But first loosen the jaw and look again.' }] },
    { ask: 'When should you trust a sudden strong hunch the most?', options: [{ text: 'When it comes with great certainty', why: 'Certainty is a feeling. Wrong hunches have it too.' }, { text: 'When you have long experience in just this kind of thing', right: true, why: 'Yes. Then there is something behind it. Even so, check it when you can.' }, { text: 'When it is about something entirely new to you', why: 'There it has nothing to draw on.' }] },
    { ask: 'Which of these is chasing the symbol?', options: [{ text: 'Practising a song until it is good', why: 'That is going after the thing itself.' }, { text: 'Wanting to be known as a musician', right: true, why: 'Yes. You could have it without the music. It would be ashes.' }, { text: 'Being glad when people clap', why: 'Nothing wrong with that. It depends on what you were singing for.' }] },
  ],
  close: {
    idea: 'Look with interest and without strain, and from more than one side. Leave a door open, and be polite to what comes in. When you reach for something shiny, ask what it stands in front of.',
    principles: [{ text: 'Concentration is absorption, and not effort.', ref: 6 }, { text: 'You must be, before you can have.', ref: 11 }, { text: 'Welcome an intuition, and it will come again.', ref: 23 }, { text: 'Seek the thing, and not its symbol.', ref: 28 }],
    practice: { paras: [33, 34, 35, 36, 37], minutes: [10, 15, 20, 5], tip: 'Choose something that you love already, so that no effort is needed. Paragraph 36 is about illness. Thinking of health is pleasant and does no harm. It does not replace treatment.' },
    reflect: 'Which plinth do you pass most often? What is standing behind the thing on it?' },
  passage: { lines: ['The sun is going down between the columns.', 'The stone gives back its warmth, and then its colour.', 'Out there, one after another, windows are being lit.'] },
}
