import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide, useWorld } from '../ui/controls'

const DEV: [string, string, string][] = [
  ['0', 'Lamp', 'Light. A filament resists the current, and glows.'], ['1', 'Heater', 'Heat. The same current, a thicker coil.'], ['2', 'Motor', 'Power. Nothing in the wire was turning.'], ['3', 'Bell', 'Sound. A magnet pulls the hammer, lets it go, and pulls it again.'],
]
const Current: Lab = ({ show }) => {
  const [d, set] = useState(''), [seen, setSeen] = useState<string[]>([])
  useEffect(() => show({ world: { cur: d ? 1 : 0, d0: +(d === '0'), d1: +(d === '1'), d2: +(d === '2'), d3: +(d === '3') } }), [d, show])
  return <>
    <Choice label="One wire carries one current. Attach it to" value={d} options={DEV.map(x => [x[0], x[1]])} onChange={v => { set(v); if (!seen.includes(v)) setSeen([...seen, v]) }} />
    <Result>{d ? DEV[+d][2] : 'The wire is live, and nothing is happening. Attach it to something.'}{seen.length === 4 && ' Four effects, and the current never changed. Only the mechanism did.'}</Result>
  </>
}
const ROUTES: [string, string, string, number][] = [
  ['music', 'Hear a tune', 'From the ear to the side of the brain, and on to memory and to the feeling that you know this one.', 1], ['flower', 'See a flower', 'From the eye all the way to the back, then forward again. Only on the way forward does it become a flower.', 2],
  ['words', 'Read this line', 'Shapes are handed on to the places that deal with sound and meaning. You are doing it now.', 3], ['move', 'Lift a finger', 'It starts near the front and goes down the cord. By the time you notice deciding, some of it is already under way.', 4],
]
const Exchange: Lab = ({ show }) => {
  const [r, set] = useState(''), on = ROUTES.find(x => x[0] === r)
  useEffect(() => show({ gain: [on ? 0.42 : 0.6, 1, 2, 3, 4].map((k, i): number => i === 0 ? k : on?.[3] === i ? 0.42 : 0.07).concat(on?.[3] === 4 ? 0.5 : 0.25), pulse: [0, 1, 2, 3, 4, 5].map((_, i): number => on?.[3] === i ? 1 : i === 5 ? 0.6 : 0) }), [on, show])
  return <>
    <Choice label="Send something through" value={r} options={ROUTES.map(x => [x[0], x[1]])} onChange={set} />
    <Result>{on ? on[2] : '“Every beauty to which you respond must have its corresponding outline in your brain before you can appreciate it.”'}</Result>
  </>
}
const Lens: Lab = ({ show, active }) => {
  const [hold, set] = useState(false), heat = useWorld('heat', active), [best, setBest] = useState(0)
  useEffect(() => show({ world: { hold: hold ? 1 : 0 } }), [hold, show]); useEffect(() => { if (heat > best) setBest(heat) }, [heat, best])
  return <>
    <p className="ask">The lens follows your hand. Move it about first. Then choose one spot and stay there.</p>
    <progress max={1} value={heat} aria-label="Heat at the spot" />
    <Result>{heat > 0.95 ? 'It burns. The sun did not get stronger. You stayed.' : heat > 0.6 ? 'Smoke. Do not move now.' : heat > 0.25 ? 'The paper is turning brown.' : best > 0.6 ? 'You moved, and it is cold again. Haanel says the effect “will have been lost”.' : 'It moves about, and the paper stays cold, although all the light it needs is there.'}</Result>
    <button className="link" onClick={() => set(!hold)}>{hold ? 'Take it in my hand again' : 'Hold it still for me'}</button>
  </>
}
const Tune: Lab = ({ show, active }) => {
  const [v, set] = useState(10), free = useWorld('free', active) > 0.5
  useEffect(() => show({ world: { tune: v / 100 } }), [v, show])
  return <>
    <Slide label="Bring the middle wheel into line" value={v} onChange={set} ends={['Low', 'High']} />
    <Result>{free ? 'It turned by itself as soon as it fitted. You did not push it. You stopped holding it out of line.' : Math.abs(v - 62) < 14 ? 'The teeth are touching but not meeting. This is the most uncomfortable place, and it is close.' : 'The left wheel is turning. The other two are perfectly good wheels, doing nothing.'}</Result>
  </>
}

