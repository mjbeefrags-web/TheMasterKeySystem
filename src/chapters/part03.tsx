import { useEffect, useRef, useState } from 'react'
import { NERVE_POINTS as N } from '../engine/points'
import type { Label, V3 } from '../engine/types'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'

const GOLD = '#f0d08a'
const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t))

/** Labels stand clear of the bright centre they name. */
const by = (p: V3, x = 0.24): V3 => [p[0] + x, p[1], p[2]]
const SYS: { key: string; name: string; at: Label['at']; tell: string }[] = [
  { key: 'cs', name: 'Cerebro-spinal', at: by(N.brain), tell: 'Brain, spinal cord and the nerves of sensation and movement. It reports the world to you and carries your orders to the muscles. For Haanel it is the organ of the conscious mind.' },
  { key: 'sy', name: 'Sympathetic', at: by([N.chain[0], N.chain[1] - 0.12, N.chain[2]], 0.3), tell: 'Chains of small nerve centres beside the spine, with branches to every organ. For Haanel it is the organ of the subconscious, with its centre at the solar plexus.' },
  { key: 'va', name: 'Vagus', at: by(N.vagus, 0.12), tell: 'It starts in the brain and wanders down through throat, heart and lungs to the abdomen. In Haanel’s account this nerve joins the two systems and makes a person “a single entity”.' },
]
const Systems: Lab = ({ show }) => {
  const [on, set] = useState([true, true, true]), [turn, setTurn] = useState(0), [last, setLast] = useState(-1)
  useEffect(() => show({
    gain: [0.42, on[0] ? 0.75 : 0.03, on[1] ? 0.75 : 0.03, on[2] ? 0.8 : 0.03, on[1] ? 0.6 : 0.1, 0.15, 0, 0], pulse: [0, on[0] ? 0.6 : 0, on[1] ? 0.5 : 0, on[2] ? 0.7 : 0, 0, 0, 0, 0], world: { turn: turn / 180 * Math.PI },
    labels: turn === 0 ? [...SYS.filter((_, i) => on[i]).map(s => ({ id: s.key, text: s.name, at: s.at })), ...(on[1] ? [{ id: 'sp', text: 'Solar plexus', at: by(N.plexus, 0.42) }] : [])] : [],
  }), [on, turn, show])
  const n = on.filter(Boolean).length
  return <>
    <fieldset className="choice"><legend>Show or hide each system</legend><div>{SYS.map((s, i) => <label key={s.key} className={on[i] ? 'on' : ''}><input type="checkbox" checked={on[i]} onChange={() => { set(on.map((v, k) => k === i ? !v : v)); setLast(i) }} /><span>{s.name}</span></label>)}</div></fieldset>
    <Slide label="Turn the figure" value={turn} min={-180} max={180} onChange={setTurn} text={`${turn} degrees`} />
    <Result>{!on[2] && on[0] && on[1] ? 'Without the vagus, Haanel’s two systems lie side by side with nothing to join them.' : n === 0 ? 'Only the outline is left. Switch on one system to trace it by itself.' : last >= 0 && on[last] ? SYS[last].tell : 'Switch systems off to trace one at a time.'}</Result>
  </>
}

