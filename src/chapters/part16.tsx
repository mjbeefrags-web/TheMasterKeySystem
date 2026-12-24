import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide, Toggles } from '../ui/controls'

const Coin: Lab = ({ show }) => {
  const [v, set] = useState('keep')
  useEffect(() => show({ world: { send: v === 'send' ? 1 : 0 } }), [v, show])
  return <>
    <Choice label="One gold coin, and seven people at the table" value={v} options={[['keep', 'Keep it safe'], ['send', 'Spend it']]} onChange={set} />
    <Result>{v === 'keep' ? 'You have a coin. That is quite true, and nothing else happens.' : 'It pays the baker, who pays the miller, who pays the smith. Round it goes, and there is still only one coin. Seven people have had what they needed.'}</Result>
  </>
}
const LINE: [string, string][] = [['Nothing yet', 'Open air. People have told him that it is empty out there, and they are right.'], ['Idealize', 'Where should it go? A row of dots, from here to there. No detail, and a clear direction.'], ['Visualize', 'Now every arch. “Did you actually vision to yourself the whole thing?” “Yes.”'], ['Materialize', 'Stone, iron and a train. Thousands of people carried it here, and hundreds of them died in storms. The interview does not mention them.']]
const Track: Lab = ({ show }) => {
  const [i, set] = useState('0')
  useEffect(() => show({ world: { track: [0, 0.35, 1, 2][+i] } }), [i, show])
  return <>
    <Choice label="Mr Flagler wants a railway across the sea" value={i} options={LINE.map((l, j) => [String(j), l[0]])} onChange={set} />
    <Result>{LINE[+i][1]}</Result>
  </>
}
const Dials: Lab = ({ show }) => {
  const [f, setF] = useState(10), [q, setQ] = useState(15), [l, setL] = useState(5)
  useEffect(() => show({ world: { form: f / 100, qual: q / 100, life: l / 100 } }), [f, q, l, show])
  const hi = [f, q, l].map(x => x > 65), n = hi.filter(Boolean).length
  return <>
    <div className="trio"><Slide label="Form" value={f} onChange={setF} text={f > 65 ? 'clear' : 'vague'} /><Slide label="Quality" value={q} onChange={setQ} text={q > 65 ? 'strong stuff' : 'poor stuff'} /><Slide label="Vitality" value={l} onChange={setL} text={l > 65 ? 'full of feeling' : 'little feeling'} /></div>
    <Result>{n === 3 ? 'A clear picture, made of good material, and you care about it. A thought like this gets you out of a chair.' : n === 0 ? '“I should do something about my life sometime.” Every one of us has a drawer full of these.' : hi[2] && !hi[0] ? 'A great deal of feeling, and no shape. It lights up the whole room, and nobody knows what it is.' : hi[0] && !hi[2] ? 'You could draw it to the inch. You do not much mind whether it happens.' : hi[0] || hi[2] ? 'Clear and warm, but look at what it is made of. Is it something you would be glad to have wanted?' : 'Good material, lying about.'}</Result>
  </>
}
const IDEAS: [string, boolean, string][] = [
  ['Life changes every seven years', false, 'Tested, it bursts. Bodies and lives change at all sorts of ages. Seven is a number people are fond of.'],
  ['Seeing the finished thing helps you plan it', true, 'It holds. That is how builders, cooks and surgeons work.'],
  ['Every fortune comes from spiritual power', false, 'It bursts. He names three rich men who began poor. We would also have to count the poor who thought well and stayed poor.'],
  ['Wealth is a means, and not an end', true, 'It holds, although it is a judgement and not a measurement. Hardly anybody says at the end that they wish they had been richer.'],
  ['Visualizing compels success', false, 'It bursts. Compels is the trouble. It helps some people to do some things.']]
