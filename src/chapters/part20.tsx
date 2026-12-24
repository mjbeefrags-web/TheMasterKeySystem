import { useEffect, useRef, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Result, Slide, Toggles } from '../ui/controls'

const Notice: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ world: { rec: v / 100 } }), [v, show])
  return <>
    <Slide label="You have been standing here for a while. How much of it have you noticed?" value={v} onChange={set} ends={['A dark room', 'All of it']} text={v < 20 ? 'hardly anything' : v < 70 ? 'some of it' : 'nearly all'} />
    <Result>{v < 20 ? 'Some stone. An echo. You were on your way somewhere else.' : v < 70 ? 'Are those stars, up there?' : 'Gold leaf and blue, fifteen metres above your head. Nobody put it there just now. All that changed was that you saw it.'}</Result>
  </>
}
const Glass: Lab = ({ show }) => {
  const [on, set] = useState<string[]>([]), a = on.includes('Thought'), b = on.includes('Feeling')
  useEffect(() => show({ world: { idea: +a, feel: +b } }), [a, b, show])
  return <>
    <Toggles label="A window. What shall we make it of?" options={['Thought', 'Feeling']} on={on} onChange={set} />
    <Result>{a && b ? 'Now it is a window, and the floor is covered with it. “The required combination is thought and feeling.”' : a ? 'Every line in the right place, and nothing comes through. “Thought without feeling is cold.”' : b ? 'Very warm, and a great deal of it. Nobody could tell you what it is a picture of.' : 'A round hole in a wall, waiting.'}</Result>
  </>
}
const Breath: Lab = ({ show, active }) => {
  const [n, set] = useState(-1), t = useRef(0)
  useEffect(() => { if (!active) set(-1) }, [active])
  useEffect(() => { show({ world: { air: n >= 0 ? Math.min(1, 0.25 + n * 0.15) : 0 } }); clearInterval(t.current); if (n >= 0 && n < 6) t.current = window.setTimeout(() => set(n + 1), 10000); return () => clearTimeout(t.current) }, [n, show])
  return <>
    <div className="row"><button className="btn" onClick={() => set(n < 0 ? 0 : -1)}>{n < 0 ? 'Breathe with the lamp' : 'That is enough'}</button></div>
    <Result>{n < 0 ? 'In as it grows, out as it fades. It takes about a minute. If counting breaths makes you uneasy, just watch the lamp.' : n < 6 ? ['In as it grows. Out as it fades.', 'No need for deep breaths. Small and slow will do.', 'Let the way out be a little longer.', 'Your shoulders may come down now.', 'Nothing else is needed from you.', 'One more.'][n] : 'Six breaths. The room has not changed. You may have, slightly.'}</Result>
  </>
}
const Door: Lab = ({ show }) => {
  const [n, set] = useState(0), [open, setOpen] = useState(false), [push, setPush] = useState(0), t = useRef(0)
  useEffect(() => { show({ world: { push, door: open ? 1 : 0 } }) }, [push, open, show])
  useEffect(() => () => clearTimeout(t.current), [])
  const shove = () => { set(n + 1); setPush(1); clearTimeout(t.current); t.current = window.setTimeout(() => setPush(0), 260) }
  return <>
    <div className="row">{!open && <button className="btn quiet" onClick={shove}>{n ? 'Push harder' : 'Push the door'}</button>}<button className="btn" onClick={() => setOpen(!open)}>{open ? 'Let it close' : 'Step back, and look at it'}</button></div>
    <Result>{open ? n > 1 ? 'The hinges are on your side. It opens towards you, and could not do that while you were leaning on it.' : 'The hinges are on your side. It opens towards you.' : ['A very large door. It does not look locked.', 'It does not move.', 'It does not move, and you are a little out of breath.', 'You are strong. So is the frame behind the door.'][Math.min(n, 3)]}</Result>
  </>
}

