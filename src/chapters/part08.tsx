import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Result, Slide } from '../ui/controls'

const SEE: Record<number, string> = { 2: 'Two. A single cusp, the curve you can see in a cup of coffee on a sunny morning.', 3: 'Three. Now there are two, facing each other.', 4: 'Four, and there are three.', 5: 'Five makes four. You may have guessed the rule by now.', 6: 'Six makes five. Nobody decided that.', 7: 'Seven makes six.', 8: 'Eight makes seven.', 9: 'Nine makes eight, and it could not have been anything else.' }
const Rule: Lab = ({ show }) => {
  const [k, set] = useState(2)
  useEffect(() => show({ world: { k } }), [k, show])
  return <>
    <Slide label={`You choose a number: ${k}`} value={k} min={2} max={9} onChange={set} ends={['2', '9']} />
    <Result>{SEE[k]} You are free to pick any number. You are not free to pick what it draws.</Result>
  </>
}
const Labour: Lab = ({ show }) => {
  const [n, set] = useState(0), [d, setD] = useState(0)
  useEffect(() => show({ pose: [d % 2, ...[0, 1, 2, 3, 4, 5].map(i => i < n ? 0 : 1)], gain: [Math.max(0.08, 0.75 - n * 0.11 + (d % 2 ? 0.1 : 0)), ...[0, 1, 2, 3, 4, 5].map(i => i < n ? 0.6 : 0)] }), [n, d, show])
  return <>
    <div className="row"><button className="btn" disabled={n === 6} onClick={() => set(n + 1)}>Build one span</button><button className="btn quiet" onClick={() => setD(d + 1)}>Dream on</button>{n > 0 && <button className="link" onClick={() => set(0)}>Clear the gap</button>}</div>
    <Result>{n === 6 ? 'It reaches. You can walk across what you imagined, and other people can too.' : n > 0 ? `${n} of 6. It is not as pretty as the cloud. It will take weight.` : d > 0 ? 'Lovely. It takes another shape, and the gap is as wide as before.' : 'Two banks and a gap. Above it, something pleasant that costs nothing.'}</Result>
  </>
}
const Balance: Lab = ({ show }) => {
  const [g, setG] = useState(10), [b, setB] = useState(10), gm = g / 60 * 6, bad = b * 6
  useEffect(() => show({ world: { good: Math.max(1, Math.round(gm)), bad: Math.round(bad) } }), [gm, bad, show])
  return <>
    <Slide label={`Good thought: ${g < 60 ? g + ' minutes' : (g / 60).toFixed(g % 60 ? 1 : 0) + ' hours'}`} value={g} min={10} max={600} onChange={v => setG(Math.round(v / 10) * 10)} />
    <Slide label={`Harmful thought: ${b} hours`} value={b} min={0} max={10} onChange={setB} />
    <Result>{g <= 20 && b >= 9 ? 'One block against sixty. This is the sum he does in paragraph 19.' : Math.abs(gm - bad) < 4 ? 'Level. You did not need to win every hour.' : gm > bad ? 'It has gone over to the other side. Now a bad hour is only a bad hour.' : 'Still heavy on the right. Notice which is easier: adding on the left, or taking away on the right.'}</Result>
  </>
}
const BACK = ['The battleship. “All is silence.” It appears simply to be there.', 'The plates. Thousands of people rolled, carried and joined them.', 'The ore. It lay under a hill for longer than there have been ships.', 'The drawing. Here it is no longer steel. It is “something intangible”.', 'The assembly. Somebody moved a bill, and somebody spoke against it.', 'You. They sit there because people like you sent them.', 'The law. A thing floats when it pushes aside its own weight of water. If nobody had found that out, no ship.']
const Ship: Lab = ({ show }) => {
  const [i, set] = useState(0), g = [[1, 0, 0, 0, 0, 0], [0.8, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0], [0, 0, 0.8, 0, 0, 0], [0, 0, 0, 0.9, 0, 0], [0, 0, 0, 0.12, 1, 0], [0, 0, 0, 0, 0, 1]][i]
  useEffect(() => show({ gain: g, pose: [i === 0 ? 0 : 1, 0], world: { step: i } }), [i, show])
  return <>
    <Slide label="How far back?" value={i} min={0} max={6} onChange={set} ends={['The thing', 'What it rests on']} text={BACK[i]} />
    <Result>{BACK[i]}</Result>
  </>
}