const Test: Lab = ({ show }) => {
  const [on, set] = useState(IDEAS.map(i => i[0])), [last, setLast] = useState(-1)
  useEffect(() => show({ world: Object.fromEntries(IDEAS.map((x, i) => [`k${i}`, on.includes(x[0]) ? 1 : 0])) }), [on, show])
  const right = IDEAS.every(x => on.includes(x[0]) === x[1])
  return <>
    <Toggles label="Five bright ideas from this part. Let go of those that do not stand up" options={IDEAS.map(i => i[0])} on={on} onChange={v => { setLast(IDEAS.findIndex(x => on.includes(x[0]) !== v.includes(x[0]))); set(v) }} />
    <Result>{right ? 'Those two we would keep. You may judge differently. What matters is that you looked.' : last < 0 ? 'They are all pretty. He asks you for “a searching analysis” of every one, and that has to include his.' : IDEAS[last][2]}</Result>
  </>
}

export const part16: ChapterData = {
  part: 16, title: 'What Wealth Is For', place: 'clock', bright: () => true,
  theme: { '--ground': '#dbe4ea', '--deep': '#fdfcf6', '--ink': '#1b2741', '--soft': '#4b5872', '--light': '#7a4f0c', '--light-ink': '#fffaf0', '--plate': '#eef1f0' },
  opening: 'You are inside a clock. It stands above the clouds, and it is not in any hurry.',
  letterAfter: <><p>For a man who promises wealth, he is stern about it. Money that comes too early, he says, is only “the forerunner of humiliation and disaster”.</p><p className="key">Why a clock? In many later printings this part opens with a theory that life runs in sevens: seven years an infant, seven a child, and so on round the dial. There is no such law. What remains is worth having: a life has seasons, and a bad year is not the end of the turning.</p></>,
  sections: [
    { id: 'coin', title: 'A servant, not a master', range: [1, 7], quote: [1, 5], swarm: 'line', Lab: Coin,
      body: <p>From a book that promises wealth, here is a cool look at it. Money is worth something when it moves, and only for what it brings.</p>,
      known: <><p>“Wealth is a product of labor” is close to what economists of his century taught. He does not ask whose labour. Carnegie’s fortune was made by thousands of people, many of whom worked twelve hours a day.</p><p>He says that wealth adds little to happiness. Today’s studies find something in between: going from too little to enough makes a large difference, and after that each step counts for less.</p></>,
      deeper: <p>Compare paragraph 7, where great fortunes come from “superior and truly spiritual power”, with paragraph 1. They do not sit easily together. He quotes the first from Prentice Mulford, and the second is his own.</p> },
    { id: 'track', title: 'The whole line at once', range: [8, 13], quote: [8, 9], swarm: 'line', Lab: Track,
      body: <p>Three steps: idealize, visualize, materialize. His witness is Henry Flagler, who built a railway over the open sea to Key West.</p>,
      known: <><p>Rehearsing something in your mind does help. Musicians and athletes use it, and it works best together with real practice.</p><p>The railway was real too. It opened in 1912, and a hurricane destroyed it in 1935. Paragraph 13, on “premature wealth”, says that we cannot keep what we have not earned. Plenty of people have, and plenty who earned it have lost it.</p></>,
      deeper: <p>See how short the interview is. The reporter asks four times whether he <em>really</em> saw it. The old man says “Yes” and “Very clearly.” People who can do this tend not to find it remarkable.</p> },
    { id: 'dials', title: 'Form, quality, vitality', range: [14, 27], quote: [18, 21], swarm: 'line', Lab: Dials, first: true,
      body: <p>What makes one thought strong and another weak? He takes thought apart like a watchmaker, and finds three pieces.</p>,
      known: <><p>This is his own scheme, and no laboratory’s. It is still a good checklist. Goals that are clear, that matter to you, and that you feel something about are the ones that people carry through.</p><p>Paragraph 22 says that a destructive thought brings “sickness, disease, and every other form of discord”. An unkind thought will not make you ill. You will have hundreds more, like everybody else.</p></>,
      deeper: <p>Good and evil are “not entities”, he says. He takes them for names that we give to results. Philosophers have argued about this for as long as there have been any. The argument is not over.</p> },
    { id: 'servant', title: 'A good servant', range: [28, 36], quote: [35, 36], swarm: 'line', Lab: Test, first: true,
      body: <p>Then he does something unexpected. He warns you about the very thing he has been teaching. “Imagination is a good servant but a poor master.”</p>,
      known: <><p>Paragraph 35 and the first half of 36 are as good a rule as you will find in this book: accept nothing without analysis. In the lab you used it on him. He asked for it.</p><p>Paragraph 29, a page earlier, calls control of destiny by visualizing “an exact scientific fact”. By the rule in 35 it does not get through.</p></>,
      deeper: <p>He invites you to compare what came of your high motives with what came of your selfish ones, and says that you will “need no further evidence”. It is a worthwhile evening’s work. Write down both columns, including the cases that spoil the pattern.</p> },
  ],
  lamps: 'Ten jewels are set around one of the wheels ahead. Each question you try lights one.',
  notes: { 151: 'Paragraph 1 says labour. Here he says understanding. You may want both.', 152: 'In what it can be exchanged for. The coin had to move.', 153: 'His view. Flagler would perhaps have added some engineers.', 154: 'Use it or lose it. This holds for most of what we can do.', 155: 'He says that realizing the condition inwardly is the way. The first step out of the chair he leaves to you.', 156: 'One word. For him everything hangs on it.', 157: 'You will know this chain by heart by now.', 158: 'He leaves out storms, germs and accidents.', 159: 'Notice the word scientific. Paragraph 36 tells you what it ought to mean.', 160: 'It is not what a scientist would say. In paragraph 36 he comes much closer.' },
  checks: [
    { ask: 'Someone says: “I want to be rich.” What is the first question in this part?', options: [{ text: 'How rich?', why: 'That is a question about size. He asks about direction.' }, { text: 'What for?', right: true, why: 'Yes. Wealth is “a means of accomplishing an end”. Without the end, it is a coin in a drawer.' }, { text: 'Do you deserve it?', why: 'Paragraph 13 comes near to asking this. It is not where he begins.' }] },
    { ask: 'You feel strongly that everything must change, and cannot say how. Which dial is low?', options: [{ text: 'Form', right: true, why: 'Yes. There is plenty of life in it, and it has no edges. Draw one part of it clearly.' }, { text: 'Vitality', why: 'You have more than enough of that.' }, { text: 'Quality', why: 'Perhaps. But you cannot judge the material before there is a shape.' }] },
    { ask: 'What does he want you to do with a brilliant idea?', options: [{ text: 'Trust it, because it came from within', why: 'Here he says the opposite: the plausible ones are the dangerous ones.' }, { text: 'Test it, and keep it only if it stands', right: true, why: 'Yes. “Subject every idea to a searching analysis”.' }, { text: 'Tell nobody', why: 'In Part Two he liked silence. Testing often needs a second pair of eyes.' }] },
  ],
  close: {
    idea: 'Decide what the wealth is for, and it becomes a tool. Picture the thing whole, in good material, with your heart in it. Then test the picture as if it were somebody else’s. And let the clock turn. It does so in any case.',
    principles: [{ text: 'Wealth is a means, and not an end.', ref: 1 }, { text: 'See a thing whole before you build it.', ref: 8 }, { text: 'A thought has form, quality and life.', ref: 18 }, { text: 'Imagination is a good servant but a poor master.', ref: 35 }],
    practice: { paras: [37], minutes: [10, 15, 20, 5], tip: 'Remember an hour in which you were simply content. What did you own in it? Usually it is surprisingly little. Stay in that hour for the whole sitting.' },
    reflect: 'If the money came tomorrow, what would you do on the day after?' },
  passage: { lines: ['The clock is slowing. It has nothing left to prove.', 'The clouds are gone, and there is stone underfoot.', 'The wheels stand still, one behind another, like arches.'] },
}
