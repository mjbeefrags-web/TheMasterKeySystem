import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Result, Slide } from '../ui/controls'
import { getEngine } from '../world/Engine'

const WARM = '#ffd9a0'
const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t))

const Lamp: Lab = ({ active }) => {
  const [x, setX] = useState(50), [y, setY] = useState(18), [share, setShare] = useState(0), [most, setMost] = useState(0)
  useEffect(() => {
    if (!active) return
    const e = getEngine(), stop = e?.watch(() => { const v = Math.round((e.world?.out.share ?? 0) * 100) / 100; setShare(v); setMost(m => Math.max(m, v)) })
    // the light follows a mouse through the water; the sliders do the same for a keyboard or a finger
    const move = (ev: PointerEvent) => { if (ev.pointerType === 'mouse' && !(ev.target as HTMLElement).closest?.('.ink, .bar, .rail')) { setX(Math.round(ev.clientX / innerWidth * 100)); setY(Math.round(ev.clientY / innerHeight * 100)) } }
    addEventListener('pointermove', move, { passive: true }); return () => { stop?.(); removeEventListener('pointermove', move) }
  }, [active])
  useEffect(() => { if (active) getEngine()?.set({ lampX: (x - 50) / 50 * 3.4, lampY: -0.3 - y / 100 * 3.6 }) }, [x, y, active])
  const pc = Math.round(share * 100)
  return <>
    <p className="ask">You hold a rushlight under the water. Move it, and try to see the whole of the ice at once.</p>
    <Slide label="Across" value={x} onChange={setX} ends={['Left', 'Right']} text={x < 35 ? 'left' : x > 65 ? 'right' : 'centre'} />
    <Slide label="Depth" value={y} onChange={setY} ends={['Near the surface', 'Deep']} text={y < 35 ? 'near the surface' : y > 65 ? 'deep' : 'midway'} />
    <p className="result">The light is on about <b>{pc}%</b> of what is here. The most you have lit at once is {Math.round(most * 100)}%. You can visit any part, but never all of it together, and what you leave goes on without you.</p>
  </>
}

const Will: Lab = ({ show }) => {
  const [up, setUp] = useState(false), [tries, set] = useState(0), [flash, setFlash] = useState(false), [last, setLast] = useState('')
  useEffect(() => show({ pose: [0, up ? 1 : 0, flash ? 1 : 0, 0, 0], gain: [0.6, 0.9, flash ? 1.2 : 0.9, flash ? 0.8 : 0.55, 0.3], labels: [{ id: 'h', text: 'Heart', at: [0.32, 1.05, 0.1] }] }), [up, flash, show])
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(false), 900); return () => clearTimeout(t) }, [flash, tries])
  return <>
    <p className="ask">Give this body two orders.</p>
    <div className="row">
      <button className="btn" onClick={() => { setUp(!up); setLast('arm') }}>{up ? 'Lower the arm' : 'Raise the arm'}</button>
      <button className="btn quiet" onClick={() => { set(tries + 1); setFlash(true); setLast('heart') }}>Stop the heart</button>
    </div>
    <Result>{last === '' ? 'One will be obeyed.' : last === 'arm' ? 'Done at once. The arm belongs to the will of the moment.' : tries < 2 ? 'Nothing stops. If anything it beats a little harder. The order was heard, but the heart does not take orders from there.' : 'Still beating. Haanel finds this reassuring: the most important work is kept out of reach of a will that changes its mind.'}</Result>
  </>
}

