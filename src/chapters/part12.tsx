import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Toggles } from '../ui/controls'

const L3 = ['Know your power', 'Dare', 'Trust it enough to act']
const MISS = ['You are brave and trusting, and have not checked what you can do. The light lands anywhere.', 'You know that you can, and you believe in it. You have not put yourself at risk, so the bowl stays cold.', 'You know, and you have begun. But you keep taking your hand away to see whether it works.']
const Lenses: Lab = ({ show }) => {
  const [on, set] = useState<string[]>([]), k = L3.map(l => on.includes(l))
  useEffect(() => show({ world: { l0: +on.includes(L3[0]), l1: +on.includes(L3[1]), l2: +on.includes(L3[2]) } }), [on, show])
  return <>
    <Toggles label="Three lenses. Swing them into the light" options={L3} on={on} onChange={set} />
    <Result>{on.length === 3 ? 'It catches. No light was added. It is the same daylight as before, and all of it is going to one place.' : on.length === 2 ? MISS[k.indexOf(false)] : on.length === 1 ? 'A little narrower. One lens by itself does not make a fire.' : 'There is plenty of light, and there is a cold bowl.'}</Result>
  </>
}
const IDEAS: [string, string][] = [['ka', 'A person'], ['kb', 'A ball'], ['kc', 'A star']]
const Sculptor: Lab = ({ show }) => {
  const [k, set] = useState({ ka: 0, kb: 0, kc: 0 }), [v, pick] = useState('ka'), hours = Math.round((k.ka + k.kb + k.kc) * 4), used = Object.values(k).filter(Boolean).length, done = Object.values(k).some(x => x === 1)
  useEffect(() => show({ world: k }), [k, show])
  return <>
    <Choice label="A block of marble. What will it be?" value={v} options={IDEAS} onChange={pick} />
    <div className="row"><button className="btn" disabled={done || hours > 6} onClick={() => set({ ...k, [v]: k[v as 'ka'] + 0.25 })}>Carve for an hour</button>{hours > 0 && <button className="link" onClick={() => set({ ka: 0, kb: 0, kc: 0 })}>Send for a new block</button>}</div>
    <Result>{hours === 0 ? 'You may change your mind whenever you like.' : done && used === 1 ? 'Four hours, one idea. There it stands.' : done || hours > 6 ? `${hours} hours of honest work. The marble took you at your word every single time.` : used > 1 ? 'Both ideas are in there now. What you cut away for the one is missing from the other.' : `${hours} ${hours === 1 ? 'hour' : 'hours'}. It does not look like much yet. This is about when a new idea arrives.`}</Result>
  </>
}
const SHOWS: [string, string, string][] = [['0', 'A séance', 'Fashionable when he wrote. Many famous mediums were caught using cloth, wires and helpers. Not one has produced a spirit under fair conditions.'], ['1', 'Reading minds', 'A century of experiments has not shown that it exists. Haanel believed that it did, and advised against it.'], ['2', 'Hypnotism', 'This one is real. It is a state of deep absorption, and trained people use it to ease pain and worry. It cannot make you a puppet. Haanel’s warning about ruling another person’s will is still a good one.']]
const Counterfeit: Lab = ({ show }) => {
  const [v, set] = useState(''), [lamp, setLamp] = useState(true)
  useEffect(() => show({ world: { which: v === '' ? -1 : +v, lamp: lamp ? 1 : 0 } }), [v, lamp, show])
  return <>
    <Choice label="Something appears in the light" value={v} options={SHOWS.map(s => [s[0], s[1]])} onChange={x => { set(x); setLamp(true) }} />
    {v !== '' && <button className="btn quiet" onClick={() => setLamp(!lamp)}>{lamp ? 'Stop attending to it' : 'Attend to it again'}</button>}
    <Result>{v === '' ? 'He lists the counterfeits of thought-power, one after the other.' : lamp ? SHOWS[+v][2] : 'It sinks to the floor. As he says, “as soon as the will is withdrawn the forms wither”.'}</Result>
  </>
}
const CALLS = ['Did you lock the door?', 'Three new messages', 'What is for dinner?', 'You could check the time', 'Is this working yet?', 'There is an itch on your nose', 'Something else would be more useful', 'You are doing very well!']
const Focus: Lab = ({ show, active }) => {
  const [run, setRun] = useState(false), [t, set] = useState(0), [hits, setHits] = useState(0), done = t >= 24, i = Math.floor(t / 3)
  useEffect(() => { if (!run || done || !active) return; const k = setInterval(() => set(x => x + 0.25), 250); return () => clearInterval(k) }, [run, done, active])
  const clear = run ? Math.min(1, t / 22) : 0
  useEffect(() => show({ world: { clear } }), [clear, show])
  return <>
    {!run || done ? <button className="btn" onClick={() => { set(0); setHits(0); setRun(true) }}>{done ? 'Again' : 'Look at it, and do nothing'}</button>
      : <button className="btn quiet" onClick={() => { set(Math.max(0, t - 7)); setHits(hits + 1) }}>{CALLS[i % CALLS.length]}</button>}
    <Result>{!run ? 'There is something in the beam. It will take twenty-four seconds. A button will keep asking for your attention. You do not have to press it.' : done ? hits ? `It was a key. You went away ${hits === 1 ? 'once' : `${hits} times`} and came back, and coming back is the exercise.` : 'It was a key. You did nothing at all, and that was not easy.' : hits && t < 6 ? 'Gone again. Never mind. Look.' : t < 9 ? 'It is not clear yet. Stay.' : 'It is coming.'}</Result>
  </>
}