const THOUGHTS = [
  { say: 'I can prepare for this talk', test: 'True, and useful. It is sent on.', good: true },
  { say: 'They will all laugh at me', test: 'The brain asks what the evidence is, and finds none. It stops here.', good: false },
  { say: 'I have done harder things', test: 'The brain checks memory and agrees. It is sent on.', good: true },
]
const Path: Lab = ({ show }) => {
  const [t, setT] = useState(0), [stage, setStage] = useState<'idle' | 'brain' | 'down' | 'stopped' | 'body'>('idle'), [skip, setSkip] = useState(false), timers = useRef<number[]>([])
  const wipe = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => wipe, [])
  const good = THOUGHTS[t].good
  useEffect(() => {
    const down = stage === 'down', body = stage === 'body'
    show({
      gain: [0.42, stage === 'brain' ? 1 : 0.35, body ? 0.9 : 0.25, down ? 1 : 0.3, body ? (good ? 1 : 0.2) : 0.35, body ? 0.4 : 0.12, body && good ? 0.45 : 0, body && !good ? 0.7 : 0],
      pulse: [0, stage === 'brain' ? 1 : 0.1, body ? 1 : 0, down ? 1.4 : 0, 0, 0, 0, 0], pose: [0, 0, 0, 0, 0, 0, body ? 0.8 : 0, 0],
      world: { fire: down ? 1 : body && good ? 0.7 : 0, clench: body && !good ? 1 : 0 },
      labels: [{ id: 'b', text: '1. Brain: examined', at: by(N.brain) }, { id: 'v', text: '2. Vagus: sent on', at: by(N.vagus, 0.12) }, { id: 'p', text: '3. Plexus: carried out', at: by(N.plexus, 0.42) }],
    })
  }, [stage, good, show])
  const send = (examine: boolean) => {
    wipe(); setSkip(!examine); const later = (f: () => void, ms: number) => timers.current.push(window.setTimeout(f, ms))
    if (!examine) { setStage('down'); later(() => setStage('body'), 1700); return }
    setStage('brain'); later(() => { if (good) { setStage('down'); later(() => setStage('body'), 1700) } else setStage('stopped') }, 1700)
  }
  return <>
    <Choice label="Choose a thought" value={String(t)} onChange={v => { wipe(); setT(+v); setStage('idle') }} options={THOUGHTS.map((x, i) => [String(i), x.say])} />
    <div className="row"><button className="btn" onClick={() => send(true)}>Examine it first</button><button className="btn quiet" onClick={() => send(false)}>Send it straight through</button></div>
    <Result>{{
      idle: 'In Haanel’s account a thought is examined, then sent on, then acted on. There is one point at which it can be stopped.',
      brain: 'The thought is in the brain, being questioned…',
      stopped: THOUGHTS[t].test,
      down: skip ? 'It goes by unexamined and is on its way down…' : `${THOUGHTS[t].test} It is on its way down…`,
      body: good ? (skip ? 'It arrived, and it happened to be true. You were lucky: nothing had checked it.' : 'Accepted as final, and now carried out through the whole body.') : 'Now it is past argument. The body acts as if it were true: tight stomach, quick breath, dry mouth. The place to question it was the brain.',
    }[stage]}</Result>
  </>
}

const Sun: Lab = ({ show }) => {
  const [v, set] = useState<'then' | 'now'>('then')
  useEffect(() => show({ world: { sun: v === 'then' ? 1 : 0.7, cloud: 0, anatomy: v === 'then' ? 0 : 1 },
    labels: v === 'then' ? [] : [{ id: 's', text: 'Coeliac plexus', at: by(N.plexus, 0.2) }, { id: 'h', text: 'Heart', at: by(N.heart, 0.14) }] }), [v, show])
  return <>
    <Choice label="Two ways to see it" value={v} onChange={set} options={[['then', 'As Haanel saw it'], ['now', 'As anatomy sees it']]} />
    <Result>{v === 'then' ? 'A sun at the centre. It gives out energy to every part of the body, and beyond the body to other people. In his account, how brightly it shines is up to your thinking.' : 'A junction. The coeliac plexus relays signals between the spinal cord, the vagus and the organs of the upper abdomen. It helps to regulate digestion and blood flow. It generates no energy; your cells do that, from food and oxygen.'}</Result>
  </>
}