const CARDS: { say: string; let: boolean; yes: string; no: string }[] = [
  { say: '“You made one mistake, so you always fail.”', let: false, yes: 'It slipped through. One event cannot prove “always”, but below the gate nobody checks.', no: 'Turned away. One event cannot prove “always”.' },
  { say: '“You learned a hard thing once. You can learn another.”', let: true, yes: 'Admitted. It is modest, and it has evidence behind it.', no: 'You turned away a true one. A watchman who refuses everything also does harm.' },
  { say: 'In a frightened crowd: “Everyone is running, so run.”', let: false, yes: 'It slipped through. A crowd’s fear is not evidence. Paragraph 18 singles out panic as the moment the gate is weakest.', no: 'Held at the gate long enough to look. Sometimes running is right, but you looked first.' },
  { say: '“This work matters to me, and I will give it an hour today.”', let: true, yes: 'Admitted. It is true, clear and within your power.', no: 'You turned away something useful. Ask what evidence you had against it.' },
  { say: 'An advertisement: “Without this, people will look down on you.”', let: false, yes: 'It slipped through. It gave you a fear and sold you the cure.', no: 'Turned away. It gives no reason, only a fear.' },
  { say: '“That pain has lasted weeks. See a doctor.”', let: true, yes: 'Admitted. A thought can be unwelcome and still be true. The watchman tests truth, not comfort.', no: 'You turned away a true one because it was unpleasant. The question is whether it is true.' },
]
const Gate: Lab = ({ show }) => {
  const [i, setI] = useState(0), [bad, setBad] = useState(0), [right, setRight] = useState(0), [said, setSaid] = useState(''), [act, setAct] = useState<'' | 'in' | 'out'>(''), [off, setOff] = useState(false)
  useEffect(() => show({
    gain: [0.8, off ? 0.08 : 0.95, act === 'in' || off ? 0.95 : 0.12, 0.75, act === 'out' ? 0.95 : 0.12],
    pulse: [0, 0, act === 'in' || off ? 0.9 : 0, 0.3, act === 'out' ? 0.9 : 0], pose: [0, 0, 0, off ? 1 : Math.min(1, bad / 3), 0],
    labels: [{ id: 'w', text: off ? 'Watchman off duty' : 'Watchman', at: [0.62, 1.05, 0.3] }, { id: 't', text: 'The subconscious', at: [1.3, -1.15, 0.2] }],
  }), [bad, act, off, show])
  useEffect(() => { if (!act) return; const t = setTimeout(() => setAct(''), 1800); return () => clearTimeout(t) }, [act, i])
  const c = CARDS[i]
  const judge = (admit: boolean) => {
    if (admit === c.let) setRight(right + 1)
    if (admit && !c.let) setBad(bad + 1)
    setAct(admit ? 'in' : 'out'); setSaid(admit ? c.yes : c.no); setI(i + 1)
  }
  const again = () => { setI(0); setBad(0); setRight(0); setSaid(''); setAct(''); setOff(false) }
  if (off) return <><p className="ask">With the watchman away, everything walks in.</p>
    <Result>The temple below is built on whatever it is given. It does not argue, so a false premise brings down the whole structure (paragraph 16).</Result>
    <div className="row"><button className="btn" onClick={again}>Put the watchman back</button></div></>
  return <>
    {c ? <><p className="ask">You are the watchman. Suggestion {i + 1} of {CARDS.length}:</p><p className="card">{c.say}</p>
      <div className="row"><button className="btn" onClick={() => judge(true)}>Admit it</button><button className="btn quiet" onClick={() => judge(false)}>Turn it away</button><button className="link" onClick={() => setOff(true)}>Send the watchman home</button></div></>
      : <><p className="ask">You judged {right} of {CARDS.length} well.</p><div className="row"><button className="btn quiet" onClick={again}>Stand watch again</button><button className="link" onClick={() => setOff(true)}>Send the watchman home</button></div></>}
    <Result>{said || 'We wrote these six examples. Ask of each one: is it true?'}{!c && (bad ? ` What slipped through is still at work below: ${bad === 1 ? 'part of the temple has' : 'much of the temple has'} given way.` : ' Nothing false got through, and the temple stands.')}</Result>
  </>
}