export const part06: ChapterData = {
  part: 6, title: 'The Mechanism of Growth', place: 'works',
  theme: { '--ground': '#0b1f3d', '--deep': '#060f22', '--ink': '#f4efe3', '--soft': '#b6c4dd', '--light': '#f3c273', '--light-ink': '#2a1b04', '--plate': '#17325c' },
  opening: 'One power runs through everything here. What it does depends on what you attach.',
  letterAfter: <><p>He promises a tour of a machine, the most marvellous “which has ever been constructed”. He means the one you are reading with.</p><p className="key">Keep the electric comparison in mind. The current is the same everywhere. A lamp makes light of it and a bell makes noise, and that depends on what is connected. It is a good picture. It does not follow that you “can accordingly secure any effect”, as he says.</p></>,
  sections: [
    { id: 'current', title: 'One current', range: [1, 5], quote: [3, 4], swarm: 'exchange', Lab: Current, first: true,
      body: <p>Ask an electrician what electricity does and you will get a question back: attached to what? Haanel says that thought is the same kind of thing.</p>,
      known: <p>It is an analogy, and a fresh one in 1916, when many homes were still getting their first electric lamp. It shows how one cause can have many effects. It does not show that thought is a current in the world outside your head.</p>,
      deeper: <p>The analogy moves responsibility in an interesting way. You are not asked to make more power. You are asked what you have connected it to: your hours, your habits, the people you keep near.</p> },
    { id: 'machine', title: 'The finest machine', range: [6, 18], quote: [10, 12], swarm: 'exchange', Lab: Exchange,
      body: <p>Edison, Bell and Marconi were the great names of the day. Their inventions, he says, are toys beside this one.</p>,
      known: <><p>The outline is right: brain, cord and nerves do carry signals, by electricity and chemistry together. And practice does change the brain. Connections that are used grow stronger.</p><p>Paragraph 16, that the mind can cause “the elimination of any undesirable effect” in any part of the body, is not true. Expectation can ease pain and stress. It does not cure disease.</p></>,
      deeper: <p>His idea that every beauty “must have its corresponding outline in your brain before you can appreciate it” is close to something real. People hear more in music they have learned to listen to. Taste is partly built.</p> },
    { id: 'burning-glass', title: 'The burning-glass', range: [19, 25], quote: [20, 22], swarm: 'smoke', Lab: Lens, first: true,
      body: <p>This is the most famous picture in the course. Try it with your own hand before you read it.</p>,
      known: <p>Attention does wander, for everyone, and noticing that it has gone is part of the skill. He says that each time “the effect will have been lost”. People who train attention would disagree. Each return is a repetition, and the returns are the exercise.</p>,
      deeper: <p>“Nothing becomes impossible” is too much, even for a lens. A lens cannot set fire to water. Attention makes the most of a possibility. It does not create one out of nothing.</p> },
    { id: 'in-tune', title: 'In tune', range: [26, 33], quote: [29, 31], swarm: 'smoke', Lab: Tune,
      body: <p>The last wheel in the works. He calls it being in harmony, or in tune. In a machine it means something quite exact: the parts fit, and then nothing has to be forced.</p>,
      known: <p>Paragraph 34 traces disease and anxiety to breaking “some Natural Law”. In the same sentence he admits that knowledge is still partial. Take the second half seriously. People fall ill who have broken no law at all.</p>,
      deeper: <p>He also praises financiers who withdraw from the crowd to think. Then, one paragraph later, he praises keeping in touch with others who are successful. Solitude and company: he needs both, and does not notice that he has said so.</p> },
  ],
  lamps: 'Ten lights are fixed along the last shaft. Each question you try lights one.',
  notes: { 51: 'The four things on the bench.', 52: 'If you remember one sentence of this part, take this one.', 53: 'He means that what we meet depends on how we act, and on what we act upon.', 54: 'He never tells you to get more power. He tells you to change what it runs through.', 55: 'In paragraph 14 he adds that the “I” is given control of it.', 56: 'Thinking does not usually make new brain cells. It does strengthen the connections between them, so the idea is nearer the truth than the wording.', 57: 'The burning-glass.', 58: 'Practice, that is. Any honest practice of attention would do.', 59: 'His whole argument in one line: cause, thought; effect, conditions.', 60: 'He was writing in the middle of a world war. It is a hopeful sentence.' },
  checks: [
    { ask: 'Two people have the same free evening. One learns a song, the other replays an argument. What is the difference, in this part’s terms?', options: [{ text: 'One of them has more energy', why: 'Perhaps, but that is not his point. The current is the same.' }, { text: 'What the same current was attached to', right: true, why: 'Yes. “Its effect will depend upon the mechanism to which it is attached.”' }, { text: 'One of them is a better person', why: 'He is talking about mechanisms, not merit.' }] },
    { ask: 'You sit down to concentrate and your mind wanders eleven times in ten minutes. What have you learned?', options: [{ text: 'That you cannot concentrate', why: 'Haanel predicts exactly this for everybody: “You cannot do it.” It is where you begin.' }, { text: 'That the ten minutes were wasted', why: 'He leans this way, but the evidence does not. You came back eleven times.' }, { text: 'That you can notice and come back', right: true, why: 'Yes, and that is what is being trained.' }] },
    { ask: 'What stopped the three wheels from turning?', options: [{ text: 'Not enough force', why: 'More force on badly set teeth breaks them.' }, { text: 'The middle one did not fit the other two', right: true, why: 'Yes. His harmony is fit, not effort.' }, { text: 'The right-hand wheel was faulty', why: 'It was a good wheel that nobody had reached.' }] },
  ],
  close: {
    idea: 'You have the same power as everyone else. What comes of it depends on what you attach it to, how steadily you hold it there, and whether it fits with the people and facts around it.',
    principles: [{ text: 'The effect depends on the mechanism.', ref: 4 }, { text: 'Hold attention still, and it burns.', ref: 20 }, { text: 'Expect to wander, and practise coming back.', ref: 23 }, { text: 'Growth follows knowledge, and action follows inspiration.', ref: 31 }],
    practice: { paras: [24], minutes: [10, 15, 20, 5], tip: 'Any photograph will do, though one of a person you like is easiest. Start with one detail, such as the line of the collar. If the picture will not come when you close your eyes, describe it to yourself in words. Some people never see mental pictures at all, and it is no obstacle to the course.' },
    reflect: 'What is your current attached to most evenings? What would you like it to be?' },
  passage: { lines: ['The wheels are behind you.', 'Their sparks are still in the air.', 'They have stopped falling.'] },
}
