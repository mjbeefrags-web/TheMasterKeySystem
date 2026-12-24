import { useEffect, useRef, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'

const LAMP = '#f6c877'
const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t))

const Repeat: Lab = ({ show }) => {
  const [n, set] = useState([0, 0]), total = n[0] + n[1], share = total ? n[1] / total : 0.5
  const weight = Math.min(1, total / 5), lean = 0.5 + (share - 0.5) * weight
  useEffect(() => { const mood = Math.min(1, Math.max(0, 0.5 + (lean - 0.5) * 1.3)); show({ pose: mood, world: { mood } }) }, [lean, show])
  const says = total === 0 ? 'Nothing has been repeated yet. The country is undecided.'
    : total < 4 ? 'One or two thoughts barely mark the ground. Keep going.'
      : Math.abs(share - 0.5) < 0.12 ? 'The two are evenly matched, so the ground belongs to neither.'
        : share < 0.5 ? `The hopeful thought is predominant, ${n[0]} to ${n[1]}. Trees stand and the ground opens out. Now try to turn it with a single harsh thought.`
          : `The harsh thought is predominant, ${n[1]} to ${n[0]}. The ground breaks up. One kind thought will not mend it; count how many it takes.`
  return <>
    <p className="ask">Repeat a thought and watch which one takes hold.</p>
    <div className="row">
      <button className="btn" onClick={() => set([n[0] + 1, n[1]])}>“I can find a way” <b>{n[0]}</b></button>
      <button className="btn quiet" onClick={() => set([n[0], n[1] + 1])}>“It always goes wrong” <b>{n[1]}</b></button>
      {total > 0 && <button className="link" onClick={() => set([0, 0])}>Clear the ground</button>}
    </div>
    <Result>{says}</Result>
  </>
}

const Mirror: Lab = ({ show }) => {
  const [v, set] = useState(0), [late, setLate] = useState(0)
  useEffect(() => { const t = setTimeout(() => setLate(v), 750); return () => clearTimeout(t) }, [v])
  useEffect(() => show({ pose: [1 - v / 100, 1 - late / 100, 0, 0], world: { discord: 1 - late / 100 }, labels: [{ id: 'in', text: 'The world within', at: [1.35, 0.85, 0] }, { id: 'out', text: 'The world without', at: [1.35, -0.75, 0] }] }), [v, late, show])
  const word = v < 20 ? 'discord' : v < 75 ? 'partly settled' : 'harmony'
  return <>
    <Slide label="Settle the world within" value={v} onChange={set} ends={['Discord', 'Harmony']} text={word} />
    <Result>{v < 20 ? 'Within is in pieces, and the reflection below it is in pieces too.' : v < 75 ? 'Shapes are returning above. Watch the lower world: it follows, a moment later.' : 'A house, trees and firm ground within. The world without has taken the same form. It never moved first.'}</Result>
  </>
}

const Two: Lab = ({ show }) => {
  const [v, set] = useState<'out' | 'in' | 'both'>('out')
  useEffect(() => {
    const o = v !== 'in', i = v !== 'out'
    show({ gain: [0.7, o ? 0.9 : 0.12, i ? 0.9 : 0.12, o ? 0.8 : 0, i ? 0.8 : 0], labels: [...(o ? [{ id: 'b', text: 'Brain', at: [0.3, 2.05, 0] as [number, number, number] }] : []), ...(i ? [{ id: 's', text: 'Solar plexus', at: [0.45, 0.66, 0.1] as [number, number, number] }] : [])] })
  }, [v, show])
  return <>
    <Choice label="Which connection is open?" value={v} onChange={set} options={[['out', 'To the world without'], ['in', 'To the world within'], ['both', 'Both together']]} />
    <Result>{{
      out: 'The conscious, or “objective”, mind. Impressions from the senses run in to the brain: light, heat, odour, sound and taste.',
      in: 'The subconscious mind. Haanel places its organ at the solar plexus, and it presides over joy, fear, love, breathing and imagination.',
      both: 'Haanel calls the coordination of these two centres “the great secret of life”. Parts Two and Three are about how it is done.',
    }[v]}</Result>
  </>
}