const Habit: Lab = ({ show }) => {
  const [n, set] = useState([6, 0]), [last, setLast] = useState(0), d = (k: number) => 1 - Math.exp(-k / 4), a = d(n[0]), b = d(n[1])
  useEffect(() => show({
    pose: [0, a, b, a, b], gain: [0.6, 0.8, 0.8, last === 0 ? 0.95 : 0.25, last === 1 ? 0.95 : 0.15], pulse: [0, 0, 0, last === 0 ? 0.9 : 0, last === 1 ? 0.9 : 0],
    labels: [{ id: 'a', text: 'Old habit', at: [1.7, 0.12, -1.6] }, { id: 'b', text: 'New habit', at: [1.7, 0.12, 1.65] }],
  }), [a, b, last, show])
  return <>
    <p className="ask">An old track is already worn. Wear a new one beside it.</p>
    <div className="row">
      <button className="btn" onClick={() => { set([Math.max(0, n[0] - 0.35), n[1] + 1]); setLast(1) }}>Take the new way <b>{n[1]}</b></button>
      <button className="btn quiet" onClick={() => { set([n[0] + 1, n[1]]); setLast(0) }}>Take the old way</button>
      <button className="link" onClick={() => { set([6, 0]); setLast(0) }}>Reset</button>
    </div>
    <Result>{n[1] === 0 ? 'Left alone, you will roll into the deep track. No decision is needed, which is what makes it a habit.' : b < a - 0.12 ? 'The new track is there but shallow. For now it takes a decision every time.' : b < a + 0.08 ? 'The two are nearly level. This is the point where many people assume the work is finished.' : 'The new track is now the deeper one. The old one has not vanished; it is only no longer the easiest way to go.'}</Result>
  </>
}

const Aim: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ pose: v / 100, gain: [0.7, lerp(0.1, 1, v / 100)], labels: v > 80 ? [{ id: 'o', text: 'One object', at: [2.4, 0.62, 0] }] : [] }), [v, show])
  return <>
    <Slide label="Direct your thought" value={v} onChange={set} ends={['Aimless', 'Directed']} text={v < 25 ? 'aimless' : v < 80 ? 'gathering' : 'directed'} />
    <Result>{v < 25 ? 'There is plenty of movement here, and it adds up to nothing.' : v < 80 ? 'The same threads are beginning to agree on a direction.' : 'Nothing has been added. The same amount of thought now arrives at one place.'}</Result>
  </>
}

