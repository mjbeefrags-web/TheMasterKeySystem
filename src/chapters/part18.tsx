import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Toggles } from '../ui/controls'

const T = ['Somebody’s child', 'A neighbour', 'A friend', 'What you do all day', 'The place you come from']
const Ties: Lab = ({ show }) => {
  const [on, set] = useState(T)
  useEffect(() => show({ world: Object.fromEntries(T.map((t, i) => [`t${i}`, on.includes(t) ? 1 : 0])) }), [on, show])
  return <>
    <Toggles label="Here is somebody. Take away what ties them to others" options={T} on={on} onChange={set} />
    <Result>{on.length === 5 ? 'Five lit windows, and one person whom each of them knows differently.' : on.length > 2 ? 'Still somebody, with fewer people to be somebody to.' : on.length > 0 ? 'It is harder to say who this is. Try to describe them without naming anyone else.' : 'Nobody’s child, nobody’s neighbour. The person is still there, of course. It is only that nobody can see them, themselves included.'}</Result>
  </>
}
const Lens: Lab = ({ show }) => {
  const [v, set] = useState('0')
  useEffect(() => show({ world: { lens: [0, 0.55, 1][+v] } }), [v, show])
  return <>
    <Choice label="There is a smudge above the roofs. What is it?" value={v} options={[['0', 'Look with your eyes'], ['1', 'Fetch a small telescope'], ['2', 'Build a large one']]} onChange={set} />
    <Result>{v === '0' ? 'Someone says that it is a cloud. Someone says it is a god. Both believe it, and it stays a smudge.' : v === '1' ? 'It has grains in it. The people with the cloud have gone a little quiet.' : 'Stars, thousands of them. Nobody has to believe that now. They can come and look.'}</Result>
  </>
}
const Give: Lab = ({ show }) => {
  const [on, set] = useState(['She writes to him', 'He writes to her']), a = on.includes('She writes to him'), b = on.includes('He writes to her')
  useEffect(() => show({ world: { give: +a, take: +b } }), [a, b, show])
  return <>
    <Toggles label="Two windows, and a line between them" options={['She writes to him', 'He writes to her']} on={on} onChange={set} />
    <Result>{a && b ? 'Neither of them could say who began. Both rooms are brighter.' : a ? 'She goes on for a while. Look at her window next winter.' : b ? 'He goes on for a while, and then he only thinks about it.' : 'The line is still there. Either of them could pick it up tonight.'}</Result>
  </>
}
const SEE = ['Mist, and a light. There is nothing much to look at.', 'You looked for a moment longer. There is somebody in there.', 'They are bent over something. You would quite like to know what.', 'It is red and blue. They are being very careful with it.', 'A kite. They are mending it, at this hour. Who for? You could stay here all evening.']
const Loop: Lab = ({ show, active }) => {
  const [v, set] = useState(0), [on, go] = useState(false)
  useEffect(() => { if (!active) go(false) }, [active])
  useEffect(() => { const t = setInterval(() => set(x => on ? Math.min(1, x + 0.012 + x * 0.05) : Math.max(0, x - 0.05)), 220); return () => clearInterval(t) }, [on])
  useEffect(() => show({ world: { att: v } }), [v, show])
  return <>
    <div className="row"><button className="btn" aria-pressed={on} onClick={() => go(!on)}>{on ? 'Look away' : 'Pay attention to one window'}</button></div>
    <Result>{SEE[v < 0.04 ? 0 : v < 0.22 ? 1 : v < 0.5 ? 2 : v < 0.85 ? 3 : 4]}{v >= 0.85 && ' You began with attention. Interest did the rest.'}</Result>
  </>
}

