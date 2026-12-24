import { useEffect, useState } from 'react'
import { save, useSaved } from '../store'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result } from '../ui/controls'

const T: [string, string][] = [['Health', 'A body that lets you do things. Ask anyone in pain which of the three comes first.'], ['Wealth', 'Enough, not endless. He says himself that what is sufficient for one is “absolute and painful lack for another”.'], ['Love', 'Some would put it first, he says. In paragraph 16 he adds the only method: give it.']]
const Trio: Lab = ({ show }) => {
  const [i, set] = useState(''), k = i === '' ? -1 : +i
  useEffect(() => show({ gain: [0, 1, 2].map(j => k < 0 ? 0.4 : j === k ? 0.95 : 0.16), pulse: [0, 1, 2].map(j => j === k ? 1 : 0.1) }), [k, show])
  return <><Choice label="Three roots of one plant. Water one" value={i} options={T.map((t, j) => [String(j), t[0]])} onChange={set} /><Result>{k < 0 ? 'He says that there are only three things anybody can want. See whether you can think of a fourth.' : T[k][1]} {k >= 0 && 'They all meet in the same stem.'}</Result></>
}
const Ground: Lab = ({ show }) => {
  const [h, set] = useState('')
  useEffect(() => show({ world: { hollow: h === 'hollow' ? 1 : 0 } }), [h, show])
  return <>
    <Choice label="Same seed, same water. Plant it in" value={h} options={[['firm', 'Firm ground'], ['hollow', 'Ground that sounds hollow']]} onChange={set} />
    <Result>{h === 'firm' ? 'It holds. You could say in advance how this plant will behave in wind. That is what he means by a true premise.' : h === 'hollow' ? 'At first it looked no different. Then the ground was not there. The plant did nothing wrong.' : 'A premise is whatever you are standing on when you decide something. You cannot see it from above.'}</Result>
  </>
}
const Rings: Lab = ({ show }) => {
  const s = useSaved(), key = 'Part 9 affirmation', text = s.notes[key] ?? '', [n, set] = useState(0)
  useEffect(() => show({ world: { rings: n } }), [n, show])
  return <>
    <label className="field">Your own sentence, true enough that you do not argue with it<input type="text" maxLength={140} value={text} placeholder="For example: I can do the next small thing" onChange={e => save({ notes: { ...s.notes, [key]: e.target.value } })} /></label>
    <div className="row"><button className="btn" onClick={() => set(Math.min(12, n + 1))}>Say it once, slowly</button>{n > 0 && <button className="link" onClick={() => set(0)}>Start again</button>}</div>
    <Result>{n === 0 ? 'A young stem, cut across. Trees keep count like this, one ring at a time.' : n < 5 ? `${n}. You can see each one being added. You cannot feel it yet.` : n < 12 ? `${n}. The first ones are deep inside now. Nothing has replaced them. They have been grown over.` : 'Twelve. No single ring made it strong. Ask yourself which one you would leave out.'}</Result>
  </>
}
const Letter: Lab = ({ show }) => {
  const [v, set] = useState('0')
  useEffect(() => show({ world: { others: +v } }), [v, show])
  return <>
    <Choice label="What does the letter show us?" value={v} options={[['0', 'The one who wrote'], ['1', 'Those who also recovered'], ['2', 'Everyone who tried']]} onChange={set} />
    <Result>{v === '0' ? 'One flower, wide open. He was told that he would not live, he repeated a sentence for years, and he stands straight. There is no reason to doubt that he was grateful.' : v === '1' ? 'Others recovered as well, some without any sentence. They had no reason to write to Haanel, so we never hear of them.' : 'And some repeated the words faithfully and did not recover. Nobody prints their letters. From one letter you cannot tell what made the difference.'}</Result>
  </>
}