export const part02: ChapterData = {
  part: 2, title: 'The Conscious and the Subconscious', place: 'sea', bright: u => u < 0.78,
  theme: { '--ground': '#0a2c2f', '--deep': '#031a1c', '--ink': '#e6f3f0', '--soft': '#a5c9c5', '--light': WARM, '--light-ink': '#2a1c08', '--plate': '#12414a' },
  opening: 'Whatever you know of your own mind, this much of it shows.',
  letterAfter: <>
      <p>The iceberg is our picture, not his. In this part his own images are a tiny candle, a watchman and worn grooves. You will meet all three below the surface.</p>
      <p>One line needs a caution: those who do not study his laws “must necessarily remain less than ten percent efficient”. Nobody has ever measured such a thing. The old saying that we use a tenth of the brain is a myth, and we use all of it. What is true is that much of the mind’s work goes on out of sight.</p>
    </>,
  sections: [
    {
      id: 'rushlight', title: 'A rushlight in the universe', range: [1, 6], quote: [1, 3, 5], swarm: 'berg', Lab: Lamp,
      body: <><p>A rushlight was the cheapest light there was: a rush dipped in fat, giving a small flame. Trying to see your whole mind by the light of consciousness, says the writer he quotes, is like trying to light the universe with one.</p><p>Most of what the mind does happens outside that small circle. You notice the finished result, the “mature fruit”, and rarely the work.</p></>,
      known: <p>This has held up well. A great deal of perception, memory and skilled movement runs without awareness, and practised skills get worse when you attend to each step. He overstates one thing: unconscious processing is quick, but it is not free from “the possibility of error”. It is the source of many predictable mistakes.</p>,
      deeper: <p>Look at his examples in paragraph 5: the piano, skating, the typewriter, the skilled trades. All of them were first learned slowly and consciously. The subconscious did not start out able to play. It was given the work after enough practice, and he comes back to this in Part Three: “We learn by doing”.</p>,
    },
    {
      id: 'without-you', title: 'What runs without you', range: [7, 10], quote: [8, 10], swarm: 'body', Lab: Will,
      body: <p>Some of what your body does waits for your decision. The rest never asks. Haanel uses that difference to introduce his two names: the conscious or objective mind, which deals with outward things, and the subconscious or subjective mind, which also keeps you alive.</p>,
      known: <p>Heartbeat, digestion and blood flow are controlled by the autonomic nervous system, along with the heart’s own pacemaker cells. You cannot stop your heart by deciding to, though slow breathing and emotion can change its pace. Today we would not call this control a “mind”. Growth and bone-building depend mostly on cells and hormones.</p>,
      deeper: <p>Paragraph 9 says that the vital functions were “designedly withdrawn” from the will. He reads purpose into the arrangement. Evolution gives another account: animals whose hearts depended on being remembered would not have lasted.</p>,
    },
    {
      id: 'watchman', title: 'The watchman at the gate', range: [11, 18], quote: [14, 16], swarm: 'gate', Lab: Gate,
      body: <><p>The conscious mind can compare, reason and choose. The subconscious, as Haanel describes it, cannot. It takes whatever it is given as true and builds on it. So the conscious mind has a duty: to examine what comes in.</p><p>He also says when the guard fails: in panic, in anger, in a mob, whenever “calm judgment is suspended”.</p></>,
      known: <><p>Strong emotion does narrow attention and make careful judgment harder, and repeating a claim makes it feel truer. A habit of checking is worth having.</p><p>But poverty and disease are not in general caused by “false suggestions”, as paragraph 14 has it, and no amount of vigilance can “entirely prevent” them.</p></>,
      deeper: <p>“Watchman” can sound like an instruction to be suspicious of everything. The logic of paragraph 16 is more exact. The subconscious reasons well <em>from</em> premises but cannot check them. The watchman’s only job is to check premises. Turning away something true is as much a failure as letting in something false.</p>,
    },
    {
      id: 'grooves', title: 'Grooves', range: [19, 23], quote: [23], swarm: 'grooves', Lab: Habit,
      body: <p>What we repeat stops being a decision. It “has worn its deep grooves”. You cannot argue with a groove, so Haanel does not suggest trying. He says to wear another one: a strong counter suggestion, often repeated.</p>,
      known: <><p>Repetition in a steady setting does build habits, and putting a new response in place of an old one tends to work better than simply trying to stop. It is slow. In one well-known study it took anywhere from a few weeks to most of a year.</p><p>So “will at once create the freedom suggested”, at the end of this paragraph, is not what to expect. The earlier half of the paragraph, about frequent repetition, is the better guide. Addiction in particular usually needs more help than repetition can give.</p></>,
      deeper: <p>Paragraphs 20 and 21 claim more: that stating a wish to the subconscious can smooth over a difficult interview before you arrive. There is no good evidence for that as an effect at a distance. There is a simpler possibility, which he does not mention. A person who arrives calm and expecting goodwill behaves differently, and people respond to it.</p>,
    },
    {
      id: 'directed', title: 'Simply thinking, or directing thought', range: [24, 31], quote: [28], swarm: 'currents', Lab: Aim,
      body: <p>Haanel sums up what the subconscious does, then draws the line he cares about most. Thinking goes on all the time. <em>Directing</em> thought “consciously, systematically and constructively” is something else, and it is the skill the exercises train. This is also where he first names the Law of Attraction.</p>,
      known: <p>Sustained, directed attention really does change what people notice, learn and finish. The Law of Attraction, that mind by itself “will automatically correlate with its object and bring it into manifestation”, is a belief of the New Thought movement. It is not a natural law in the scientific sense, and there is no good evidence for it.</p>,
      deeper: <p>His argument is in paragraph 27. The subconscious is a part of the Universal Mind; a part must be the same in kind as the whole; the whole creates; so the part creates. Try the middle step on other things. A brick is part of a house, but it does not shelter anyone. Whether a part shares the powers of its whole depends on which power you mean.</p>,
    },
  ],
  lamps: 'Ten small lights hang in the water here. One wakes for each question you try.',
  notes: {
    11: 'Above and below the waterline. He calls them “parallel”: both work at once, all the time.',
    12: 'Remember that this is the second half of the story. The skill was conscious first, and practice moved it down.',
    13: 'Everything here lies under the surface. If you added intuition, taste or habit, you are also right (paragraphs 7 and 25).',
    14: 'This is the watchman’s equipment: telling things apart, reasoning and choosing. “May impress the subconscious” means he decides what passes the gate.',
    15: 'Look at the last four words, “result of past reasoning will”. The groove was once a decision.',
    16: 'The key word is “state”. In Part Three he adds that you state the end, not the method.',
    17: 'Notice the condition. He does not say every desire: it has to agree with the whole. That limit returns in later parts.',
    18: 'This is the reflected landscape of Part One again, now with the subconscious named as the thing that does the reflecting.',
    19: 'The name was already in use among New Thought writers. Haanel did not invent it.',
    20: 'Compare the gathered threads. “Correlate” here means to bring together with the thing thought of. This is belief, not physics.',
  },
  checks: [
    { ask: 'A driver reaches home and realises they remember nothing of the last ten minutes. Which of Haanel’s ideas does this illustrate best?', options: [
      { text: 'The watchman at the gate', why: 'The watchman examines suggestions. Nothing was being suggested here.' },
      { text: 'Repeated acts becoming mechanical, worn as grooves', right: true, why: 'The skill was learned consciously and now runs below the surface (paragraphs 5 and 23). It also shows the risk: the lamp was pointed somewhere else.' },
      { text: 'The Law of Attraction', why: 'That concerns thought bringing conditions about. This is simply habit.' }] },
    { ask: 'You find you have believed something harsh and untrue about yourself for years. What does paragraph 23 advise?', options: [
      { text: 'Argue with the belief until it gives up', why: 'He says the subconscious “can not argue controversially”. Debate does not reach the groove.' },
      { text: 'Force yourself never to think it', why: 'He does not suggest this, and it often backfires: thoughts we try to suppress tend to come back more often.' },
      { text: 'Repeat a strong counter suggestion until it becomes a habit', right: true, why: 'Yes: wear a new groove. It helps if the new thought is one your own watchman would admit as true.' }] },
    { ask: 'Which suggestion should a good watchman let in?', options: [
      { text: 'Any that feels pleasant', why: 'A pleasant falsehood is still a false premise, and paragraph 16 says the whole structure falls.' },
      { text: 'One that is true, even if it is unwelcome', right: true, why: 'The test is truth. “See a doctor” was unwelcome and deserved to pass.' },
      { text: 'None. It is safest to refuse everything', why: 'Then nothing true gets in either, and the temple has nothing to build with.' }] },
  ],
  close: {
    idea: 'Most of the mind works below awareness. It builds faithfully on what it is given, so the conscious mind’s most important work is to choose what goes in, and to repeat what is worth repeating.',
    principles: [{ text: 'Consciousness lights only a small part of the mind.', ref: 1 }, { text: 'The conscious mind chooses; the subconscious carries out.', ref: 13 }, { text: 'If the premise is false, the whole structure falls.', ref: 16 }, { text: 'Guard the gate most closely when you are frightened or angry.', ref: 18 }, { text: 'Replace a harmful habit by repeating a better one.', ref: 23 }],
    practice: { paras: [29, 30, 31], minutes: [15, 20, 30, 5], tip: 'You will not manage an empty mind, and he says so himself in paragraph 30. Trying hard to block a thought tends to bring it back, so when one arrives, notice it and let it go by. If this exercise makes you distressed, stop and do something else.' },
    reflect: 'Which suggestion have you let through the gate for years without ever checking whether it is true?',
  },
  passage: {
    lines: ['Follow one signal down.', 'It leaves the light and keeps going.', 'What looked like water is a nerve.'],
    next: <a className="btn" href="#/3">Go on to Part Three</a>,
  },
}
