import { useEffect, useState } from 'react'
import { save, useSaved } from '../store'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result } from '../ui/controls'

const ODD: [string, string][] = [['A volcano', 'It goes off once in a lifetime, and shows a heat that is there every day. The ground was never as quiet as it looked.'], ['A flash of lightning', 'It lasts less than a second. Where it strikes sand it leaves a branching tube of glass. The same force holds dust to your sleeve.'], ['A giant tooth', 'One tooth, in Siberia. Behind it stands an animal, and behind the animal stands a whole climate that has gone.']]
const Under: Lab = ({ show }) => {
  const [v, set] = useState('')
  useEffect(() => show({ world: { odd: v === '' ? 0 : +v, cut: v === '' ? 0 : 1 } }), [v, show])
  return <>
    <Choice label="Something rare was seen here. Dig under it" value={v} options={ODD.map((o, i) => [String(i), o[0]])} onChange={set} />
    <Result>{v === '' ? 'An ordinary dune. You have probably walked past it.' : ODD[+v][1]}</Result>
  </>
}
const NO: [string, string][] = [['“It is not so.”', 'The wall is grey and solid. It is an answer to people, and not to the thing itself. That is still hanging in the air behind it.'], ['“It is supernatural.”', 'A beautiful wall. Now you may admire it, and nobody has to find out.'], ['“We are not meant to know.”', 'Bars. Columbus, Darwin and Galileo heard this one, he says.']]
const Refuse: Lab = ({ show }) => {
  const [v, set] = useState('')
  useEffect(() => show({ world: { w0: +(v === '0'), w1: +(v === '1'), w2: +(v === '2'), nearer: +(v === 'go') } }), [v, show])
  return <>
    <Choice label="There is a town hanging upside down in the sky" value={v} options={[...NO.map((n, i) => [String(i), n[0]] as [string, string]), ['go', 'Go and look']]} onChange={set} />
    <Result>{v === '' ? 'You can see it. So can the person next to you. What do you say?' : v === 'go' ? 'It is a real town, a long way off, and the right way up. Layers of cold and warm air bend its light on the way to you. The truth is stranger than the wall, and you can use it.' : NO[+v][1]}</Result>
  </>
}
const ASK = ['What do you want?', 'And what would that give you?', 'And what would you have then?', 'And what is that for?']
const Dig: Lab = ({ show }) => {
  const s = useSaved(), at = (i: number) => s.notes[`Part 13 digging ${i + 1}`] ?? '', [k, set] = useState(0), done = k >= 4
  useEffect(() => show({ world: { dig: k } }), [k, show])
  return <>
    {!done && <form className="ask" onSubmit={e => { e.preventDefault(); set(k + 1) }}><label className="field">{ASK[k]}<input key={k} type="text" maxLength={120} value={at(k)} placeholder={['A new car', 'I could leave when I like', 'I would not have to ask', 'Peace'][k]} onChange={e => save({ notes: { ...s.notes, [`Part 13 digging ${k + 1}`]: e.target.value } })} /></label><button className="btn">Dig</button></form>}
    <Result>{done ? <>Water.{at(3) && <> You wrote: “{at(3)}”.</>} People who dig here often come to something like his two words, happiness and harmony. Is the first thing you wrote the only way to it?</> : k ? `You came through “${at(k - 1) || 'a layer of sand'}”. It is cooler down here.` : 'Your answers stay on this device. You can also dig without writing.'}</Result>
    {k > 0 && <button className="link" onClick={() => set(0)}>Fill it in, and start again</button>}
  </>
}
const Give: Lab = ({ show }) => {
  const [v, set] = useState('')
  useEffect(() => show({ world: { flow: v === 'give' ? 1 : 0 } }), [v, show])
  return <>
    <Choice label="You have a little water. The channel in front of you is dry" value={v} options={[['wait', 'Wait until some arrives'], ['give', 'Open your side']]} onChange={set} />
    <Result>{v === 'give' ? 'It leaves by both gates at once. Then it is round, and it is coming in behind you.' : v === 'wait' ? 'The sun climbs. Everyone else along the channel is also waiting.' : 'The channel is a ring. It has no beginning, so somebody has to be one.'}</Result>
  </>
}

