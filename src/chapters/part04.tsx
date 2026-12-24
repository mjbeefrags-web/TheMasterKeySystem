import { useEffect, useState } from 'react'
import { save, useSaved } from '../store'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Result, Slide, useWorld } from '../ui/controls'

const THINGS = ['Body', 'Personality', 'Memory', 'Habit', 'Feeling', 'Role']
const HAVE = [
  'You can look at your hand, move it, notice that it is tired. In Haanel’s terms it is an instrument, and something is using it.',
  'He calls it the residue of “your former method of thinking”. It has changed since you were ten. You are still the one who remembers being ten.',
  'You can go and fetch a memory. Something does the fetching.',
  'You can watch a habit run, and sometimes interrupt it. What interrupts it is not the habit.',
  'A feeling arrives, fills the glass and goes. You were there before it came.',
  'Parent, colleague, patient, friend. You take these on and put them down, sometimes in one afternoon.',
]
const Instrument: Lab = ({ show }) => {
  const [i, set] = useState(0), [ans, setAns] = useState<Record<number, 'have' | 'am'>>({}), have = Object.values(ans).filter(a => a === 'have').length, all = have === 6
  useEffect(() => show({ gain: [0, 1, 2, 3, 4, 5].map((k): number => ans[k] === 'have' ? (k === i ? 0.5 : 0.16) : k === i ? 1.3 : 0.6).concat(0.08 + have * 0.16), world: { pick: i, given: have } }), [i, ans, have, show])
  const say = (a: 'have' | 'am') => { setAns({ ...ans, [i]: a }) }
  return <>
    <p className="ask">Glass {i + 1} of 6: {THINGS[i].toLowerCase()}. Do you have this, or are you this?</p>
    <div className="row"><button className="btn" aria-pressed={ans[i] === 'have'} onClick={() => say('have')}>I have this</button><button className="btn quiet" aria-pressed={ans[i] === 'am'} onClick={() => say('am')}>I am this</button><button className="link" onClick={() => set((i + 1) % 6)}>Next glass</button></div>
    <Result>{all ? 'All six are things you have. The glasses have gone dim, and the light in the middle is the one that was answering. Haanel says that this is the “I”.' : ans[i] === 'have' ? HAVE[i] : ans[i] === 'am' ? 'A serious answer, and many philosophers would give it. Haanel would ask: if it changed overnight, would there be nobody left to notice?' : 'Six reflections. None of them has asked you a question before.'}</Result>
  </>
}
const Take: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ world: { take: v / 100 }, gain: [1 - v / 170, 1 - v / 130] }), [v, show])
  return <>
    <Slide label="One pane keeps the light for itself" value={v} onChange={set} ends={['Shares it', 'Keeps it all']} />
    <Result>{v < 8 ? 'Fifteen panes and one figure. No pane holds the whole of it.' : v < 60 ? 'One pane comes forward. The picture it was part of begins to go dark.' : 'The pane has what it wanted: a bright square of nothing in particular. The figure it belonged to is almost gone, and it was a piece of that figure.'}</Result>
  </>
}
const Promise: Lab = ({ show }) => {
  const s = useSaved(), key = 'Part 4 small promise', text = s.notes[key] ?? '', [kept, set] = useState(0), [slip, setSlip] = useState(false)
  useEffect(() => show({ world: { clear: Math.min(1, kept / 5) } }), [kept, show])
  return <>
    <label className="field">Promise yourself something small enough to keep today<input type="text" maxLength={120} value={text} placeholder="For example: drink one glass of water before noon" onChange={e => save({ notes: { ...s.notes, [key]: e.target.value } })} /></label>
    <div className="row"><button className="btn" onClick={() => { set(Math.min(5, kept + 1)); setSlip(false) }}>I kept it <b>{kept}</b></button><button className="btn quiet" onClick={() => { set(Math.max(0, kept - 1)); setSlip(true) }}>I let it go</button></div>
    <Result>{slip ? 'The image blurs a little. It does not start again from nothing, whatever paragraph 12 says. Make the next promise smaller.' : kept === 0 ? 'The glass shows someone you cannot quite make out. Your promise is saved in your notebook. Come back when you have kept it, or press now to see what keeping five would do.' : kept < 5 ? 'A little sharper. Each kept promise is one more reason to believe the next one.' : 'Clear. Nobody else had to agree. This is what he means by beginning “with small things which you know you can control”.'}</Result>
  </>
}
const Channel: Lab = ({ show }) => {
  const [v, set] = useState(35)
  useEffect(() => show({ world: { give: v / 100 } }), [v, show])
  return <>
    <Slide label="How much goes out from you?" value={v} onChange={set} ends={['Nothing', 'Everything you can']} />
    <Result>{v < 12 ? 'Nothing goes out, so there is no room for anything to come in. What you have is safe, and it is standing still.' : v < 65 ? 'It comes in on one side and leaves on the other. You are the place it passes through.' : 'The more goes out, the more comes in. That is Haanel’s claim. In ordinary life it is roughly true of skill, trust and affection, and not true of sleep.'}</Result>
  </>
}
const Silence: Lab = ({ show, active }) => {
  const calm = Math.floor(useWorld('calm', active))
  useEffect(() => show({}), [show])
  return <>
    <p className="ask">Take your hand off the mouse or the screen. Do nothing for twenty seconds.</p>
    <progress max={20} value={Math.min(20, calm)} aria-label="Seconds of stillness" />
    <Result>{calm < 2 ? 'The floor is water here, and it answers every movement you make.' : calm < 8 ? 'The rings are spreading out and getting lower.' : calm < 20 ? 'You can nearly see to the bottom. Nothing is asked of you.' : 'It is still. Nothing was done to the water. Something was stopped.'}</Result>
  </>
}

