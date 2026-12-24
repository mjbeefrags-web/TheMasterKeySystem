import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Toggles } from '../ui/controls'

const FIG = ['A boat', 'A house', 'A tree']
const VISIT = ['A few loose stars. Everything on the chart starts like this.', 'Something is there. You could not draw it yet.', 'The main lines hold. You begin to know where the next one goes.', 'Now the details come by themselves, when you are not pushing.', 'Clear and clean-cut. You could give this to somebody, and they could build it.']
const Plan: Lab = ({ show }) => {
  const [f, set] = useState(0), [n, setN] = useState(0)
  useEffect(() => show({ pose: 0.92 * (1 - n / 4), gain: [0, 1, 2].map((i): number => i === f ? 0.6 + n * 0.12 : 0) }), [f, n, show])
  return <>
    <Choice label="Choose something to picture" value={String(f)} options={FIG.map((t, i) => [String(i), t])} onChange={v => { set(+v); setN(0) }} />
    <div className="row"><button className="btn" onClick={() => setN(Math.min(4, n + 1))} disabled={n === 4}>Go back to the chair</button>{n > 0 && <button className="link" onClick={() => setN(0)}>Let it go</button>}</div>
    <Result>{VISIT[n]}</Result>
  </>
}
const FAULT = [['The coil', 'It stood outside the ring, where it could never pull.'], ['The shaft', 'It was bent. At speed it would have shaken itself to pieces.'], ['The base', 'Too narrow, and tilted. It would have walked across the floor.']]
const Prototype: Lab = ({ show }) => {
  const [ok, set] = useState([false, false, false]), n = ok.filter(Boolean).length, [last, say] = useState(-1)
  useEffect(() => show({ pose: [0, ...ok.map(o => o ? 0 : 1)], gain: [0.7, ...ok.map(o => o ? 0.7 : 1.15)], world: { fix: n } }), [ok, n, show])
  return <>
    <p className="ask">Turn it round in your mind. Three things are wrong. Put them right.</p>
    <div className="row">{FAULT.map(([t], i) => <button key={t} className="btn quiet" aria-pressed={ok[i]} onClick={() => { set(ok.map((o, k) => k === i ? !o : o)); say(ok[i] ? -1 : i) }}>{t}</button>)}</div>
    <Result>{n === 3 ? 'It runs, and runs smoothly. No metal has been cut. Tesla said that he worked in this way.' : last >= 0 ? FAULT[last][1] : 'It turns, badly. Finding that out here costs nothing.'}</Result>
  </>
}
const S3 = ['Earnest Desire', 'Confident Expectation', 'Firm Demand'], ALONE: Record<string, string> = { 'Earnest Desire': 'Feeling alone. It pulls hard, and in every direction. The star will not stay up.', 'Confident Expectation': 'Thought alone. It knows how things should go, and does not much care.', 'Firm Demand': 'Will alone. It holds on, and has forgotten to what.' }
const Braid: Lab = ({ show }) => {
  const [on, set] = useState<string[]>([])
  useEffect(() => show({ pose: [...S3.map(s => on.length === 3 ? 0 : on.includes(s) ? 0.55 : 1), on.length === 3 ? 0 : 1], gain: [...S3.map(s => on.includes(s) ? 0.65 : 0.12), on.length === 3 ? 0.9 : 0.12] }), [on, show])
  return <>
    <Toggles label="Pick up the strands" options={S3} on={on} onChange={set} />
    <Result>{on.length === 0 ? 'Three loose strands, and a star that has fallen a long way down.' : on.length === 1 ? ALONE[on[0]] : on.length === 2 ? 'Two strands twist, and untwist again as soon as they carry weight.' : 'Three make a braid, and it holds. Feeling gives it life, thought gives it direction, will keeps it steady.'}</Result>
  </>
}
const Planted: Lab = ({ show, active }) => {
  const [g, set] = useState(0), [digs, setDigs] = useState(0), [dug, setDug] = useState(false)
  useEffect(() => { if (!active) return; const t = setInterval(() => set(x => Math.min(1, x + 0.0125)), 250); return () => clearInterval(t) }, [active])
  useEffect(() => { if (!dug) return; const t = setTimeout(() => setDug(false), 1500); return () => clearTimeout(t) }, [dug])
  useEffect(() => show({ world: { grow: g, dig: dug ? 1 : 0 } }), [g, dug, show])
  return <>
    <button className="btn" onClick={() => { set(0); setDigs(digs + 1); setDug(true) }}>Dig it up, to see if it is growing</button>
    <Result>{dug ? 'It was growing. You have broken the root to find out.' : g >= 1 ? 'It flowered. You had only to leave it alone, and that was the hard part.' : digs > 2 ? `You have looked ${digs} times. It has started ${digs + 1} times.` : g > 0.45 ? 'Something is above the ground. Keep your hands in your pockets.' : 'There is a seed down there. It needs about twenty seconds, and it needs you not to look.'}</Result>
  </>
}