const MOODS: [string, number][] = [['Courage', 1], ['Hope', 1], ['Confidence', 1], ['Resentment', -0.7], ['Fear', -1.6]]
const Cloud: Lab = ({ show }) => {
  const [on, set] = useState<string[]>([]), sum = MOODS.reduce((a, [m, w]) => a + (on.includes(m) ? w : 0), 0), fear = on.includes('Fear')
  const light = Math.min(1, Math.max(0, 0.35 + sum * 0.22)), cloud = fear ? 0.9 : on.includes('Resentment') ? 0.45 : 0
  useEffect(() => show({ world: { sun: lerp(0.35, 1.15, light), cloud, anatomy: 0 } }), [light, cloud, show])
  return <>
    <fieldset className="choice"><legend>Add or remove a state of mind</legend><div>{MOODS.map(([m]) => <label key={m} className={on.includes(m) ? 'on' : ''}><input type="checkbox" checked={on.includes(m)} onChange={() => set(on.includes(m) ? on.filter(x => x !== m) : [...on, m])} /><span>{m}</span></label>)}</div></fieldset>
    <Result>{!on.length ? 'A dim, steady light. Add something.' : fear && sum > 0 ? 'Fear is here, and so is light. Haanel says that fear must be destroyed first. Most people’s experience is closer to this: courage is what you do while the cloud is still there.' : fear ? 'The cloud closes over. The sun is still behind it. In his image fear hides the light; it does not put it out.' : cloud ? 'Resentment is one of his “resistant” thoughts. It contracts the light.' : sum >= 2 ? 'Clear sky. The light reaches every part, and past the edge of the body.' : 'The light opens outward. He calls this “non-resistant” thought.'}</Result>
  </>
}

const Say: Lab = ({ show }) => {
  const [text, setText] = useState(''), [v, set] = useState<'' | 'what' | 'how'>(''), wish = text.trim()
  useEffect(() => show({ pose: v === 'what' ? 1 : v === 'how' ? 0 : 0.15, gain: [0.65, v === 'what' ? 1 : 0.1], world: { tangle: v === 'what' ? 0.02 : v === 'how' ? 1.5 : 0.55 }, labels: v === 'what' ? [{ id: 'w', text: wish.length > 48 ? `${wish.slice(0, 46)}…` : wish || 'What you desire', at: [1.6, 0.75, 0] }] : [] }), [v, wish, show])
  return <>
    <label className="field">Something you would like to bring about<input type="text" value={text} maxLength={120} placeholder="For example: to speak calmly in meetings" onChange={e => setText(e.target.value)} /></label>
    <div className="row"><button className="btn" aria-pressed={v === 'what'} onClick={() => set('what')}>State the end</button><button className="btn quiet" aria-pressed={v === 'how'} onClick={() => set('how')}>Dictate every step</button></div>
    <Result>{v === '' ? 'Nothing you type here is saved or sent.' : v === 'what' ? 'The threads line up toward one end and find their own ways to it. Haanel: “say what you desire, not how you are to obtain it.”' : 'Each instruction pulls its own way, and the end drops out of sight. This is his objection to outlining the method.'}</Result>
  </>
}

