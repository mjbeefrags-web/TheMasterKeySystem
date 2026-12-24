import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide, Toggles } from '../ui/controls'
import { openPanel } from '../ui/panels-state'
import { save, useSaved } from '../store'
import { sound } from '../world/Sound'

const Vib: Lab = ({ show, active }) => {
  const [v, set] = useState(4)
  useEffect(() => show({ world: { vib: v / 100 } }), [v, show])
  useEffect(() => { if (active && v >= 12 && v < 40) sound.bell(40 * 200 ** ((v - 12) / 28), 0.07) }, [v, active])
  const at = v < 12 ? 0 : v < 40 ? 1 : v < 52 ? 2 : v < 69 ? 3 : v < 90 ? 4 : 5
  const name = ['too slow to hear', 'sound', 'too fast to hear', 'warmth', 'colour', 'beyond violet'][at]
  return <>
    <Slide label="Something trembles. Make it go faster" value={v} onChange={set} ends={['A few times a second', 'A thousand trillion']} text={name} />
    <Result>{['You could count it. The room is silent.', 'Now there is a tone. (With the sound on, you hear it.)', 'Silence again. A dog would look up. A bat is only now getting interested.', 'You see nothing, and feel it on your face.', 'And here, in this thin slice, is everything you have ever seen.', 'Dark again. A bee still sees something here.'][at]}</Result>
  </>
}
const Dark: Lab = ({ show }) => {
  const [v, set] = useState('')
  useEffect(() => show({ world: { lamp: v === 'light' ? 1 : 0, loom: v === 'stare' ? 1 : 0 } }), [v, show])
  return <>
    <Choice label="Somebody is standing there" value={v} options={[['stare', 'Stare at it'], ['wish', 'Tell yourself there is nothing'], ['light', 'Put the light on']]} onChange={set} />
    <Result>{v === 'stare' ? 'It has grown. It is looking at you, too.' : v === 'wish' ? 'You have said it very firmly. It is still there.' : v === 'light' ? 'A coat and a hat. The fear is gone, and nobody had to fight it. The chair, though, really has a broken leg. That needs glue.' : 'You did not see them come in.'}</Result>
  </>
}
const IDEAS = ['Attention can be trained', 'Say what you want, exactly', 'Look for the cause', 'Give first', 'Sit still every day', 'Do my own thinking']
const DOUBTS = ['Thought creates things', 'Illness is wrong thinking', 'The future is decided within', 'One mind in all of us']
const Cut: Lab = ({ show }) => {
  const s = useSaved(), k = 'Part 24 key', had = s.notes[k] ?? '', [on, set] = useState<string[]>(() => IDEAS.filter(i => had.includes(i))), [q, ask] = useState(() => DOUBTS.find(d => had.includes(d)) ?? '')
  useEffect(() => show({ world: { teeth: on.length, ask: q ? 1 : 0 } }), [on, q, show])
  const keep = (a: string[], b: string) => { set(a); ask(b); save({ notes: { ...s.notes, [k]: `I practise: ${a.join('; ')}.${b ? ` I go on questioning: ${b}.` : ''}` } }) }
  return <>
    {on.length < 3 ? <Toggles label="A key without teeth opens nothing. Choose three ideas that you will really use" options={IDEAS} on={on} onChange={v => keep(v.slice(0, 3), q)} />
      : <Choice label="And one that you will go on questioning" value={q} options={DOUBTS.map(d => [d, d])} onChange={v => keep(on, v)} />}
    <Result>{on.length < 3 ? ['It is still blank.', 'One tooth.', 'Two. It is beginning to look like a key.'][on.length] : q ? 'That is yours, and nobody else’s. It is in your notebook.' : 'Three teeth. Now the part you hold it by.'}{on.length === 3 && <> <button className="link" onClick={() => keep([], '')}>Cut another</button></>}</Result>
  </>
}
const Turn: Lab = ({ show }) => {
  const [on, set] = useState(false)
  useEffect(() => { show({ world: { turn: on ? 1 : 0 } }); if (on) sound.chime() }, [on, show])
  return <>
    <p className="legend">It fits</p>
    <div className="row"><button className="btn" onClick={() => set(!on)}>{on ? 'Close the door again' : 'Turn the key'}</button></div>
    <Result>{on ? 'It was day out there the whole time.' : 'Twenty-three parts, and here is the door.'}</Result>
  </>
}
function End() {
  const s = useSaved(), notes = Object.values(s.notes).filter(v => v.trim()).length, ans = Object.values(s.answers).filter(v => v.trim()).length, min = s.practice.reduce((t, p) => t + p.minutes, 0)
  return <div className="finis">
    <h2>The Master Key System</h2><p className="line">24 lessons. One continuous journey.</p>
    {(s.done.length > 0 || notes + ans + min > 0) && <p>You studied {s.done.length} of 24 parts, wrote {notes} {notes === 1 ? 'note' : 'notes'}, tried {ans} {ans === 1 ? 'question' : 'questions'} and sat still for {min} minutes.</p>}
    {s.notes['Part 24 key'] && <p>{s.notes['Part 24 key']}</p>}
    <div className="row"><a className="btn" href="#/1">Go back into the dark, with a light</a><button className="btn quiet" onClick={() => openPanel({ kind: 'notebook' })}>Open my notebook</button><button className="btn quiet" onClick={() => openPanel({ kind: 'contents' })}>See all 24 parts</button></div>
  </div>
}

