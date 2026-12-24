import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide, Toggles } from '../ui/controls'

const Cases: Lab = ({ show }) => {
  const [n, set] = useState(1), [g, guess] = useState('')
  useEffect(() => show({ world: { seen: Math.pow(n / 100, 2) * 0.98 + 0.0012, mark: g ? 1 : 0 } }), [n, g, show])
  return <>
    <Slide label="How many cases will you look at?" value={n} min={1} onChange={v => { set(v); guess('') }} ends={['A few', 'All of them']} text={`${n} percent`} />
    <Choice label="Something under the ground is turning them. Where is it?" value={g} options={[['l', 'On the left'], ['m', 'In the middle'], ['r', 'On the right']]} onChange={guess} />
    <Result>{g === 'r' ? n < 25 ? 'Right, and lucky. With so few cases you could have argued for any of them.' : 'There it is. No single filing told you. Each one leaned a little, and the leaning added up.' : g ? 'It is on the right. Look at more of them, and compare the way they lean.' : n < 12 ? 'One filing lies as it lies. It could mean anything.' : n < 50 ? 'A lean here and there. You might be imagining it.' : 'Do not look at any one of them. Look at all of them, a little out of focus.'}</Result>
  </>
}
const Planet: Lab = ({ show }) => {
  const [a, set] = useState(20), ang = a / 100 * Math.PI * 2, off = Math.abs(Math.atan2(Math.sin(ang - 2.2), Math.cos(ang - 2.2))), fit = Math.max(0, 1 - off / 0.55), ok = off < 0.16
  useEffect(() => show({ world: { ang, found: ok ? 1 : fit * 0.8 } }), [ang, fit, ok, show])
  return <>
    <Slide label="Move a planet that nobody has seen" value={a} onChange={set} ends={['Once round', 'and back again']} text={ok ? 'the path fits' : `${a} percent of the way round`} />
    <Result>{ok ? 'Now the worked-out path lies on the observed one. In 1846 an astronomer in Berlin pointed a telescope there, and found Neptune the same night.' : fit > 0.2 ? 'The line is starting to bend. Closer.' : 'The dots are where Uranus was seen. The line is where it ought to have been. In one place they do not agree.'}</Result>
  </>
}
const BACK = ['The shop is open. Someone is paying you.', 'So just before that, there was stock on the shelves.', 'So before that, you had signed for the room.', 'So before that, you knew three numbers: rent, cost, price.', 'So before that, you made a telephone call. That one could be tomorrow at ten.']
const AsIf: Lab = ({ show }) => {
  const [k, set] = useState(0)
  useEffect(() => show({ world: { back: k, finish: k ? 1 : 0 } }), [k, show])
  return <>
    <div className="row"><button className="btn" disabled={k > 4} onClick={() => set(k + 1)}>{k ? 'What had to be true just before?' : 'Suppose it is already done'}</button>{k > 0 && <button className="link" onClick={() => set(0)}>Start again</button>}</div>
    <Result>{k ? BACK[k - 1] : 'From here, the filings point everywhere. You could set off in any direction, and be busy.'}</Result>
  </>
}
const SAY = ['Mark: believe that ye receive them', 'Paul: the evidence of things not seen', 'Haanel: thought correlates with its object']
const Words3: Lab = ({ show }) => {
  const [on, set] = useState<string[]>([SAY[0]]), n = on.length
  useEffect(() => show({ world: { a: +on.includes(SAY[0]), b: +on.includes(SAY[1]), c: +on.includes(SAY[2]) } }), [on, show])
  return <>
    <Toggles label="Lay the statements over one another" options={SAY} on={on} onChange={set} />
    <Result>{n === 3 ? 'All three pull towards the same middle: hold the thing as real before you can see it. They also keep their own centres. Mark is about asking God, Paul describes what faith is, and Haanel claims a law of nature.' : n === 2 ? 'Two patterns, and lines running between them. Add the third.' : n === 1 ? 'By itself it draws everything towards itself, as a good sentence does.' : 'Nothing is pulling here.'}</Result>
  </>
}