export const part09: ChapterData = {
  part: 9, title: 'The Law of Growth', place: 'soil',
  theme: { '--ground': '#2a1a10', '--deep': '#170d07', '--ink': '#fbf3e2', '--soft': '#dcc6a3', '--light': '#ffd98a', '--light-ink': '#2b1a04', '--plate': '#3d2817' },
  opening: 'You are as small as a seed, a long way down. There is only one direction to go.',
  letterAfter: <><p>Three things, he says, are all that anyone needs. Guess them before you scroll on. Most people get two.</p><p className="key">His tool is the affirmation: one sentence, repeated until it is part of you. In this part you will test it, and also test what he claims for it.</p></>,
  sections: [
    { id: 'three', title: 'Three desires', range: [1, 5], quote: [2, 3], swarm: 'trio', Lab: Trio,
      body: <p>Take any wish you like and follow it down. He believes that you will always come to one of three roots.</p>,
      known: <p>Notice how he explains poverty in paragraph 2: nature gives enough, and any lack is “the limitation which has been made by an artificial method of distribution.” He is talking about how people share things out, and not about what the poor are thinking.</p>,
      deeper: <p>Modern lists of human needs are longer. They usually include having some say over your own life, being good at something, and belonging. You could fit those under his three, but you would have to push.</p> },
    { id: 'ground', title: 'Ground that holds', range: [6, 10], quote: [6, 8], swarm: 'stand', Lab: Ground, first: true,
      body: <p>To think correctly, he says, you must stand on something true. This may be the most useful page in the course for everyday decisions.</p>,
      known: <p>He goes from truth in the ordinary sense, facts, to Truth with a capital letter, the Infinite, without a pause. The first can be checked. The second is his faith. The advice about business and social life needs only the first.</p>,
      deeper: <p>Try paragraph 8 on a real plan. Write down the one thing that has to be true for it to work. If you find yourself hoping that nobody will ask about it, the ground is hollow.</p> },
    { id: 'affirmation', title: 'The affirmation', range: [11, 17], quote: [11, 16], swarm: 'stand', Lab: Rings,
      body: <p>Now the sentence itself, the best known in the course: “I am whole, perfect, strong, powerful, loving, harmonious and happy.” He calls it “an exact scientific statement”.</p>,
      known: <><p>It is not a scientific statement. And paragraph 11 says that seeing health makes every cell healthy. It does not. If you are ill, see a doctor, whatever sentence you use.</p><p>Studies of self-affirmation are mixed. For people who already feel fairly well, grand positive sentences can help a little. In one well-known study they made people with low self-esteem feel worse. Sentences you can believe, and reminders of what you value, do better.</p></>,
      deeper: <p>That is why you were asked for your own sentence. “I can do the next small thing” is humbler than his. On a bad day it has one advantage: it is true.</p> },
    { id: 'stranger', title: 'A letter from a stranger', range: [18, 31], quote: [22, 24, 28], swarm: 'patients', Lab: Letter,
      body: <p>Daylight. Haanel steps aside here, and lets somebody else speak: Frederick Andrews, who had been a very sick boy.</p>,
      known: <><p>It is a moving letter, and it is one letter. He also had a mother who would not give up and doctors who went on treating him for years. Some illnesses of childhood improve with growth.</p><p>His line about defects, “we have no one to blame but ourselves”, is unfair and untrue. Nobody chooses to be ill, and no one who stays ill has thought wrongly.</p></>,
      deeper: <p>Andrews has one piece of advice that holds up very well: “I never could find any help in denials.” Telling yourself <em>not</em> to think of something keeps it in the room. Turning to something else lets it leave.</p> },
  ],
  lamps: 'Ten drops of light hang along the stem. Each question you try lights one.',
  notes: { 81: 'Four words that you could spend a year on.', 82: 'Thinking first, then action. He never leaves out the action.', 83: 'He says every transaction. It includes the ones at home.', 84: 'You can say what will happen, as you can with a plant on firm ground.', 85: 'He does not say that it always ends badly. He says that you cannot know, which is worse.', 86: 'A religious answer. For daily use, his own later word is better: observation.', 87: 'By his definition. In ordinary speech a statement is true when it agrees with the facts.', 88: 'Paragraph 17 is kinder: bring great ideas into touch with “the so-called lesser things of life”.', 89: 'You can use them on the street cars, he says, and nobody will notice.', 90: 'Recognition and willingness. No talent is needed.' },
  checks: [
    { ask: 'A friend plans to live on the income from a shop that has never made a profit, and says it will be fine. What would paragraph 8 ask?', options: [{ text: 'How strongly they believe in it', why: 'Belief does not make hollow ground firm.' }, { text: 'Whether they know that the premise is true', right: true, why: 'Yes. On a premise “which he knows to be false”, even the best mind loses its way.' }, { text: 'Whether they have an affirmation', why: 'Later, perhaps. First the ground.' }] },
    { ask: 'Which sentence is most likely to help someone who feels like a failure this morning?', options: [{ text: '“I am perfect and nothing can stop me.”', why: 'It is his style. For someone who feels low, it often starts an argument inside, and the argument is lost.' }, { text: '“I must not think that I am a failure.”', why: 'A denial. Andrews “never could find any help” in those.' }, { text: '“I got through yesterday, and I can start with one thing.”', right: true, why: 'Yes. You can say it without flinching, so you can go on saying it.' }] },
    { ask: 'What can we fairly conclude from the letter?', options: [{ text: 'That he recovered, and that the sentence mattered to him', right: true, why: 'Yes. Both are worth respecting, and neither tells us what cured him.' }, { text: 'That the sentence cures illness', why: 'For that we would need to hear from everyone who said it.' }, { text: 'That he made it up', why: 'We have no reason to think so. Doubting the conclusion does not mean doubting the person.' }] },
  ],
  close: {
    idea: 'Things grow from what is underneath. Stand on something true, choose one sentence you can honestly repeat, and add a ring each day. And when someone tells you what worked for them, be glad, and ask about the others.',
    principles: [{ text: 'Truth is the only ground that holds.', ref: 6 }, { text: 'Repetition makes a thought part of you.', ref: 24 }, { text: 'Turn to something better. Do not fight the thought.', ref: 28 }, { text: 'To get love, give it.', ref: 16 }],
    practice: { paras: [32, 33, 34], minutes: [10, 15, 20, 5], tip: 'Let it take its time. If you get no further than the seed splitting open, that is a good evening. Some people find the smell comes before the picture.' },
    reflect: 'What are you standing on, in the decision you are making now? Have you knocked on it?' },
  passage: { lines: ['It has flowered. You can let go of the stem.', 'Beside it, someone has pushed a marker into the ground.', 'It stands on its edge, in full sun. One touch would tip it.'] },
}