const OneMind: Lab = ({ show }) => {
  const [v, set] = useState(0), t = v / 100
  useEffect(() => show({
    world: { back: t },
    gain: [0.9, 0.9, lerp(0, 0.8, (t - 0.45) * 2.2), lerp(0, 0.9, (t - 0.6) * 2.5)],
  }), [t, show])
  return <>
    <Slide label="Step back" value={v} onChange={set} ends={['One mind', 'All mind']} text={v < 35 ? 'one person' : v < 65 ? 'many people' : 'one shared field'} />
    <Result>{v < 35 ? 'One person, one light. From here a mind looks like a private possession.' : v < 65 ? 'Many people, each with a light of the same kind.' : 'Threads run from every light to a single field. In Haanel’s picture each person is a point where that one mind comes to focus.'}</Result>
  </>
}

const Cause: Lab = ({ show }) => {
  const [inner, setInner] = useState(false), [tries, setTries] = useState(0), [held, setHeld] = useState(false), timer = useRef(0)
  useEffect(() => show({ pose: [inner ? 0 : 1, inner || held ? 0 : 1, 0, 0], world: { discord: inner || held ? 0 : 1 }, labels: [{ id: 'c', text: 'Cause', at: [1.35, 0.85, 0] }, { id: 'e', text: 'Effect', at: [1.35, -0.75, 0] }] }), [inner, held, show])
  useEffect(() => () => clearTimeout(timer.current), [])
  const push = () => { clearTimeout(timer.current); setHeld(true); setTries(tries + 1); timer.current = window.setTimeout(() => setHeld(false), 2000) }
  return <>
    <p className="ask">Both worlds are in disorder. Put the lower one right.</p>
    <div className="row">
      <button className="btn quiet" disabled={inner} onClick={push}>Repair the world without</button>
      <button className="btn" disabled={inner} onClick={() => { clearTimeout(timer.current); setHeld(false); setInner(true) }}>Settle the world within</button>
      {inner && <button className="link" onClick={() => { setInner(false); setTries(0) }}>Start again</button>}
    </div>
    <Result>{inner ? (tries ? `It holds. Repairing the effect ${tries === 1 ? 'once' : `${tries} times`} changed nothing for long; changing the cause changed both.` : 'It holds. You went straight to the cause. Start again and try the other button, to feel the difference.')
      : held ? 'The lower world pulls together while you hold it…' : tries === 0 ? 'Two ways to begin.' : tries === 1 ? '…and slips back. What it reflects has not changed.' : 'It slips back again. Haanel: this is only “changing one form of distress for another”.'}</Result>
  </>
}