export const part11: ChapterData = {
  part: 11, title: 'The Law of Attraction', place: 'filings',
  theme: { '--ground': '#33231a', '--deep': '#1a110c', '--ink': '#fdf1e4', '--soft': '#e2c3a8', '--light': '#ffb27a', '--light-ink': '#2a1407', '--plate': '#4a3324' },
  opening: 'Dusk on a plain of iron filings. Something in your hand is pulling on them. Move, and see.',
  letterAfter: <><p>He sets out as a scientist would: compare many cases, and see what they have in common. Then he takes one step more, and asks you to begin from the finished thing.</p><p className="key">Watch for the place where he changes from one to the other. The filings are a picture of attraction, and not evidence for it.</p></>,
  sections: [
    { id: 'factor', title: 'The common factor', range: [1, 7], quote: [1, 3], swarm: 'uranus', Lab: Cases,
      body: <p>Before he claims anything, he explains how one finds anything out. Put many cases side by side, and look for what they have in common.</p>,
      known: <><p>This is a fair description of induction. What it cannot do is prove itself complete: the next case may be different. That is why science also tries to break its own rules.</p><p>It is also a rule about many. Good surveys can estimate what a crowd will do, with a margin of error. They cannot say what <em>you</em> will do.</p></>,
      deeper: <p>Notice that he puts the test into your hands. If induction is the dividing line between superstition and intelligence, then the law of attraction has to stand on the right side of it as well. Count the times it failed, too.</p> },
    { id: 'planet', title: 'The missing planet', range: [8, 15], quote: [8, 9], swarm: 'uranus', Lab: Planet, first: true,
      body: <p>Two detective stories. A tooth that needs an animal, and a planet that needs another planet.</p>,
      known: <><p>Both stories are true in outline. Cuvier could tell a great deal from a few bones, though not a whole animal from any tooth. Le Verrier worked out the place of Neptune with paper and ink, and it was found within one degree.</p><p>But the want did not create the planet. It had been there for billions of years. What the want produced was a very good question.</p></>,
      deeper: <p>Le Verrier tried the same method again. Mercury, too, strayed from its path, and he predicted a planet called Vulcan to explain it. It was never found, because it does not exist. Einstein explained the difference in 1915, one year before this book.</p> },
    { id: 'asif', title: 'As if already so', range: [16, 19], quote: [16, 18], swarm: 'uranus', Lab: AsIf, first: true,
      body: <p>Here is the odd grammar at the heart of the book: believe that you <em>have received</em>, and you <em>shall have</em>. The past comes first, and the future follows.</p>,
      known: <><p>There is a version of this that works. Imagine the thing finished, and then ask what had to happen just before, again and again, until you reach something you can do tomorrow. Planners call it working backwards.</p><p>There is also a version that does not. In experiments, people who only enjoyed the picture of success often tried less hard and achieved less. Picturing the obstacle as well made the difference.</p></>,
      deeper: <p>“If left undisturbed”, he says, the seed will germinate. A gardener would add: undisturbed is not the same as unwatered.</p> },
    { id: 'wordings', title: 'Many wordings', range: [20, 33], quote: [23, 25], swarm: 'uranus', Lab: Words3,
      body: <p>He is not worried that the old religious words and the new scientific ones sound different. Truth, he thinks, needs many statements.</p>,
      known: <><p>This is generous, and it hides a jump. The first two sentences come from scripture and speak of faith. The third is called “modern science”, and no science has ever stated it. Sounding alike is not the same as being the same.</p><p>His hopes for the “new era” were written shortly before and during a world war. Nobody knew.</p></>,
      deeper: <p>Paragraph 33 is quietly the best thing here: “humility is a large part of Wisdom.” It sits a little oddly among the promises of mastery. Perhaps that is why he put it there.</p> },
  ],
  lamps: 'Ten small coppers lie along the way out. Each question you try lights one.',
  notes: { 101: 'Many cases, one common factor. You did it with filings.', 102: 'A reign of law. He means that nature stopped being a matter of moods.', 103: 'Wants steer us. Which ones are steering you is worth knowing.', 104: 'His formula. “Unerring” is his word and not ours.', 105: 'He names three great teachers. Whether they would have agreed with one another is another matter.', 106: 'The seed again, from Part Nine.', 107: 'By this he means that it always holds. For that he would have to show the cases, and he does not.', 108: 'From the letter to the Hebrews. Tradition gave it to Paul. Scholars now doubt that he wrote it.', 109: 'Here faith is the cause, and attraction is the way it works.', 110: 'He gives the same answer as for induction. For him the two belong together.' },
  checks: [
    { ask: 'A friend says: “I thought of my cousin and she rang. Thoughts attract.” What would induction ask?', options: [{ text: 'How strongly they were thinking of her', why: 'That looks deeper into one case. Induction needs more cases.' }, { text: 'How often they thought of her and she did not ring', right: true, why: 'Yes. The cases that did not fit are the ones nobody mentions.' }, { text: 'Whether the cousin believes in it', why: 'It would not change the count.' }] },
    { ask: 'How did the want of a planet lead to Neptune?', options: [{ text: 'It told people exactly where to look', right: true, why: 'Yes. A clear want makes a precise question, and then someone has to look.' }, { text: 'It brought the planet into being', why: 'It had been circling there all along.' }, { text: 'By luck', why: 'Within one degree is not luck. It was months of arithmetic.' }] },
    { ask: 'Which of these accounts of how a thought changes your life could you check by watching?', options: [{ text: 'It sends out waves, and events obey', why: 'Nobody has found the waves, and there is no way to watch them.' }, { text: 'It shapes whom you spend time with, and they shape what happens to you', right: true, why: 'Yes: thought, companions, surroundings, conditions. Every link is one that you could watch.' }, { text: 'It has no effect until you act alone', why: 'Company comes earlier. A mood in the room changes what other people do.' }] },
  ],
  close: {
    idea: 'What you keep in mind turns you a little, and the people and places you turn towards turn you further. Look at many cases before you believe a rule. When you want something, start from the end and walk back until you reach tomorrow morning.',
    principles: [{ text: 'Compare many cases, and find the common factor.', ref: 1 }, { text: 'A clear want asks a precise question.', ref: 10 }, { text: 'Begin from the finished thing.', ref: 18 }, { text: 'Humility is a large part of wisdom.', ref: 33 }],
    practice: { paras: [34], minutes: [5, 10, 15, 20], tip: 'If the religious words are not yours, take the sentence “to be equal to the occasion, to rise to the emergency”, which is his own reading of them. Then ask what the finished thing looks like, and what comes just before it.' },
    reflect: 'Who are the five people nearest to you? Which way do they turn you?' },
  passage: { lines: ['The magnet goes ahead of you now, and stops.', 'Every filing on the plain turns to look at one place.', 'It gets dark around it. What is left is a single beam.'] },
}