export const part13: ChapterData = {
  part: 13, title: 'Dreamers', place: 'dunes', bright: () => true,
  theme: { '--ground': '#f2cdb4', '--deep': '#fff1e2', '--ink': '#3b1a22', '--soft': '#7c4a48', '--light': '#9a2f3f', '--light-ink': '#fff3ea', '--plate': '#fbe2cd' },
  opening: 'Daybreak on open sand. Far off, somebody has drawn a town in the air.',
  letterAfter: <><p>The three dots stand for a printer’s accident. In Haanel’s booklet a line from Part Twelve was set here by mistake, and the first words of this summary are lost. We would rather show the gap than fill it.</p><p className="key">Somebody has to dream the town before it can be built. But this part is mostly about looking: careful, patient, honest looking at the things that do not fit.</p></>,
  sections: [
    { id: 'odd', title: 'The odd fact', range: [1, 11], quote: [1, 8], swarm: 'beneath', Lab: Under,
      body: <p>Science learns most from the exception, he says. The rare thing gives away what the everyday thing is hiding.</p>,
      known: <><p>This is Haanel at his best, and on solid ground. Paragraph 8 could hang in a laboratory: observe “carefully, patiently, accurately”, and only then speak of laws.</p><p>We will hold him to it. Four pages later he says that thought explains every experience there is. By his own rule, he should have shown us the observations first.</p></>,
      deeper: <p>Paragraph 7 lists what the method has done: longer life, less pain, bridges, light at night. Read it slowly. None of these came from one person wishing. They came from many people checking one another’s work.</p> },
    { id: 'refusals', title: 'Three ways not to look', range: [12, 15], quote: [12, 14], swarm: 'mirage', Lab: Refuse, first: true,
      body: <p>When something strange turns up, there are three easy ways to get rid of it. He names all three.</p>,
      known: <><p>There is a fourth, which he misses: accepting an explanation because one likes it. “It must be the power of thought” can also be a wall.</p><p>Some limits are not refusals, either. We do not run experiments that hurt people, however curious we are.</p></>,
      deeper: <p>His list of persecuted pioneers is a mixture. Galileo was tried and kept under house arrest. Darwin was mocked, and also honoured with a grave in Westminster Abbey. Being laughed at does not make an idea right. They laughed at plenty of wrong ideas too.</p> },
    { id: 'want', title: 'What do you really want?', range: [16, 21], quote: [17, 18], swarm: 'mirage', Lab: Dig, first: true,
      body: <p>Sometimes we get the very thing we wanted, and it is not it. So he suggests that you ask what you wanted it for.</p>,
      known: <><p>Later research supports the first half: people are poor at guessing how happy something will make them, and for how long.</p><p>Paragraph 16 is another matter. It says that if we fear disaster, “disaster will be the certain result”. It is not certain, and it is not true. If you are anxious, your fear is not causing the thing you are afraid of.</p></>,
      deeper: <p>Paragraph 19 is refreshingly plain. Nobody can be happy, he says, without health, friends, and enough to live on. This is a long way from telling people to be content with nothing.</p> },
    { id: 'give', title: 'Give first', range: [22, 25], quote: [22, 23], swarm: 'mirage', Lab: Give, first: true,
      body: <p>How does one begin? Like the athlete, he says. Strength comes to the one who first spends some.</p>,
      known: <><p>For exercise this is exact: muscle grows in answer to use. With people it is a tendency. Kindness is often returned, and sometimes it is not. Give what you can afford to give without an answer.</p><p>Notice that he calls giving “simply a mental process”. His own example, the athlete, says otherwise.</p></>,
      deeper: <p>In paragraph 23 he separates idle thinking from constructive thinking. By now you have met this line in every part. The people who drew the town in the sand are the second kind: they drew the town, and then they carried bricks.</p> },
  ],
  lamps: 'Ten lanterns hang along the main street. Each question you try lights one.',
  notes: { 121: 'Look first, then speak of laws. The best sentence in the part.', 122: 'You let the unwelcome facts in. That is the hard half.', 123: 'The ones that do not fit.', 124: 'Reason and experience together. Either one alone goes wrong.', 125: 'Three things that save us the trouble of looking.', 126: 'Rare facts, read as signs of common forces.', 127: 'His answer. By the rule in question 121, it is a claim that is still waiting for its observations.', 128: 'Everything has a cause. True, and it does not tell us which.', 129: 'A very large promise. Compare question 122.', 130: 'Recognition again. In the text he adds that you should not tell the Infinite which road to use.' },
  checks: [
    { ask: 'A gardener notices that one plant in a dying row is healthy. What would paragraph 11 have them do?', options: [{ text: 'Ignore it, since the rest are what matters', why: 'The rest tell you what usually happens. This one can tell you why.' }, { text: 'Look at that one most closely', right: true, why: 'Yes. The exception is where the rule shows through.' }, { text: 'Tell everybody that it is a miracle', why: 'The second wall. Nobody will check the soil.' }] },
    { ask: 'Haanel says that thought explains every possible experience. What is the most Haanel-like reply?', options: [{ text: '“It is not so.”', why: 'His first refusal. It ends the conversation.' }, { text: '“Show me the individual facts, all of them, including the ones that do not fit.”', right: true, why: 'Yes. It is his own standard, from paragraphs 8 and 10.' }, { text: '“You are an authority, so I accept it.”', why: 'Precedent. The method was meant to destroy that.' }] },
    { ask: 'You got the job you had longed for, and you feel flat. What does paragraph 17 suggest?', options: [{ text: 'You did not want it strongly enough', why: 'You did get it. The wanting worked.' }, { text: 'Ask what you hoped the job would bring', right: true, why: 'Yes. That is further down, and there may be other ways to reach it.' }, { text: 'Look for a bigger job', why: 'Perhaps. But first find out what you are digging for.' }] },
  ],
  close: {
    idea: 'A dream that lasts is made of two things: a picture that nobody else can see yet, and a great deal of honest looking. Welcome the fact that does not fit. Ask what the wish is for. Then give something first.',
    principles: [{ text: 'Observe carefully before you speak of laws.', ref: 8 }, { text: 'Do not send unwelcome facts away.', ref: 10 }, { text: 'Look beneath the thing you want.', ref: 18 }, { text: 'Give first.', ref: 22 }],
    practice: { paras: [26, 27], minutes: [10, 15, 20, 5], tip: 'You are asked to feel that you are a part of something whole. If the religious words are not yours, begin with something you can check: the air you are breathing was in other people an hour ago. Stay with that for a while.' },
    reflect: 'What have you noticed lately that does not fit what you believe? What did you do with it?' },
  passage: { lines: ['The town is awake, and you have walked right through it.', 'At the end of the street there is only sand again.', 'And in the sand, one green leaf.'] },
}