export const part20: ChapterData = {
  part: 20, title: 'Recognition', place: 'vault',
  theme: { '--ground': '#17181d', '--deep': '#0a0b0f', '--ink': '#f2ecdf', '--soft': '#bdb8ae', '--light': '#ffd08a', '--light-ink': '#241a0a', '--plate': '#262830' },
  opening: 'A building, late, with no lamps lit. Stand still for a moment. Your eyes will get used to it.',
  letterAfter: <><p>“It is within us, that it is — us —”. He stops for a dash on both sides of the smallest word in the sentence. The whole part hangs on it.</p><p className="key">If all is one and all is good, where does evil come from? He will answer that good and evil are names for what thinking does. It fits what people do to one another. It says little about an earthquake, or a sick child. We leave the question open here. It is a good building for that.</p></>,
  sections: [
    { id: 'there', title: 'What was always there', range: [1, 8], quote: [2, 3], swarm: 'gold', Lab: Notice, first: true,
      body: <p>You may own all the wealth there is, and if you do not know it you are poor. This is the hinge of the whole course for him: not getting, but recognising.</p>,
      known: <><p>There is a sober form of this. People often fail to use skills, friends and help that they have, because they do not think of them. Simply listing them is a well-tried first step in counselling.</p><p>Paragraph 5 is unkind and mistaken: “the less we think the more we shall have to work”. Many people work very hard, think very well, and are badly paid.</p></>,
      deeper: <p>“Thinking is the true business of life.” Notice that he does not say business is the true business of life, although he was a businessman and wrote for businessmen.</p> },
    { id: 'glass', title: 'Thought and feeling', range: [9, 19], quote: [17, 18], swarm: 'gold', Lab: Glass, first: true,
      body: <p>Inspiration, for him, is an art of receiving. It needs quiet. And it needs two things at once, which many people keep in separate rooms.</p>,
      known: <><p>Feeling does steer thinking. People with certain brain injuries, who reason well but feel little, find it very hard to make everyday decisions.</p><p>Paragraph 12 says that if we fear a calamity, we call it to us. Please do not carry that. Job, whom he quotes, had done nothing wrong, and that is the point of the story.</p></>,
      deeper: <p>He uses the word “superman” in paragraph 19. It was in fashion, from Nietzsche and from Shaw’s play of 1903. He means someone who serves by means of a power that he understands. Others soon used the word for much worse things.</p> },
    { id: 'breath', title: 'Every breath', range: [20, 26], quote: [20, 21], swarm: 'gold', Lab: Breath, first: true,
      body: <p>You take some twenty thousand breaths a day. He asks you to be present at a few of them.</p>,
      known: <><p>Slow breathing, about six breaths a minute, does calm most people. It lowers blood pressure a little, and the heart settles into a wider rhythm. The effect is real and modest.</p><p>“Pranic Ether” is a term of his time, put together from Indian yoga and an older physics. Breath brings oxygen, and nobody has found anything else in it. It will not “free yourself from disease”, as paragraph 25 has it.</p></>,
      deeper: <p>“The intention governs the attention.” The breath is the same breath. What changes is that you are there.</p> },
    { id: 'force', title: 'Not by force', range: [27, 30], quote: [29, 30], swarm: 'gold', Lab: Door, first: true,
      body: <p>He now warns against willpower. You cannot sow one thing, and compel it to come up as another.</p>,
      known: <p>Research supports him here more than one might expect. People who reach their goals do not mainly fight temptation better. They arrange their lives so that there is less to fight: good habits, a different route home, no biscuits in the house.</p>,
      deeper: <p>We must “be”, he says, before we can “do”. It is the thought from Part Three, and from Part Seventeen. By now you may have noticed that he has about seven ideas, and walks round them again and again. That is how one gets to know a building.</p> },
  ],
  lamps: 'Ten candles stand between the pillars ahead. Each question you try lights one.',
  notes: { 191: 'Two conditions: that you see it, and that you use it.', 192: 'One word. You noticed the ceiling.', 193: 'For him, by thinking. Being quiet helps too.', 194: 'A surprising line for a book on success.', 195: 'He explains it at once: to work with the way things are.', 196: 'The same as learning any craft.', 197: 'His deepest belief. It cannot be measured, and he says it as a fact.', 198: 'Here is the claim that does harm. Illness and want have many causes. They are not a verdict on your thoughts.', 199: 'The art of noticing that it is everywhere. Even under your feet.', 200: 'What we do depends on what we are. So far, so good. What happens to us depends on more than that.' },
  checks: [
    { ask: 'Someone tells you that you explain things well. You had never noticed. What is that, in this part’s terms?', options: [{ text: 'Flattery', why: 'Possibly. Look and see whether it is true, before you throw it away.' }, { text: 'Recognition of something that was there already', right: true, why: 'Yes. Nothing was added. But from now on you can use it.' }, { text: 'A new talent', why: 'It is only new to you.' }] },
    { ask: 'You have written a perfect plan, and you do not care about it at all. Which half is missing?', options: [{ text: 'The lines', why: 'You have lines. You could trace every one.' }, { text: 'The light', right: true, why: 'Yes. What would have to be in it to make you care? Begin there.' }, { text: 'More planning', why: 'More lead, and still no glass.' }] },
    { ask: 'You keep failing by willpower to get up early. What would the door advise?', options: [{ text: 'More willpower', why: 'You are leaning on it. It opens the other way.' }, { text: 'Change something the evening before', right: true, why: 'Yes. Step back and find the hinges.' }, { text: 'Accept that you are lazy', why: 'The door was not lazy. It was a matter of direction.' }] },
  ],
  close: {
    idea: 'Much of what you are looking for was there when you came in. Be quiet enough to see it. Let thought and feeling make one window. Breathe. And where something will not move, step back and look for the hinges.',
    principles: [{ text: 'What you have not recognised, you cannot use.', ref: 2 }, { text: 'Think it clearly, and also feel it.', ref: 17 }, { text: 'Be present when you breathe.', ref: 20 }, { text: 'Work with the way things are. Do not force them.', ref: 29 }],
    practice: { paras: [31], minutes: [10, 15, 20, 5], tip: 'This is a prayer more than an exercise, and he calls it “scientifically exact”, which it is not. If the words are yours, use them. If not, sit with one plain question: what is here already?' },
    reflect: 'What do you have that you have never counted?' },
  passage: { lines: ['The roof ends here. It was never finished.', 'There is a great deal of sky.', 'It would be good to see this from higher up.'] },
}