export const part04: ChapterData = {
  part: 4, title: 'The Real You', place: 'mirrors',
  theme: { '--ground': '#231431', '--deep': '#120a1a', '--ink': '#f1ebf8', '--soft': '#c4b3d8', '--light': '#f4d3a0', '--light-ink': '#2b1c08', '--plate': '#3a2450' },
  opening: 'Everything you can see of yourself is in a mirror. Who is looking?',
  letterAfter: <><p>He has a simple argument. Whatever you think, do or feel tells you something about yourself, but it is not yourself. It is a reflection. This part goes looking for what casts it.</p><p className="key">Notice how he does it. You can say “my body” and also “my mind”, and in both cases somebody is speaking. Whether that somebody is a separate thing is one of the oldest questions there is.</p></>,
  sections: [
    { id: 'instrument', title: 'You are not in the mirror', range: [1, 4], quote: [1, 3], swarm: 'selves', Lab: Instrument, first: true,
      body: <p>Six standing glasses. Each one shows something you would call “me”. Haanel’s test is simple: can you observe it? If you can, there must be something doing the observing.</p>,
      known: <p>Philosophers have argued about this for well over two thousand years. Buddhist teachers looked for the observer and reported that they found only observing. David Hume said the same. Brain research has found no single place where an “I” sits. So treat Haanel’s “I” as a position you can take, not as a discovery.</p>,
      deeper: <p>The position is useful even if the metaphysics is wrong. Therapists teach people to say “I am having the thought that I will fail” in place of “I will fail”. The thought is the same. The distance is new, and distance is what makes choice possible.</p> },
    { id: 'whole', title: 'A part and the whole', range: [5, 8], quote: [6, 7], swarm: 'whole', Lab: Take,
      body: <p>Now that he has given you a powerful “I”, he limits it straight away. It is part of something larger. If it takes from the rest, it takes from itself.</p>,
      known: <p>“Inevitably” is too strong. People do profit from the weakness of others, and some die rich. What does hold up is narrower: where people meet again and again, those who cheat tend to lose the partners they need.</p>,
      deeper: <p>The same rule returns in almost every part. It is a channel that must stay open in Part Five, and service in Part Twenty-Three. Haanel’s book is often sold as a way to get things. Read in order, it keeps saying that you cannot get them alone.</p> },
    { id: 'will-to-be', title: 'I can be what I will to be', range: [9, 14], quote: [9, 12], swarm: 'promise', Lab: Promise,
      body: <p>Here is the best known sentence of the course. He asks you to say it night and morning. Then he adds a condition people tend to skip: start only what you mean to finish.</p>,
      known: <><p>Keeping small promises does build the confidence to make larger ones. Psychologists call it self-efficacy, and small successes are its best source.</p><p>But one broken resolution is not “ignominious failure”. People who are hard on themselves after a slip are <em>more</em> likely to give up. Begin again, smaller.</p></>,
      deeper: <p>He also says that people and things “will respond to your every wish” once you control yourself. Other people have wishes of their own. The sentence just before it is the wiser one: many have found it easier to rule a kingdom than themselves.</p> },
    { id: 'channel', title: 'The channel', range: [15, 24], quote: [20, 21], swarm: 'channel', Lab: Channel,
      body: <p>If the “I” is a part of something without limits, how do you draw on it? Not by reaching. By letting it through. He calls you a channel, and a channel closed at one end is a ditch.</p>,
      known: <p>Paragraph 16 claims this is “accepted by the best religious thought as well as the best scientific thought.” Science takes no position on it. Physicists describe energy precisely, and nothing in the description says it wants to be of service.</p>,
      deeper: <p>He quotes the Bible, Herbert Spencer and a Protestant minister, one after another. Each meant something different by “infinite”. New Thought writers often lined up authorities like this. Notice how persuasive it feels, and then check whether they agree.</p> },
    { id: 'silence', title: 'Silence', range: [25, 29], quote: [25, 28], swarm: 'channel', Lab: Silence, first: true,
      body: <p>The last room has no mirrors in it. There is a floor of water, and a light that rises and falls.</p>,
      known: <p>Rest and quiet help attention and memory to recover; that is well supported. So is his point about exercise in paragraph 28: a thought becomes easier with each repetition, until it runs by itself. That is just as true of a harsh thought as of a good one.</p>,
      deeper: <p>He opens the paragraph on silence with overwork. In 1916 many readers worked sixty hours a week. “Power comes through repose” was not a decoration. It went against how they lived.</p> },
  ],
  lamps: 'Ten lamps stand between the last mirrors. Each question you try lights one.',
  notes: { 31: 'His definition, not a measurement. In physics energy has a unit and can be metered; thought “energy” here is a metaphor for effect.', 32: 'He compares thought with light. No such wave has been found between people. Within one head, signals do travel, by chemistry and electricity.', 33: '“Love” here means feeling in general: what you care about, you go on thinking about.', 34: 'Repetition, in other words. Part Nine is built on this.', 35: 'It comes from the “I”, the one that was not in any of the mirrors.', 36: 'Paragraph 28 gives a plainer answer: “by exercise.”', 37: 'The shortest answer in the book. Compare it with how the book is usually advertised.', 38: 'The channel again: what does not flow out cannot flow in.', 39: 'Only the body, for now. Stillness of mind is the exercise.', 40: 'It is the first step, so he does not call it the whole journey.' },
  checks: [
    { ask: 'You notice that you are angry. In Haanel’s terms, what is the anger?', options: [{ text: 'It is who I really am, coming out', why: 'That makes you the reflection. He would say the anger is in the glass.' }, { text: 'Something I am having, which I can observe', right: true, why: 'Yes. And because you can observe it, there is room to decide what to do.' }, { text: 'An illusion that I should ignore', why: 'He never says feelings are unreal. An instrument is real; it is just not the player.' }] },
    { ask: 'Someone has broken their resolution to walk each day. Which next step fits both paragraph 13 and what we know now?', options: [{ text: 'Resolve to run a marathon, to make up for it', why: 'A larger promise after a broken one is the likeliest to break.' }, { text: 'Accept that they have formed the habit of failure', why: 'That is the harsh reading of paragraph 12, and it makes giving up more likely.' }, { text: 'Promise a five minute walk tomorrow, and keep it', right: true, why: 'Small things which you know you can control, and then a gradual increase.' }] },
    { ask: 'Why does he bring in service, in a chapter about the “I”?', options: [{ text: 'Because the “I” is part of a whole, and gains only as the whole gains', right: true, why: 'Yes. The wall of panes: a part cannot antagonise another part without losing by it.' }, { text: 'Because being modest is good manners', why: 'His argument is about how things work, not about manners.' }, { text: 'Because the “I” does not matter', why: 'He gives it more power than almost any writer of his time. Then he says what it is for.' }] },
  ],
  close: {
    idea: 'You have a body, a history, moods and habits, and you can observe all of them. Whatever does the observing can also choose. Give it small promises, keep them, and give it quiet.',
    principles: [{ text: 'What you can observe is an instrument, not you.', ref: 1 }, { text: 'A part cannot gain against the whole.', ref: 7 }, { text: 'Start only what you mean to finish, and start small.', ref: 13 }, { text: 'To get it we must give it.', ref: 20 }, { text: 'Power comes through repose.', ref: 25 }],
    practice: { paras: [30, 31, 32], minutes: [15, 20, 30, 5], tip: 'You do not have to destroy anything. Name what is there, “worry”, “envy”, and let it stand in its glass while you sit in front of it. If something painful will not loosen, that is not a failure of will. It may need another person to hear it.' },
    reflect: 'Which of the six glasses do you most often mistake for yourself?' },
  passage: { lines: ['One glass is left. Walk up to it.', 'It breaks, and it was only light.', 'Follow the light. It is beginning to draw something.'] },
}