export const part24: ChapterData = {
  part: 24, title: 'The Master Key', place: 'key', bright: u => u > 5.6,
  theme: { '--ground': '#1a1428', '--deep': '#0d0a16', '--ink': '#f3eefb', '--soft': '#bdb3d2', '--light': '#ffcf6b', '--light-ink': '#2a1d08', '--plate': '#282038' },
  opening: 'You are standing in the dark. You know this room.',
  letterAfter: <><p>He asks four things of you before you may come in: to understand, to weigh the evidence, to follow your own judgment, and to give something up. Those are good conditions. You have been meeting them for twenty-three parts.</p><p className="key">Your eyes are getting used to the dark. Along the wall there are some things that you may recognize. And on the left, isn’t that a line of light?</p></>,
  sections: [
    { id: 'sun', title: 'The sun does not move', range: [1, 3], quote: [1, 2], swarm: 'string', Lab: Vib,
      body: <p>You see it rise every morning, and it does not. The bell does not ring, either. It trembles, and the ringing is made by you.</p>,
      known: <><p>This is the best science in the book. Sound and colour, as you experience them, are made in a nervous system. The world has the tremors, and you add the red.</p><p>Some numbers have changed. People hear from about 20 to 20,000 vibrations a second, and not to 38,000. And light needs no “ether”. That idea was given up in his lifetime.</p></>,
      deeper: <p>From this he concludes that the senses cannot be trusted, and that we should “reverse the evidence of the senses”. But how do we know that the earth goes round the sun? By <em>more</em> looking: by better instruments, and by people who checked one another. The senses were not reversed. They were helped.</p> },
    { id: 'dark', title: 'The dark room, again', range: [4, 15], quote: [15], swarm: 'string', Lab: Dark, first: true,
      body: <p>You have met this one before, in Part One, before you had a light. What do you do with a shape in the dark?</p>,
      known: <><p className="key">Paragraphs 5, 8 and 13 say that disease and poverty are only wrong thinking, and vanish when we stop believing in them. They do not. Sick people need care, and poor people need money and justice.</p><p>For fears he is close to something true. Looking closely at a fear, in good light and in small steps, is one of the best treatments we know.</p></>,
      deeper: <p>In paragraph 13 he says that to help someone you need only change your own thoughts, and not even think of the person. Please do think of them. Then take them some soup.</p> },
    { id: 'conduct', title: 'Truth as conduct', range: [16, 25], quote: [19], swarm: 'string', Lab: Cut,
      body: <p>“Truth will not manifest in creeds, but in conduct.” It is a good rule for leaving a book by. What will you do differently on Monday?</p>,
      known: <><p>He says that truth is “not the result of logical training or of experimentation, or even of observation”. There we part from him. An inner certainty can feel exactly the same whether it is right or wrong.</p><p>His other test is better, and it is in the same paragraph: look at the life that comes out of it.</p></>,
      deeper: <p>Paragraph 21 says that even an injustice you suffer has its cause in you. You have heard this in many parts, and we have contradicted it in many. We do so here for the last time: some things are simply done to people.</p> },
    { id: 'key', title: 'The key', range: [26, 30], quote: [30], swarm: 'string', Lab: Turn,
      body: <p>For him the key is a single thought: the mind in you and the mind in everything are one. He has been saying it since the first part. Whether that is so, nobody can prove to you.</p>,
      known: <><p>That there is one mind in all things is a very old belief, held by serious people in many traditions. It is not a finding of science. You can live well with it, and you can live well without it.</p><p>What does stand is smaller, and yours: attention can be trained, thoughts can be noticed, habits can be changed, and doing follows from all three.</p></>,
      deeper: <p>Look at whom he lets through the door. “Broad enough to weigh the evidence, firm enough to follow their own judgment”. If you have doubted him on the way here, you did as he asked.</p> },
  ],
  lamps: 'The last ten lamps stand along the path. It is broad daylight. Light them anyway.',
  notes: { 231: 'He says: on knowing the truth about yourself and your world. Hard to argue with. The argument is about how one finds out.', 232: 'This is a belief, and to many a dear one. It means that nothing you have done has spoiled you at the root.', 233: 'To convince yourself. But please check first whether it is an error.', 234: 'It rests on the one mind. Whatever you believe about that, people can also be helped with your hands.', 235: 'All minds together, taken as one.', 236: 'It is the same answer as in Part One, and you are back in the same room.', 237: 'Spiritual and creative: his two words for it since the beginning.', 238: 'By thinking. It is the hinge of the entire course.', 239: 'His finest definition. Read it once more: clear, decisive, calm, deliberate, sustained, with an end in view.', 240: 'He ends in the language of the Bible. “Demonstrated by anyone” is a large promise. You are now well able to judge it.' },
  checks: [
    { ask: 'The sun seems to move, and does not. What follows from that?', options: [{ text: 'That nothing we see can be trusted', why: 'You trusted your eyes to read this sentence. It went rather well.' }, { text: 'That first impressions need checking', right: true, why: 'Yes. With better looking, and with other people.' }, { text: 'That whatever I feel inside is the truth', why: 'People felt very sure about the sun as well.' }] },
    { ask: 'Light destroys darkness “in exactly the same way” as truth destroys error, he says. What does light not do?', options: [{ text: 'It does not mend the chair', right: true, why: 'Yes. It shows you that the chair is broken, and where. It is a very good beginning.' }, { text: 'It does not show the coat', why: 'It did that at once.' }, { text: 'It does not help at all', why: 'You would not have found the glue without it.' }] },
    { ask: 'You close the book. What would show that you have understood it?', options: [{ text: 'I can explain all 24 parts', why: 'A fine party trick. He asked for something else.' }, { text: 'I believe every word', why: 'He asked for people “firm enough to follow their own judgment”.' }, { text: 'Something in how I live has changed', right: true, why: 'Yes. In conduct, and not in creeds. It may be quite small.' }] },
  ],
  close: {
    idea: 'We do not see the world as it is, and we can learn to see it better. Put the light on. Let the fears go that were only coats, and mend what is really broken. Take three ideas with you, use them, and keep one good question.',
    principles: [{ text: 'Colour and sound are made in the mind.', ref: 3 }, { text: 'Truth shows itself in conduct, not in creeds.', ref: 19 }, { text: 'Weigh the evidence, and follow your own judgment.', ref: 30 }, { text: 'This is a wonderful world, and you are in it.', ref: 31 }],
    practice: { paras: [31], minutes: [10, 15, 20, 5], tip: 'This is the last exercise, and the easiest. If you can, do it outside. Sit, and look at one thing until you see something in it that you had not seen before. Then get up, and do the next thing well.' },
    reflect: 'What can you see now that you could not see twenty-four parts ago?' },
  passage: { lines: ['Turn round for a moment.', 'From here it looks quite small.', 'It was the same house all along. You have opened the shutters.'], next: <End /> },
}