export const part18: ChapterData = {
  part: 18, title: 'In Relation', place: 'windows',
  theme: { '--ground': '#182446', '--deep': '#0d1530', '--ink': '#fff1d4', '--soft': '#c9cfe6', '--light': '#ffc870', '--light-ink': '#2a1a08', '--plate': '#22305a' },
  opening: 'The sun has gone, and it is not dark yet. You are between tall houses, level with the third floor.',
  letterAfter: <><p>A change is going through the thought of the world, he says, without a sound. People say it in every age, and in every age it is partly true.</p><p className="key">This part turns away from the single mind. What would be left of you if you were nobody’s child, partner or friend? You are where your lines cross. Every light here is somebody for whom that is also true.</p></>,
  sections: [
    { id: 'ties', title: 'Where the lines cross', range: [1, 14], quote: [8, 9, 14], swarm: 'ties', Lab: Ties,
      body: <p>He was sure that he lived at the beginning of something: old customs loosening, matter dissolving into energy. The mark of intelligence, he says, is how well a living thing adjusts to what surrounds it.</p>,
      known: <><p>John Ambrose Fleming was a real and distinguished engineer, who invented the vacuum tube. His sentence about energy and mind was a belief he held, and not a result he had measured.</p><p>That people need ties to others is very well supported. Long loneliness is hard on health. If that is where you are, it says nothing bad about you, and one small line is a beginning.</p></>,
      deeper: <p>Paragraph 9 gives his neatest rule for power: “this mind will obey us precisely in proportion as we first obey it”. A sailor would say the same about wind.</p> },
    { id: 'lens', title: 'A tested belief', range: [15, 20], quote: [17, 19], swarm: 'cluster', Lab: Lens,
      body: <p>A belief is worth very little to him until it has been put to a test. Astronomers do not argue about faint stars. They build a better telescope.</p>,
      known: <><p>This is the best rule in the book, and it cuts him too. “Hundreds of thousands of people” have tested it, he says in paragraph 18, and does not name one. If it failed for you, he adds, your apparatus was poor. A claim that can never lose has not been tested.</p><p>Paragraph 16 speaks of “savages”. It was a common insult in his time, about people whom he had never met. We leave it in the text and do not repeat it.</p></>,
      deeper: <p>How would you test one of his ideas fairly? Say beforehand what you expect, by which day, and what would show that you were wrong. Write it down before you begin.</p> },
    { id: 'give', title: 'Give, and receive', range: [21, 29], quote: [24, 25], swarm: 'link', Lab: Give,
      body: <p>Growth is “conditioned on reciprocal action”, which means that it goes both ways or not at all.</p>,
      known: <><p>Between people this is well observed. Kindness tends to be returned, trust grows by turns, and giving usually makes the giver happier too.</p><p>Paragraph 25 goes further: whoever has “his heart in his work is certain to meet with unbounded success”. Nurses, farmers and teachers could tell him otherwise. Heart makes work better. It does not set the wages.</p></>,
      deeper: <p>He asks what the great financiers contribute “but the power of their thought”. A fair question, and it has more than one answer. Other people’s work is one of them.</p> },
    { id: 'loop', title: 'Attention, interest, attention', range: [30, 32], quote: [31, 32], swarm: 'some', Lab: Loop, first: true,
      body: <p>You do not have to wait until something interests you. Begin by paying attention, and the interest comes. Then it runs by itself.</p>,
      known: <p>Teachers and researchers have found the same loop. The more you know about something, the more gaps you notice, and a gap you have noticed is what curiosity is. The first few minutes are the hardest.</p>,
      deeper: <p>It runs the other way too. Whatever you look at for long enough will start to interest you, and the people who make telephones and newspapers know this very well. Choose your windows.</p> },
  ],
  lamps: 'Ten lights hang across the street ahead. Each question you try lights one.',
  notes: { 171: 'By how much intelligence shows in them. In paragraph 8 that means how well they adjust.', 172: 'He says law. It is more a way of seeing yourself: as a part, and not apart.', 173: 'Not in you, which he means as a relief.', 174: 'You are how it gets done.', 175: 'The link is thought. In the lab it was a letter.', 176: 'In paragraph 21 it is attraction. In the answer he calls it love, and means the same.', 177: 'By growing, which takes two directions.', 178: 'Give and receive. The line between the two windows.', 179: 'Thought. You may add time, and soup.', 180: 'He makes it a perfect circle: thought out, thought in.' },
  checks: [
    { ask: 'A friend says: “I tried it and it did not work, so I must have done it wrong.” What does the telescope say?', options: [{ text: 'They must have done it wrong', why: 'Perhaps. But if that is the only answer allowed, nothing can ever be found out.' }, { text: 'It may also be that the idea is wrong', right: true, why: 'Yes. A real test can go against the idea. That is why it is worth something when it does not.' }, { text: 'They should believe more strongly', why: 'Looking harder at the smudge does not make a telescope.' }] },
    { ask: 'You have to learn something that bores you. What does paragraph 32 advise?', options: [{ text: 'Wait until you feel like it', why: 'He puts it the other way round.' }, { text: 'Attend to one small part of it, now', right: true, why: 'Yes. Attention first. Interest comes and sits down beside it.' }, { text: 'Force yourself for three hours', why: 'Part Seventeen warned about pushing. Five honest minutes are enough to begin.' }] },
    { ask: 'You always listen, and are never asked how you are. In this part’s terms?', options: [{ text: 'That is generous, and will come back', why: 'It may not. A line with one direction goes slack.' }, { text: 'Only half of the exchange is working', right: true, why: 'Yes. You might say so to them. It is one way of handing them their end of the line.' }, { text: 'Stop listening', why: 'Then neither half works.' }] },
  ],
  close: {
    idea: 'You are not a thing with some connections added. You are where they meet. So test what you believe, answer what you are given, and choose with care what you look at, because you will soon be interested in it.',
    principles: [{ text: 'Living well is adjusting to what is around you.', ref: 9 }, { text: 'Only a belief that has been tested is worth much.', ref: 17 }, { text: 'Growth depends on give and take.', ref: 24 }, { text: 'Attention wakes interest, and interest holds attention.', ref: 32 }],
    practice: { paras: [33], minutes: [10, 15, 20, 5], tip: 'He begins with air, so begin there. You are breathing what the trees across the street gave back this morning. Stay with that for a while before you go on to the seed.' },
    reflect: 'Which line have you let go slack? What would it take to pick up your end?' },
  passage: { lines: ['It is getting late. One by one, the lights go out.', 'One is left.', 'Take it with you. It is very dark where you are going, and quite safe.'] },
}