export const part08: ChapterData = {
  part: 8, title: 'The Law of Thought', place: 'lattice',
  theme: { '--ground': '#1d1a57', '--deep': '#100e36', '--ink': '#f3f3ff', '--soft': '#bdbcf0', '--light': '#ffd9a0', '--light-ink': '#2b1c05', '--plate': '#2b2880' },
  opening: 'You may think whatever you like. What comes of it is not up to you.',
  letterAfter: <><p>“Immutable” means that the law makes no exceptions and has no favourites. He finds this good news. If results came at random, there would be nothing to learn.</p><p className="key">You choose the thought. After that the choosing is over. The two sides of the valley are here so that you can try it, before you try it at home.</p></>,
  sections: [
    { id: 'rule', title: 'Free choice, fixed law', range: [1, 5], quote: [3, 4], swarm: 'fancy', Lab: Rule, first: true,
      body: <p>Two hundred points on a circle, and one rule: join each point to the one that is <em>so many</em> times as far round. You choose how many.</p>,
      known: <p>In mathematics the result really cannot fail. In a life it can. He writes that a line of thought “cannot fail to produce its result in the character, health and circumstances of the individual”. Habits of thought do shape character a good deal, circumstances partly, and health much less than he believed.</p>,
      deeper: <p>His test for a thought has two questions: is it necessary, and will it do good to everyone it touches? He quotes a newspaper writer on keeping the door shut. The advice was good before there were telephones. It is better now.</p> },
    { id: 'imagination', title: 'Imagination is labour', range: [6, 15], quote: [9, 12, 14], swarm: 'fancy', Lab: Labour,
      body: <p>He praises imagination for eight paragraphs, and then suddenly draws a hard line through it. There are two kinds, and from the inside they feel the same.</p>,
      known: <p>He is too hard on daydreaming. Research on mind-wandering links it to planning and to fresh ideas, as well as to low mood when it goes round in circles. It is no road to “mental disaster”. But his main point holds. The dreaming does not lay the span.</p>,
      deeper: <p>In paragraph 9 precedent speaks first and experience answers. Notice the order. Whatever you want to do, somebody will give you a sound historical reason why not.</p> },
    { id: 'hours', title: 'Ten hours, ten minutes', range: [16, 27], quote: [18, 19], swarm: 'fancy', Lab: Balance,
      body: <p>This is the heart of Part One again, now with numbers. It is not what you think in your best moment that counts. It is what you think most of the time.</p>,
      known: <p>Thoughts are not equal blocks. Unpleasant things usually weigh more in the mind than pleasant ones, so the balance is a sketch. And please do not weigh your days in this way if you are depressed. Then dark thoughts are a symptom, not a debt, and there is good help for it.</p>,
      deeper: <p>In paragraph 21 he makes gentle fun of people who count glasses of water and avoid draughts. A century later the water is still being counted. But food, movement and sleep do matter to mind and body, and more than he allows.</p> },
    { id: 'battleship', title: 'The battleship, backwards', range: [28, 33], quote: [29, 32], swarm: 'warship', Lab: Ship,
      body: <p>This is the exercise for the week, and one of the best in the course. Take something solid, and walk back along the line of thoughts that it came from.</p>,
      known: <p>The law in paragraph 32 is muddled. What is quoted is the definition of specific gravity. The law that makes ships float is that of Archimedes: a body in water is pushed up by the weight of the water it displaces. It was known two thousand years before the first steel ship.</p>,
      deeper: <p>Haanel has the Secretary of War order this ship. Many later printings make him the Secretary of Defense and add aircraft carriers, which Haanel never saw. A book, too, has a long line of hands behind it. The words here are from the edition of 1919.</p> },
  ],
  lamps: 'Ten lights are set where the lines cross. Each question you try lights one.',
  notes: { 71: 'He gives three definitions in a row. The first is the strictest.', 72: 'The ideal comes out of imagination, and the future comes out of the ideal.', 73: 'Use it and feed it. What did you read this week?', 74: 'The cloud and the bridge.', 75: 'He means every mistake. A generous thought: nobody errs on purpose.', 76: 'Not what you have collected, but what you have thought through.', 77: 'He says it is mind, and that thoughts are the building material.', 78: 'Held steadily, not held once.', 79: 'You practised it on a ship. Try it on a spoon.', 80: 'A large promise for a quiet exercise. Insight, at least, is likely.' },
  checks: [
    { ask: 'What exactly are you free to do, according to this part?', options: [{ text: 'Choose the thought', right: true, why: 'Yes. “You may freely choose what you think”.' }, { text: 'Choose the result', why: 'The figure is drawn by the rule. You only gave it the number.' }, { text: 'Neither, because everything is governed by law', why: 'Law governs the step from thought to result. The first step is yours.' }] },
    { ask: 'Two people imagine opening a bakery. Which one is using imagination in his sense?', options: [{ text: 'The one who sees the queue outside and the newspaper article', why: 'Pleasant, and it lays no span.' }, { text: 'The one who sees four in the morning, the ovens, and the price of flour', right: true, why: 'Yes. “Constructive imagination means mental labor”.' }, { text: 'Both, because all pictures are equal', why: 'Paragraph 14 is there to deny exactly that.' }] },
    { ask: 'You feel fine in the ten minutes when you read something wise, and irritable for the rest of the day. What does the balance suggest?', options: [{ text: 'Read for twenty minutes', why: 'Two blocks against sixty.' }, { text: 'Stop reading, since it does not help', why: 'It is on the right side of the balance. It is just light.' }, { text: 'Look at the irritable hours, and change one of them', right: true, why: 'Yes. That is where the weight is.' }] },
  ],
  close: {
    idea: 'You set the number, and the law draws the figure. So put your care where you have a choice: into what you think for most of the day, and into imagining things thoroughly enough that they can be built.',
    principles: [{ text: 'Choose the thought freely. The result follows a law.', ref: 3 }, { text: 'Imagination builds; daydreaming drifts.', ref: 14 }, { text: 'Your usual state of mind outweighs your best moments.', ref: 18 }, { text: 'Everything you see is an effect. Look for its cause.', ref: 29 }],
    practice: { paras: [30, 31], minutes: [10, 15, 20, 5], tip: 'A battleship was the marvel of his day, and a weapon. You can take anything made: a bridge, a loaf of bread, the chair beneath you. Keep asking who, and why, until you come to a thought. It never takes long.' },
    reflect: 'Pick one object within reach. Whose thought was it first?' },
  passage: { lines: ['Stand back. The whole of it is one shape.', 'It folds, along its own lines.', 'It is as small as a seed. That is all a seed is.'] },
}
