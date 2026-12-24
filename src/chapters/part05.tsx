import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result } from '../ui/controls'

const CRATES: [string, string, string][] = [
  ['family', 'From your family', 'Faces first, then sentences. What is money for? Who is allowed to be angry? You knew the answers before you could ask the questions.'],
  ['work', 'From work and school', 'A clock. How fast is fast enough? What counts as a good day? Somebody set those marks, and it may not have been you.'],
  ['said', 'Said by other people', 'Ripples from one remark. Haanel says that nearly all of it was “accepted with little or no examination or consideration.”'],
  ['own', 'Really my own', 'It is lighter than the others. Something in here you worked out for yourself, and could defend.'],
]
const Crates: Lab = ({ show }) => {
  const [at, set] = useState(''), [open, setOpen] = useState<Record<string, boolean>>({}), [kept, setKept] = useState<Record<string, string>>({}), i = CRATES.findIndex(c => c[0] === at), n = Object.keys(kept).length
  useEffect(() => show({ world: Object.fromEntries(CRATES.map((c, k) => ['c' + k, open[c[0]] ? 1 : 0])) }), [open, show])
  return <>
    <Choice label="Open a crate" value={at} options={CRATES.map(c => [c[0], c[1]])} onChange={v => { set(v); setOpen({ ...open, [v]: true }) }} />
    <Result>{i < 0 ? 'Four crates in the hall of a house that is still a drawing. Nobody has looked inside for years.' : CRATES[i][2]}{n === 4 && ' All four are open now. That is more than most people do.'}</Result>
    {i >= 0 && <div className="row"><button className="btn quiet" aria-pressed={kept[at] === 'keep'} onClick={() => setKept({ ...kept, [at]: 'keep' })}>I looked at this and kept it</button><button className="btn quiet" aria-pressed={kept[at] === 'never'} onClick={() => setKept({ ...kept, [at]: 'never' })}>I never looked until now</button></div>}
  </>
}
const STOCK: [string, boolean, string][] = [
  ['I can learn this if I take it slowly.', true, 'Straight and dry. It fits.'], ['Things always go wrong for me.', false, 'It bends in the middle as soon as it carries weight.'], ['I said I would, so I will.', true, 'Heavy, in a good way.'],
  ['They are all talking about me.', false, 'Soft at the core. Press it with a thumb and see.'], ['I was wrong, and I can put it right.', true, 'This one has a repair in it, and it is stronger there.'], ['It is too late to begin.', false, 'Mildew. It looks solid from outside.'],
  ['Someone will help me if I ask.', true, 'It joins well with the others.'], ['One more try, a different way.', true, 'Good timber.'], ['I should be better than this by now.', false, 'It has the colour of good wood and the strength of wet paper.'], ['Today is enough to work with.', true, 'Exactly the right length.'],
]
const Wall: Lab = ({ show }) => {
  const [i, set] = useState(0), [wall, setWall] = useState<boolean[]>([]), [msg, say] = useState(''), full = wall.length >= 6, bad = wall.filter(w => !w).length
  useEffect(() => show({ world: Object.fromEntries([0, 1, 2, 3, 4, 5].map(k => ['b' + k, wall[k] === undefined ? 0 : wall[k] ? 1 : 2])) }), [wall, show])
  const next = () => set((i + 1) % STOCK.length)
  return <>
    <p className="card haanel-no">{full ? 'Six boards. The wall is up.' : `“${STOCK[i][0]}”`}</p>
    <div className="row">{full ? <button className="btn" onClick={() => { setWall([]); say(''); next() }}>Take it down and choose again</button> : <><button className="btn" onClick={() => { setWall([...wall, STOCK[i][1]]); say(STOCK[i][2]); next() }}>Nail it up</button><button className="btn quiet" onClick={() => { say(STOCK[i][1] ? 'You could have used that one. It will come round again.' : 'On the scrap pile. Nothing is lost by it.'); next() }}>Scrap pile</button></>}</div>
    <Result>{full ? bad === 0 ? 'Every board is sound. “There is nothing to cover, there are no patches to hide.”' : `${bad} of the six ${bad === 1 ? 'is' : 'are'} rotten, and you can see where. The good boards beside ${bad === 1 ? 'it' : 'them'} have to carry the difference.` : msg || 'These are thoughts, sold as timber. Which would you build a wall with? You need six.'}</Result>
  </>
}
const STEPS = [['Desire it', 'You stand outside the gate, and you want to go in. That is all that has happened, and nothing can happen without it.'], ['Claim it', 'The gate was never locked. You had taken it for somebody else’s.'], ['Take possession', 'Colour runs out from the house, over the fields, to the river. It was a drawing until you walked in.']]
const Estate: Lab = ({ show }) => {
  const [n, set] = useState(0)
  useEffect(() => show({ world: { own: n } }), [n, show])
  return <>
    <div className="row steps">{STEPS.map(([t], k) => <button key={t} className={n > k ? 'btn quiet' : 'btn'} disabled={k > n} aria-pressed={n > k} onClick={() => set(n > k ? k : k + 1)}>{t}</button>)}</div>
    <Result>{n ? STEPS[n - 1][1] : 'A house, a gate, fields as far as the paper goes. All of it only drawn. Haanel names three processes, in this order.'}</Result>
  </>
}
const USES = ['Sit and read', 'Light the lamp', 'Ask a friend in']
const Room: Lab = ({ show, active }) => {
  const [v, set] = useState(0.55), [used, setUsed] = useState(0)
  useEffect(() => { if (!active) return; const t = setInterval(() => set(x => Math.max(0, x - 0.018)), 500); return () => clearInterval(t) }, [active])
  useEffect(() => show({ world: { use: v } }), [v, show])
  return <>
    <div className="row">{USES.map(t => <button key={t} className="btn quiet" onClick={() => { set(Math.min(1, v + 0.24)); setUsed(used + 1) }}>{t}</button>)}</div>
    <Result>{v > 0.75 ? 'Warm, solid, lived in. Nothing was bought. The room was used.' : v > 0.4 ? 'Do nothing for a while, and watch the table.' : v > 0.12 ? 'It is going back to a drawing. Nobody took it from you.' : 'Only lines are left. It is not gone. Use the room and it comes back.'}</Result>
  </>
}