export const part12: ChapterData = {
  part: 12, title: 'Concentration', place: 'beam',
  theme: { '--ground': '#1c2a28', '--deep': '#0d1615', '--ink': '#f3f3e6', '--soft': '#bccfc6', '--light': '#ffe6a6', '--light-ink': '#241d08', '--plate': '#2a3d39' },
  opening: 'A round hall, almost dark. There is one hole in the roof, and one beam. It moves so slowly that you cannot catch it moving.',
  letterAfter: <><p>Before you can get, you must give. If you have no money, give time. If you have no time, give thought. He does not let anybody off.</p><p className="key">Attention is the thing to give in here. Follow the beam round the hall. There will be something in it each time.</p></>,
  sections: [
    { id: 'steps', title: 'Three steps', range: [1, 5], quote: [3, 4], swarm: 'keyed', Lab: Lenses,
      body: <p>He admits that it is hard: we go “one step forward and two steps backward”. Then he offers three steps in order, and says that none can be left out.</p>,
      known: <p>Paragraph 5 says that you are “not restricted as to material or cost”. Most of us are. The three steps are useful all the same, and people who study motivation find something similar: believing that you can do a thing makes you likelier to start and to keep going. The belief is most reliable when it rests on having done a smaller one.</p>,
      deeper: <p>“Eternal vigilance is the price of success” is a twist on a much older saying about liberty. He liked to borrow a good sentence and change one word.</p> },
    { id: 'sculptor', title: 'The sculptor', range: [6, 9], quote: [6, 7], swarm: 'keyed', Lab: Sculptor, first: true,
      body: <p>Here is one of his best pictures. It needs no belief at all. Try it, and be as changeable as you like.</p>,
      known: <p>Changing your mind is not always a fault. When you learn something new, changing the plan is sensible. What costs so much is changing it every fifteen minutes, before anything has been learned. Studies of task-switching agree: each switch leaves part of your attention behind.</p>,
      deeper: <p>Paragraph 8 turns to people who lost their money, and blames “indecision and negative thought”. Sometimes. There were also bank failures and wars. Being ruined does not show that somebody thought wrongly.</p> },
    { id: 'counterfeits', title: 'Counterfeits', range: [10, 17], quote: [10, 15], swarm: 'ghosts', Lab: Counterfeit,
      body: <p>A surprise: the man who promises so much from thought is stern about séances, thought-reading and hypnotism.</p>,
      known: <><p>Paragraph 13 speaks of “Hindu worshippers” and their “so-called adepts”. It is a caricature. It describes stage wonders and calls them a religion. Hindu traditions have thought about attention for more than two thousand years, and Western books like this one took a good deal from them.</p><p>He also says that right thinking protects us from “all manner and form of danger”. It does not.</p></>,
      deeper: <p>This site tries to hold your attention, with slow movement, breath and quiet. That is absorption, and you are the one doing it. You can stop at any moment, and nothing here will ask you to believe something because you are relaxed.</p> },
    { id: 'focus', title: 'Into focus', range: [18, 27], quote: [25, 27], swarm: 'keyed', Lab: Focus,
      body: <p>“The intention governs the attention.” You cannot force yourself to see clearly. You can go on looking.</p>,
      known: <><p>Paragraph 23 says that a new idea needs a new brain cell. The detail is wrong. Learning mostly changes the connections between cells you already have. The conclusion stands: what you pay attention to, again and again, changes your brain, and so new ideas become easier to take in.</p><p>He also calls gravity, electricity and love one and the same kind of law. The first two can be measured.</p></>,
      deeper: <p>Look at how he excuses failure in paragraph 21: if it does not work, you have not understood it well enough. That may be so for arithmetic. But an idea that can never be wrong, whatever happens, has not been tested at all.</p> },
  ],
  lamps: 'Ten small lamps hang along the wall. Each question you try lights one.',
  notes: { 111: 'Here he says “spiritual nature”, where paragraph 1 says “creative power”. For him they are the same.', 112: 'Know, dare, trust. The bowl was cold until all three were in line.', 113: 'You study how things work. He never suggests a short cut.', 114: 'You adjust yourself to the law, and not the law to yourself.', 115: 'A sentence worth keeping: success is measured by how well you cooperate.', 116: 'Feeling gives a thought its life. Leave out the vibration, and it is still true of most things you have finished.', 117: 'He says that it is irresistible in the way gravity is. Gravity earned that by being measured.', 118: 'Difficult is not the same as impossible. Notice, though, that the law itself is never put in question.', 119: 'New connections, rather than new cells. He was close.', 120: 'It unfolds. Nobody hands it to you.' },
  checks: [
    { ask: 'Someone starts to learn the violin, then Spanish, then coding, all since Monday. What would the sculptor say?', options: [{ text: 'Choose the best of the three first', why: 'You could spend a long time choosing. The marble would still be a block.' }, { text: 'Cut in one direction long enough to see a shape', right: true, why: 'Yes. Any of the three would do. All three at once make gravel.' }, { text: 'Learn faster', why: 'More chips an hour do not make a figure.' }] },
    { ask: 'While you try to concentrate, your mind wanders off for the fifth time. What does that mean?', options: [{ text: 'You are bad at this', why: 'Everybody’s mind wanders, and very often.' }, { text: 'You should press harder', why: '“Never try to do any mental work under pressure,” says his exercise.' }, { text: 'You have a fifth chance to come back', right: true, why: 'Yes. The coming back is the part that you are training.' }] },
    { ask: 'Why does he warn against ruling another person’s will?', options: [{ text: 'It never works', why: 'He thought that it could work, and that this was the problem.' }, { text: 'The one who does it loses power of their own', right: true, why: 'Yes. Slowly but surely, he says, that person gives away the power that was theirs.' }, { text: 'It is against the law', why: 'He was not speaking about that kind of law.' }] },
  ],
  close: {
    idea: 'The light was enough all along. Concentration adds nothing to it. It brings what you have to one place, and leaves it there. And when it wanders, as it will, you bring it back without a scolding.',
    principles: [{ text: 'Know your power, dare, and trust it.', ref: 4 }, { text: 'Hold one clear ideal long enough to finish.', ref: 6 }, { text: 'Do not try to rule another person’s will.', ref: 15 }, { text: 'The intention governs the attention.', ref: 25 }],
    practice: { paras: [28], minutes: [10, 15, 20, 5], tip: 'Go looking for tightness first: jaw, shoulders, hands. Let each one go before you begin. If “omnipotence” is too large a word for a Tuesday, think instead of everyone who has ever sat still like this. The only difference, he says, is one of degree.' },
    reflect: 'If you could carve only one thing this year, what would it be? What did you last cut away for something else?' },
  passage: { lines: ['The beam comes down on something that is not stone.', 'Sand. It has blown in from somewhere.', 'Bend down to it. Outside, it is getting light.'] },
}