export const part03: ChapterData = {
  part: 3, title: 'The Interaction of Mind and Body', place: 'body',
  theme: { '--ground': '#2b1017', '--deep': '#1a080c', '--ink': '#f8e9e5', '--soft': '#dab4ae', '--light': GOLD, '--light-ink': '#2c1b05', '--plate': '#4d1f28' },
  opening: 'A thought has to touch the body somewhere. Where?',
  letterAfter: <>
      <p>He says that a thought has to pass from one system of nerves to another before the body acts on it. You are about to follow one the whole way.</p>
      <p>The arch enemy is fear. He wants it destroyed. We will meet it as a cloud, and look for something gentler to do about it.</p>
      <p className="key">This part describes the body as a lay writer understood it more than a century ago. We show his picture and the modern one side by side. Nothing here is medical advice.</p>
    </>,
  sections: [
    {
      id: 'two-systems', title: 'Two systems and a bridge', range: [1, 3], quote: [1, 2, 3], swarm: 'map', Lab: Systems,
      body: <p>Part One drew two connections: brain and solar plexus. Now Haanel, following Judge Troward, gives each one a nervous system. Then he names the nerve that joins them.</p>,
      known: <><p>The structures are real, and the vagus does run from the brain to the heart, lungs and gut. The way he sorts them has changed. Anatomists now speak of the central and peripheral nervous systems. The part that runs the organs is called <em>autonomic</em>, and “sympathetic” is one branch of it, the one that readies us for action.</p><p>The vagus belongs to the opposite branch, the parasympathetic. Most of its fibres carry news <em>up</em>, from the body to the brain.</p></>,
      deeper: <p>The insight that survives is “single entity”. The traffic between brain and organs runs both ways without a break, so the mind is never without a body. Haanel wanted this for a spiritual reason. Physiology came to it by another road.</p>,
    },
    {
      id: 'path', title: 'The path of a thought', range: [4, 12], quote: [4, 11], swarm: 'way', Lab: Path,
      body: <><p>Here is the watchman’s gate again, now with a place in the body. First the brain examines the thought. If it is accepted, it goes to the solar plexus “to be made into our flesh”. From there on it cannot be argued with.</p><p>So timing matters. A thought is easiest to question at the beginning.</p></>,
      known: <p>Thoughts do reach the body: imagining something frightening can quicken the pulse within seconds. But they do not travel as sentences down a nerve to be judged or obeyed. And it is not true that nothing can be revised later. Beliefs and learned fears can change at any age, and therapy often helps.</p>,
      deeper: <p>Paragraph 12 says the same thing three times: the “quality”, the “character” and the “nature” of thought. Haanel repeats himself on purpose. If the subconscious learns by repetition, a textbook addressed to it ought to repeat.</p>,
    },
    {
      id: 'sun', title: 'The sun of the body', range: [5, 10], quote: [5, 7], swarm: 'plexus', Lab: Sun,
      body: <p>The solar plexus takes its name from its nerves, which spread out like the rays of the sun. Haanel takes the name at its word. He imagines a sun behind the stomach which lights the whole body and can be felt by the people around you.</p>,
      known: <p>Paragraph 8 says that an interruption of this radiation causes “every ill to the human race, physical, mental or environmental”. That is false, and believing it could hurt someone. Illness has many causes: infection, genes, injury, environment, chance. It is not a failure of thinking. If you are unwell, see a doctor.</p>,
      deeper: <p>It is still worth asking what he had noticed. Fear is felt in the stomach. Calm people do calm others: we catch mood from faces, voices and posture. He explained it as radiation. We would now call it emotional contagion, and it needs no rays.</p>,
    },
    {
      id: 'cloud', title: 'The cloud', range: [13, 20], quote: [14, 18], swarm: 'plexus', Lab: Cloud,
      body: <p>If there is a sun, something must be able to hide it. Haanel names one enemy above the rest: fear. Fear of the past and the future, of other people, of criticism. His remedy is knowledge: someone who has recognised the source of their power has no reason to be afraid.</p>,
      known: <><p>Long-lasting fear and stress do affect the body, including sleep, digestion and blood pressure. But fear is not a devil to be “destroyed”. It is an ordinary alarm that keeps us alive, and fighting it tends to make it louder. What helps most people is facing the feared thing gradually.</p><p>If fear fills most of your days, that is common and it is treatable. A doctor or therapist is a good place to start.</p></>,
      deeper: <p>Paragraph 17 is the hardest in the part: “If we expect nothing, we shall have nothing” and “the world is harsh only as we fail to assert ourselves.” As a push to a timid reader it may be useful. As a description of the world it blames people for the harshness they meet. The next sentences are better. Many good ideas really are lost because someone feared what others would say.</p>,
    },
    {
      id: 'say-what', title: 'Say what, not how', range: [21, 28], quote: [22, 27], swarm: 'wish', Lab: Say,
      body: <><p>How do you give the subconscious something to work on? Concentrate on what you want. Then comes the unexpected part: do not specify the method. “The finite can not inform the Infinite.”</p><p>He offers three wordings for the same act, so that you can choose the one that suits you: let your light shine, wake the solar plexus, or impress your subconscious mind.</p></>,
      known: <><p>A clear end does help, and people often solve problems after they stop forcing them. But concentrating on a wish is not enough. Studies of goals find that it helps to decide <em>when and where</em> you will act, and that picturing success alone can even reduce effort.</p><p>A fair way to use both: be firm about the end, flexible about the route, and definite about the next step.</p></>,
      deeper: <p>He does not mean you should do nothing. Paragraph 20 has already said “We learn by doing”, and Part Fourteen is severe about dreaming without work. His rule limits the thing you impress on the subconscious. It does not excuse you from acting.</p>,
    },
  ],
  lamps: 'Ten nerve endings wait along the wall. One fires for each question you try.',
  notes: {
    21: 'The gold lines in the figure: brain, spinal cord and the nerves of sense and movement.',
    22: 'The green lines. Today “sympathetic” names only one branch of the autonomic system.',
    23: 'The sun in the figure. As anatomy this is a relay point, not a source of energy.',
    24: 'This is the cloud. Notice that he counts criticism as well as fear.',
    25: 'We think a careful reader should disagree here. If you hesitated to write it, that was good judgment. See “The sun of the body”.',
    26: 'The brain comes first on the path, so in his account it decides what the sun will radiate.',
    27: 'He means understanding, not effort: seeing the sun behind the cloud. For persistent fear, gradual exposure and support have better evidence.',
    28: 'The third time he has said this. It is the reflected landscape of Part One, and the same sentence as question 18.',
    29: 'Concentrate on the condition, not on the way to it. That is the rule of paragraph 27.',
    30: 'The shared field above the many heads in Part One. This is his metaphysics, not a finding.',
  },
  checks: [
    { ask: 'In Haanel’s account, when is the best moment to question a frightening thought?', options: [
      { text: 'After the body has reacted', why: 'By then it is “no longer susceptible to any argument”, he says. (He overstates it: later is harder, not hopeless.)' },
      { text: 'While the conscious mind is still considering it', right: true, why: 'Yes. This is the watchman’s place on the path: brain first, then plexus.' },
      { text: 'Never. Thoughts cannot be questioned', why: 'Questioning thoughts is exactly what he says the conscious mind is for.' }] },
    { ask: 'Which part of Haanel’s anatomy still holds today?', options: [
      { text: 'A nerve called the vagus links the brain with the heart, lungs and abdomen', right: true, why: 'Right. The bridge is real, though it is now classed as parasympathetic and carries mostly upward traffic.' },
      { text: 'The solar plexus generates the body’s energy', why: 'It relays signals. Energy is released from food inside your cells.' },
      { text: 'Blocked radiation from the plexus causes all illness', why: 'This is false, and it is the claim in this part most worth rejecting.' }] },
    { ask: 'Someone wants to be a confident teacher. Which of these follows “say what, not how”, and still leaves them with something to do?', options: [
      { text: 'Script every sentence, and panic if one goes wrong', why: 'This dictates every step. The end, teaching with confidence, drops out of sight.' },
      { text: 'Picture confident teaching and wait for it to come', why: 'It keeps the end but forgets paragraph 20: “We learn by doing.”' },
      { text: 'Hold the end clearly, teach one short lesson this week, and let the style develop', right: true, why: 'Firm end, open route, definite next step.' }] },
  ],
  close: {
    idea: 'Mind and body are one system. What the conscious mind accepts, the rest of you begins to act on. So examine a thought early, do not let fear have the last word, and be clear about the end you want.',
    principles: [{ text: 'Two systems, joined, make “a single entity”.', ref: 3 }, { text: 'Examine a thought before it is accepted as final.', ref: 4 }, { text: 'Fear hides the light; it does not put it out.', ref: 14 }, { text: 'We learn by doing.', ref: 20 }, { text: 'Say what you desire, not how you are to obtain it.', ref: 27 }],
    practice: { paras: [29, 30, 31, 32, 33], minutes: [15, 20, 30, 5], tip: 'Start at the feet and move upward, letting each part go slack in turn. If you fall asleep, you were tired; try again sitting up. Relaxation makes a few people uneasy. If you are one of them, keep your eyes open and stop when you like.' },
    reflect: 'Where in your body do you first feel a worried thought, and what happens if you question it there and then?',
  },
  passage: {
    lines: ['The signal climbs back up the spine.', 'Here are the nerves, and here is the brain.', 'The body goes quiet. One light is still on.'],
    next: <><p className="who">Who is the one experiencing all of this?</p><a className="btn" href="#/4">Go on to Part Four</a></>,
  },
}