export const part05: ChapterData = {
  part: 5, title: 'The Power of Thought', place: 'house',
  theme: { '--ground': '#0d2c5e', '--deep': '#071a3b', '--ink': '#f2f7ff', '--soft': '#b3cbee', '--light': '#ffdca0', '--light-ink': '#2a1d06', '--plate': '#12387a' },
  opening: 'You already live in a house made of thoughts. Who chose the timber?',
  letterAfter: <><p>Haanel has a very modern worry: that most of what goes on in us was never chosen. So he sends you round your own house with a lamp, to look at the furniture.</p><p className="key">The price of the inheritance is an odd one. You have to give something up, but only your limitations. It sounds easy, until you notice how fond of them you are.</p></>,
  sections: [
    { id: 'furniture', title: 'Inherited furniture', range: [1, 8], quote: [6, 7], swarm: 'crates', Lab: Crates,
      body: <p>Before you decide what to think, look at what you already think, and at where it came from. Haanel names family, business and society. Hardly any of it was invited.</p>,
      known: <><p>“Ninety per cent” is a figure of speech. Nobody has measured what share of mental life is unconscious, though most researchers agree that it is large.</p><p>His account of heredity is older than modern genetics. Children do not inherit opinions or experiences through the blood. They do pick them up at the kitchen table.</p></>,
      deeper: <p>“We are today the result of our past thinking,” he says in paragraph 8. Two paragraphs earlier he had said that most of that thinking came from other people. Put them together: you did not choose the first plan of the house, and you are the only one who can change it.</p> },
    { id: 'home', title: 'The Mental Home', range: [9, 13], quote: [9, 11], swarm: 'crates', Lab: Wall, first: true,
      body: <p>He finds it strange that we inspect every plank for a house of wood, and use whatever is lying about for the one we actually live in.</p>,
      known: <p>Do not take “on the scrap pile” to mean that you should fight unwanted thoughts. Trying to force a thought out tends to bring it back more often. What works better is to notice it, decline to build with it, and pick up the next board.</p>,
      deeper: <p>He calls these “psychological facts; there is no theory or guess work”. That is salesmanship. The image is still good. A builder does not hate rotten wood. A builder just does not use it.</p> },
    { id: 'estate', title: 'The estate', range: [14, 24], quote: [14, 16], swarm: 'crates', Lab: Estate,
      body: <p>A story, almost a fairy tale. There is a fine estate, and an heir who has not turned up. Haanel says that the heir is you, and that three things are needed.</p>,
      known: <p>The “divine heredity” in paragraphs 19 and 20 is a statement of faith. He says science can never explain the origin of life. It has not yet, though it has come a good deal further than in his day.</p>,
      deeper: <p>An heir does not earn an estate. This is a different picture from the wall, where you worked for every board. Haanel wants both: the power is given, and using it is labour.</p> },
    { id: 'use', title: 'Use it or lose it', range: [25, 28], quote: [25], swarm: 'crates', Lab: Room,
      body: <p>There is one condition on the inheritance. You hold it only for as long as you use it.</p>,
      known: <p>For muscles, languages and skills this is simply true: unused, they fade, and used again they return faster than they first came. For money it is a slogan. Spending is not the same as investing, and people with nothing cannot use what they do not have.</p>,
      deeper: <p>“The more we give, the more we get” came up in Part Four as service. Here it is closer to exercise. The athlete does not give strength to someone else. The giving is the training.</p> },
  ],
  lamps: 'Ten lamps hang in the frame of the house. Each question you try lights one.',
  notes: { 41: 'His figure, and a guess. Read it as “most of it, and more than you think”.', 42: 'No, he says. You opened four crates today, so you are ahead.', 43: 'The important word is “may”. It is an offer.', 44: 'He says heredity. We would now say upbringing, for nearly all of it.', 45: 'Not what we would like, and not what we wish for.', 46: 'So “our own” changes when our thinking does.', 47: 'Boards. Six of them, if you built the wall.', 48: 'A grand phrase: the power that is everywhere is also here.', 49: 'The same answer as in Part One, and he will repeat it to the end.', 50: 'The room that faded and came back.' },
  checks: [
    { ask: 'You find that you believe “people like us don’t go to university”. What would Haanel have you do first?', options: [{ text: 'Notice which crate it came out of', right: true, why: 'Yes. Most of what fills the house was “accepted with little or no examination”. Examining comes before deciding.' }, { text: 'Repeat the opposite until it feels true', why: 'He does use affirmations later on. But first you look at the board.' }, { text: 'Accept it, because heredity is a law', why: 'Paragraph 5: we can “refuse to allow the undesirable ones to manifest.”' }] },
    { ask: 'By his own account, how does a thought change your surroundings?', options: [{ text: 'It rearranges matter directly', why: 'He never claims this. Matter stays where it is. For him it is a question of what you draw towards you.' }, { text: 'It attracts things that match it, as a matter of law', right: true, why: 'That is his answer, in paragraph 8: we get “our own”, whether we chose it or not. The evidence favours a plainer route. Thoughts change what you do, and what you do changes how people treat you.' }, { text: 'It does not', why: 'Then there would be no course. He thinks the effect is real, and lawful.' }] },
    { ask: 'A friend learned to play the piano as a child and has not touched it for years. Which idea of this part applies?', options: [{ text: 'It was never really theirs', why: 'It was. The estate belongs to the heir even when the heir is away.' }, { text: 'It is lost for good', why: 'The room fades, but it does not go. Skills learned once come back faster.' }, { text: 'Use is the condition on which they hold it', right: true, why: 'Yes. One scale this evening and the table begins to look solid again.' }] },
  ],
  close: {
    idea: 'Most of what is in your mind was delivered while you were not looking. You can go through it, keep what is sound, and build with that. Then live in it, because a room nobody uses goes back to being a drawing.',
    principles: [{ text: 'Most of what we think was accepted without examination.', ref: 6 }, { text: 'Choose mental material as carefully as you would choose timber.', ref: 9 }, { text: 'Desire it, claim it, take possession.', ref: 16 }, { text: 'Power is held only by using it.', ref: 25 }],
    practice: { paras: [29], minutes: [10, 15, 20, 5], tip: 'Pick a real place, and a small one: a kitchen, a bench, a bit of a garden. Begin with one corner. When your mind walks off, and it will, come back in through the door.' },
    reflect: 'Name one thing you believe that you have never examined. Which crate did it come in?' },
  passage: { lines: ['The house is finished.', 'Look up at the round window. It has begun to turn.', 'It was never only a window. It is one wheel of something larger.'] },
}