export const part07: ChapterData = {
  part: 7, title: 'Making the Image', place: 'chart',
  theme: { '--ground': '#0a1c46', '--deep': '#050e26', '--ink': '#eef4ff', '--soft': '#a9bfe8', '--light': '#ffd79a', '--light-ink': '#2a1c05', '--plate': '#15306a' },
  opening: 'Nobody drew the constellations up there. Somebody saw them, and went on seeing them.',
  letterAfter: <><p>He would like you to make a picture of what you want, and to make it well: clear, whole and in detail. There is no charge for size.</p><p className="key">Notice the other half. “There is much work to be done”, and no one else can do it. The picture tells you what the work is for.</p></>,
  sections: [
    { id: 'plan', title: 'The plan', range: [1, 6], quote: [2, 3, 6], swarm: 'plans', Lab: Plan,
      body: <p>The first step he calls idealization. It is the picture before the picture: dim, unfinished, yours. It does not come at once, and you are not doing it wrong.</p>,
      known: <p>“You will come to know what the future holds for you” is a promise no picture can keep. What a clear picture does give you is a way to tell whether the next step goes towards it or away from it.</p>,
      deeper: <p>He warns that “reading about it will not bring about any result”. That applies to this page too. The chair is real. It is the one in your room.</p> },
    { id: 'inventor', title: 'The architect and the inventor', range: [7, 10], quote: [9, 10], swarm: 'motor', Lab: Prototype,
      body: <p>To see how far this can go, he calls a witness: Nikola Tesla, who said that he built and corrected his machines in the mind before he touched any metal.</p>,
      known: <p>Mental rehearsal helps. Studies of athletes, surgeons and musicians find that imagined practice improves performance, though less than real practice does, and best when the two are combined. Tesla’s claim of twenty years without an exception is his own account. His records show inventions that did not work.</p>,
      deeper: <p>Watch what Tesla is doing here. He is not wishing for a motor. He is looking for faults. A mental picture is useful when you let it be wrong.</p> },
    { id: 'strands', title: 'Three strands', range: [11, 18], quote: [13, 18], swarm: 'braid', Lab: Braid, first: true,
      body: <p>What makes a picture more than a daydream? In paragraph 18 he names three things, and says exactly which part of you each of them comes from.</p>,
      known: <p>He counts “over five million” brain cells. The true figure is nearer eighty-six billion. As for the “billions of mental workers” in the body: cells do respond to signals, but they do not understand messages in the way that a person does.</p>,
      deeper: <p>“These three cannot fail to bring about Attainment.” They can. Wanting, expecting and persisting will improve your chances at almost anything, and that is a great deal. It is not a guarantee, and if you fail it does not prove that your desire was weak.</p> },
    { id: 'planted', title: 'Leave it planted', range: [19, 30], quote: [23, 24, 26], swarm: 'sown', Lab: Planted,
      body: <p>Then comes the mistake that nearly everybody makes. You plant the thing, you are anxious, and every fifteen minutes you go out to see.</p>,
      known: <><p>On debt, take care. Worry about money does narrow attention, and that can lead to worse decisions. But debt also comes from illness, low pay and bad luck, and thinking about abundance pays nothing back.</p><p>If you are in debt, look at the figures, and talk to someone who advises on it. In Haanel’s own terms, that is being “ready to act when the time comes.”</p></>,
      deeper: <p>He remarks that majorities “are always led, they never lead” and reminds us that they fought the steam engine. True, and majorities have also been right against many a lonely visionary. Being alone with an idea does not tell you whether it is good.</p> },
  ],
  lamps: 'Ten stars hang ahead. Each question you try lights one. When all ten are lit, look at the shape.',
  notes: { 61: 'As plain as he ever gets. It is a process, so it takes time.', 62: 'Nearer, he says. In practice it is you who move, because now you know the way.', 63: 'The dim first plan, before the details.', 64: 'Seeing, then feeling, then being. This order is worth remembering.', 65: 'You went back to the chair four times.', 66: 'The number was wrong and the idea was sound: a great deal happens below what you notice.', 67: 'He credits a law. The part you can check yourself is that a clear aim changes what you notice and whom you talk to.', 68: 'Feeling, thought and will: the braid.', 69: 'This is his explanation. Many fail for reasons that have nothing to do with their thoughts.', 70: 'So the exercise is to turn the picture round, and not to argue with it.' },
  checks: [
    { ask: 'You are planning a small garden, and the picture in your mind keeps changing. According to paragraph 6, what is happening?', options: [{ text: 'You lack talent for visualizing', why: 'He expects this: “First the general plan will be dim, but it will take shape”.' }, { text: 'This is how it starts. Return to it daily', right: true, why: 'Yes. First the plan, then the outline, then the details.' }, { text: 'You should begin digging and see', why: 'Some people do work well that way. It is the opposite of his advice here.' }] },
    { ask: 'You have applied for a job. Which of these is digging up the seed?', options: [{ text: 'Preparing for the interview', why: 'That is the “more and better work” he expects of you while you wait.' }, { text: 'Applying for another job as well', why: 'He says to keep “an open mind” and be ready to act. Nothing is disturbed by it.' }, { text: 'Refreshing your inbox every fifteen minutes', right: true, why: 'Yes. It even matches his interval. It changes nothing, except you.' }] },
    { ask: 'What did Tesla use his mental pictures for?', options: [{ text: 'Finding and correcting faults before building', right: true, why: 'Yes: “improved by his thought” until he could see no fault anywhere.' }, { text: 'Attracting money for the work', why: 'He was rather bad at that. It is not what the quotation says.' }, { text: 'Feeling confident', why: 'Perhaps that came too. But the picture was a workshop, not a comfort.' }] },
  ],
  close: {
    idea: 'Make a picture of what you want, and go back to it until it is clear enough to show its own faults. Bring feeling, thought and will to it. Then plant it, do the day’s work, and do not dig.',
    principles: [{ text: 'The plan comes first, and it comes slowly.', ref: 6 }, { text: 'Repetition is what makes an image clear.', ref: 13 }, { text: 'Desire, expectation and demand work only together.', ref: 18 }, { text: 'Think about what you want, not about its absence.', ref: 24 }, { text: 'Plant the seed, and leave it undisturbed.', ref: 27 }],
    practice: { paras: [31], minutes: [10, 15, 20, 5], tip: 'Choose someone who is easy to like. If no picture comes, start from the voice: most people can hear a friend say hello. Let them say something that you did not plan.' },
    reflect: 'What do you keep digging up to see if it is growing?' },
  passage: { lines: ['The stars are slowing down.', 'Each one is moving to a place.', 'There is a rule here. You are about to fall into it.'] },
}