export const part01: ChapterData = {
  part: 1, title: 'The World Within', place: 'night', bright: u => u > 9.8,
  theme: { '--ground': '#1b1428', '--deep': '#120c1d', '--ink': '#efe9f7', '--soft': '#bdb1d6', '--light': LAMP, '--light-ink': '#2a1d08', '--plate': '#2b2140' },
  opening: 'You are standing in the dark. What makes the light?',
  letterAfter: <>
      <p>The course came by post, one part a week for 24 weeks. Before each part we print the few lines in which Haanel himself said what it was for, from a booklet he sent to enquirers.</p>
      <p>He promises a great deal: the cause of <em>every</em> condition, power <em>absolutely</em> under our control. Hold on to those two words. This part explains what he means by them, and also where they go too far.</p>
      <p className="key">Words set in this site’s old-style type are Haanel’s. Words in plain type like this are ours. We never mix the two.</p>
    </>,
  sections: [
    {
      id: 'be-then-do', title: 'Be, then do', range: [1, 5], quote: [2, 3, 4], swarm: 'grove', Lab: Repeat,
      body: <><p>Haanel begins with a chain. What you think shapes what you are. What you are sets the limit on what you can do. And what you do decides much of what comes to you.</p><p>The word that matters is <em>predominant</em>. He does not mean a thought you have once. He means the one you keep coming back to.</p></>,
      known: <><p>Expectations do affect behaviour. People who believe they can cope tend to try for longer, and trying for longer changes results.</p><p>That is a smaller claim than Haanel’s. He says <em>all</em> experience is the result of attitude. Illness, accident, other people’s choices and the circumstances you were born into also shape a life, and nobody thinks those into being.</p></>,
      deeper: <><p>The first paragraph says that “much gathers more” and that loss leads to greater loss. Read with the chain, this describes a loop: attitude affects action, action affects results, and results feed attitude. A loop can climb or sink, which is why he cares more about its direction than about any single thought.</p><p>In paragraph 5 he adds a condition. You cannot use a power you are not conscious of. Becoming conscious of it is the work of the whole course.</p></>,
    },
    {
      id: 'two-worlds', title: 'Two worlds, one reflection', range: [6, 17], quote: [6, 8, 10], swarm: 'mirror', Lab: Mirror,
      body: <><p>This is the image the book is built on. Inside is a world of thought, feeling and power. Outside is a world of circumstances. The second reflects the first.</p><p>Notice how he defines harmony. It is not a pleasant mood. It is being able to control your thoughts and to “determine for ourselves how any experience is to affect us”. Events still happen. What they do to you is partly yours to decide.</p></>,
      known: <p>How we interpret an event does change how we feel and act afterwards; several well-tested forms of therapy work on exactly that. A mirror goes further than the evidence. Outer conditions also shape the inner world, so influence runs in both directions.</p>,
      deeper: <p>Paragraph 16 calls life “an unfoldment, not accretion”: growth opens out from inside, like a bud, rather than being added from outside, like bricks. That is why he can say that what comes to us is what we already possess within. Wisdom and power are there in potential, and recognising them is what brings them out.</p>,
    },
    {
      id: 'two-connections', title: 'Two connections', range: [18, 23], quote: [18, 21, 23], swarm: 'minds', Lab: Two,
      body: <p>If there are two worlds, we need a way to reach each. Haanel says we have two minds for the purpose. The conscious mind works through the brain and faces outward. The subconscious works through the solar plexus and faces inward, toward the Universal Mind.</p>,
      known: <p>The brain and nerves do carry sensation as he says. The solar plexus is a real network of nerves, but it serves the organs of the abdomen. It does not produce emotion or imagination, and it is not a second mind. Part Three looks at this properly.</p>,
      deeper: <p>In paragraphs 19 and 20 the conscious mind is a doorway that admits whatever is brought to it, constructive or destructive. Part Two gives that doorway a guard and calls it “the watchman at the gate”.</p>,
    },
    {
      id: 'one-mind', title: 'One mind', range: [24, 34], quote: [26, 27, 28], swarm: 'many', Lab: OneMind,
      body: <><p>Here Haanel takes his largest step. He argues that there is only one consciousness in the universe, and that each of us is a place where it comes to a focus.</p><p>By itself this Universal Mind only <em>is</em>. It acts through individuals, and it does so when they think. So for him your thinking is not a private event. It is how the universal gets anything done.</p></>,
      known: <p>This is a philosophical and religious belief, not a scientific finding. It has close relatives in idealist philosophy and in several religious traditions. The language of “static” and “dynamic” energy in paragraph 29 is borrowed from physics as a comparison; thought is not known to be an energy of that kind.</p>,
      deeper: <p>He says there is “no dodging this conclusion”. Test that. The argument starts in paragraph 24 with the words “All agree that there is but one Principle or Consciousness pervading the entire Universe”. If you accept that, the rest follows. But not everyone agrees, and the paragraph gives no reason why they should. A sound chain can hang from an unproved first link.</p>,
    },
    {
      id: 'change-the-cause', title: 'Change the cause', range: [35, 40], quote: [36, 37], swarm: 'mirror', Lab: Cause,
      body: <p>Now the two worlds become a method. If the outer is an effect, working on it directly cannot last. You have to find what it is an effect of. Haanel thinks this is the mistake almost everyone makes.</p>,
      known: <p>Looking for causes instead of patching symptoms is good advice. Finding every cause inside yourself is not. If a workplace is unsafe, a relationship is harmful or an illness needs treatment, then the outer condition <em>is</em> the thing to change, and settling your mind is a way of getting strong enough to do it.</p>,
      deeper: <p>Paragraph 38 offers a second picture: a fountain within, and an outlet without. Our share depends on recognising the source. “Recognition” returns as the whole subject of Part Twenty. The exercise in paragraph 41 names three steps: idealize, visualize, make real. They are the plan of Parts Seven and Sixteen.</p>,
    },
  ],
  lamps: 'There are ten lamps on the path ahead. One lights for each question you try.',
  notes: {
    1: 'In the picture, the lower country never moves first. That is what “reflection” means here: a direction, not just a likeness.',
    2: 'He means that you must be aware of a power before you can use it (paragraphs 1 and 5). Read as a statement about money or goods, it leaves out inheritance, luck and wages.',
    3: 'The outward lines in the figure. “Objective mind” and “conscious mind” are two names for one thing.',
    4: 'The second light in the figure. If you wrote only “the subconscious”, you had the main idea; the solar plexus is the organ he assigns to it.',
    5: 'The shared field above the many heads. He is making a claim about life itself, not only about human thinking.',
    6: 'By thinking. This is the thread between a single light and the field.',
    7: 'Compare the last scene: thought above, condition below. This one sentence supports the rest of the book.',
    8: '“Right thinking” is defined later, chiefly in Part Nine. So far it means thinking that is constructive and under your control.',
    9: 'This is his claim. An answer that also mentioned circumstances outside your control would be more accurate than his.',
    10: 'The light in the head. The course ends on the same idea, in Part Twenty-Four.',
  },
  checks: [
    { ask: 'Someone reads an encouraging book on Sunday and feels hopeful, but spends the week expecting to fail. What would Haanel say decides their conditions?', options: [
      { text: 'The hopeful feeling, because it was stronger', why: 'He weighs thoughts by how habitual they are, not how intense they feel once. Think of the ground: one press hardly marked it.' },
      { text: 'The week of expecting to fail', right: true, why: 'That is the “habitual or predominant mental attitude” of paragraph 2. He makes this exact point again in Part Eight.' },
      { text: 'Neither. Only outward events decide', why: 'That is the view he is arguing against. It may be partly true, but it is not his.' }] },
    { ask: 'What does Haanel mean by harmony in the world within?', options: [
      { text: 'Feeling calm and pleasant', why: 'Calm may follow from it, but he defines it as an ability, not a mood.' },
      { text: 'Never meeting difficult experiences', why: 'He assumes experiences will come. Harmony concerns what they do to you.' },
      { text: 'Being able to control your thoughts and choose how experience affects you', right: true, why: 'That is paragraph 10, nearly word for word.' }] },
    { ask: 'Which statement is something we have good evidence for, rather than something Haanel believed?', options: [
      { text: 'All minds are one mind', why: 'That is metaphysics. It can be argued for, but it has not been demonstrated.' },
      { text: 'What a person expects can change how long they keep trying', right: true, why: 'This is well supported, and it is a good deal more modest than the claims in this part.' },
      { text: 'Every condition in life is the effect of a thought', why: 'This is his central claim (paragraph 31). Many conditions have causes that have nothing to do with the thinking of the person who lives with them.' }] },
  ],
  close: {
    idea: 'For Haanel there is a world within, made of thought, and it is the cause of the world without. To change what you meet, begin with how you habitually think.',
    principles: [{ text: 'What counts is the predominant attitude, not the occasional thought.', ref: 2 }, { text: 'We must be before we can do.', ref: 4 }, { text: 'Harmony is the ability to decide how experience will affect us.', ref: 10 }, { text: 'Work on causes, not effects.', ref: 36 }, { text: 'Growth comes from within.', ref: 39 }],
    practice: { paras: [41, 42], minutes: [15, 20, 30, 5], tip: 'Your thoughts may wander this week. Only the body has to be still. If sitting still causes pain, move; if fifteen minutes is too long, start with five.' },
    reflect: 'What thought did you come back to most often this week, and what did it lead you to do?',
  },
  passage: {
    lines: ['A door opens in the dark.', 'Behind it is the room where thinking happens.', 'You have only ever seen a small part of it.'],
    next: <a className="btn" href="#/2">Go on to Part Two</a>,
  },
}
