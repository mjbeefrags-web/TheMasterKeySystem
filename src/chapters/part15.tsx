import { useEffect, useState } from 'react'
import { save, useSaved } from '../store'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide, Toggles } from '../ui/controls'

const G = ['Water may come in', 'Water may go out']
const Flow: Lab = ({ show }) => {
  const [on, set] = useState(G), a = on.includes(G[0]), b = on.includes(G[1])
  useEffect(() => show({ world: { inn: +a, out: +b, level: a && b ? 0.6 : a ? 1 : b ? 0.05 : 0.45, foul: a && b ? 0 : a ? 0.3 : b ? 0.55 : 1 } }), [a, b, show])
  return <>
    <Toggles label="A basin with two gates" options={G} on={on} onChange={set} />
    <Result>{a && b ? 'It is never the same water, and always the same pool. The fish like it.' : a ? 'You keep everything, and take more. It comes up over the edge, and soon there is no room for anything new.' : b ? 'You give, and let nobody give to you. It is generous for about as long as it lasts.' : 'Nothing lost, nothing gained. It is all still yours, and it is turning green.'}</Result>
  </>
}
const SAY: [string, string][] = [['I always ruin everything.', 'I spoiled dinner tonight. I can say sorry before bed.'], ['Nobody ever helps me.', 'I have not asked Sam yet.'], ['This will never work.', 'It has not worked twice. The second time was closer.']]
const Build: Lab = ({ show }) => {
  const s = useSaved(), key = 'Part 15 sentence', mine = s.notes[key] ?? '', [i, set] = useState('0'), [up, setUp] = useState(false)
  useEffect(() => show({ world: { build: up ? 1 : 0 } }), [up, show])
  return <>
    <Choice label="A sentence people say to themselves" value={i} options={SAY.map((x, j) => [String(j), x[0]])} onChange={v => { set(v); setUp(false) }} />
    <div className="row"><button className="btn" onClick={() => setUp(!up)}>{up ? 'Put the old words back' : 'Build it again, exactly'}</button></div>
    <Result>{up ? <>“{SAY[+i][1]}” It is not sweeter than the first one. It is truer, and you can stand in it.</> : 'Look for the words “always”, “nobody” and “never”. They are what makes it lean.'}</Result>
    {up && <label className="field">One of your own, rebuilt<input type="text" maxLength={160} value={mine} placeholder="Only what is true, and what comes next" onChange={e => save({ notes: { ...s.notes, [key]: e.target.value } })} /></label>}
  </>
}
const Dark: Lab = ({ show }) => {
  const [n, set] = useState(0), [on, setOn] = useState(false)
  useEffect(() => show({ world: { lamp: on ? 1 : 0 } }), [on, show])
  return <>
    <div className="row"><button className="btn quiet" disabled={on} onClick={() => set(n + 1)}>Shovel out some darkness</button><button className="btn" onClick={() => setOn(!on)}>{on ? 'Put out the lamp' : 'Light the lamp'}</button></div>
    <Result>{on ? n > 2 ? `You had shovelled ${n} loads. The lamp took one match.` : 'Where did it go? It did not go anywhere. It was never a thing.' : n === 0 ? 'It has got dark. You would like that to change.' : n === 1 ? 'One load. It looks much the same.' : n < 5 ? `${n} loads. Your back hurts, and more has come in behind you.` : `${n} loads. Nobody can say that you are not trying.`}</Result>
  </>
}
const Ahead: Lab = ({ show }) => {
  const [v, set] = useState(0), [go, setGo] = useState(false)
  useEffect(() => show({ world: { far: v / 100, go: go ? 1 : 0 } }), [v, go, show])
  return <>
    <Slide label="How far ahead will you look before you leave?" value={v} onChange={x => { set(x); setGo(false) }} ends={['The next stroke', 'The far side']} text={`${v} percent of the way`} />
    <div className="row"><button className="btn" onClick={() => setGo(!go)}>{go ? 'Come back' : 'Set off'}</button></div>
    <Result>{go ? v > 70 ? 'You turn before each rock, and it looks like luck.' : 'There may be a way through. You will find out about each rock by hitting it.' : v > 70 ? 'Nine or ten rocks, and one clear way between them. You can see the difficulties and the possibilities at once.' : v > 25 ? 'Shapes. It would be good to know what they are.' : 'Mist. The boat is ready.'}</Result>
  </>
}

export const part15: ChapterData = {
  part: 15, title: 'Give and Take', place: 'pond', bright: x => x < 3.8 || (x > 4.9 && x < 11),
  theme: { '--ground': '#dfe0b4', '--deep': '#fbf8df', '--ink': '#20301a', '--soft': '#5a6236', '--light': '#6a5210', '--light-ink': '#fffbe6', '--plate': '#eeeccb' },
  opening: 'A pond in the morning, seen from where a leaf would see it. You will be here until evening.',
  letterAfter: <><p>Here is something true to go with it. Greenfly on a rose usually have no wings. When the plant dries out or grows crowded, winged ones are born among them, and they leave.</p><p className="key">No insect does this by wishing. Life had the plan for wings folded away the whole time, and hard conditions brought it out. That is as near as nature comes to what he means by growth.</p></>,
  sections: [
    { id: 'flow', title: 'Let go, take in', range: [1, 9], quote: [3, 5], swarm: 'fish', Lab: Flow,
      body: <p>An obstacle, he says, tells us one of two things. We are keeping what we should give out, or refusing what we should take in.</p>,
      known: <><p>As a question to ask yourself this is excellent. As a law it goes too far. Paragraphs 6 and 7 say that nothing reaches us except what we need for our growth. A child in a war does not need it for growth. Some things that happen are simply harm.</p><p>People can find strength after a hard time, and many do. That does not mean that the hard time was sent for their benefit.</p></>,
      deeper: <p>Look at the two one-sided gates again. Always giving and never receiving is not a virtue in this picture. It empties the pool just as surely.</p> },
    { id: 'words', title: 'Built of words', range: [10, 22], quote: [20, 22], swarm: 'built', Lab: Build,
      body: <p>The first shape that a thought takes is a sentence. So take care over sentences, he says, as an architect does over stone. Few writers have praised accuracy so warmly.</p>,
      known: <><p>Changing the words you use to yourself is a central tool of cognitive therapy, one of the best tested treatments we have for low mood and worry. The aim there is accuracy too, and not cheerfulness.</p><p>Paragraph 14 asks for “abundance only”. Be careful. If you may only say pleasant things, you cannot say that something is wrong.</p></>,
      deeper: <p>He says that language is what sets us apart from other animals, and that writing lets us talk with the dead. You are doing it now. He has been dead since 1949.</p> },
    { id: 'light', title: 'Turn on the light', range: [23, 28], quote: [24, 25], swarm: 'built', Lab: Dark, first: true,
      body: <p>There is a principle of light, he says, and none of darkness. It is his favourite argument, and he makes it with five examples.</p>,
      known: <><p>For light and dark, he is right: dark is only where light is not. The same goes for cold. For error in arithmetic it is nearly right.</p><p>For the others, no. Many diseases have causes of their own, such as germs. Poverty has causes too, such as low wages, bad luck and bad laws. They are not simply the absence of something nice. You cannot switch them off by thinking of the opposite.</p></>,
      deeper: <p>Where the picture helps is with habits of thought. It is hard to stop thinking badly of someone. It is easier to find one true good thing about them, and look at that.</p> },
    { id: 'insight', title: 'Insight', range: [29, 35], quote: [31, 32], swarm: 'built', Lab: Ahead,
      body: <p>“A kind of human telescope.” Insight for him is not a mood. It means looking ahead at the difficulties as well as the possibilities, in time to steer.</p>,
      known: <p>This is good advice, and tested. Teams who imagine beforehand that a plan has failed, and then ask why, find more of the real problems. Notice that it asks you to think about what might go wrong, which paragraph 14 told you not to do. Follow this one.</p>,
      deeper: <p>The sub-conscious cannot reason, he says, and so “it takes us at our word”. As psychology this is too simple. As advice about promises, it is hard to better.</p> },
  ],
  lamps: 'Ten little lamps float on the water ahead. Each question you try lights one.',
  notes: { 141: 'What we take from each experience, and not what the experience was.', 142: 'He says necessary. You may prefer “sometimes useful, afterwards”.', 143: 'By working with the way things are. The word is cooperation.', 144: 'The law from Part Eleven, now with words as its first shape.', 145: 'Love gives a thought life, and attraction brings the material. That is his recipe.', 146: 'Only desirable thoughts? A smoke alarm is not a desirable sound.', 147: 'Talking about a problem with someone who can help is not on his list, and should not frighten you.', 148: 'You put something in its place. You do not only take away.', 149: 'You met this one with a shovel in your hand.', 150: 'The verse is by John Oxenham. The answer comes before it: knowing a thing does not make you do it.' },
  checks: [
    { ask: 'You never have time for friends, and never ask anyone for help. Which gates are shut?', options: [{ text: 'Only the one that lets water out', why: 'That one, yes. There is another.' }, { text: 'Both', right: true, why: 'Yes. Nothing goes out and nothing comes in, and it feels like being busy.' }, { text: 'Neither. That is just modern life', why: 'Listen to the word “just”. It is one of the leaning ones.' }] },
    { ask: 'Which sentence would he call good architecture?', options: [{ text: '“Everything is wonderful.”', why: 'Pretty, and with no foundation. He asks for exact words.' }, { text: '“I was short with Ana this morning, and I will ring her at noon.”', right: true, why: 'Yes. It is accurate, it holds together, and somebody could live in it.' }, { text: '“I am a terrible person.”', why: 'The first breeze takes it. What exactly did you do?' }] },
    { ask: 'For which of these does “just turn on the light” fail?', options: [{ text: 'A room at night', why: 'It was made for this.' }, { text: 'An infection', right: true, why: 'Yes. There is something there with a life of its own, and it needs treating.' }, { text: 'A wrong sum', why: 'Work it out properly, and the error is gone. Here he is right.' }] },
  ],
  close: {
    idea: 'Keep both gates open. Say things exactly, and above all the things you say to yourself. Do not fight the dark. Light something. And look far enough ahead to see the rocks as well as the shore.',
    principles: [{ text: 'We receive only as we give.', ref: 4 }, { text: 'Build your sentences carefully. They will be lived in.', ref: 20 }, { text: 'Let in light, and do not argue with the dark.', ref: 25 }, { text: 'Look ahead for the difficulties and the possibilities.', ref: 31 }],
    practice: { paras: [36], minutes: [10, 15, 20, 5], tip: 'This is the most practical exercise so far. He wants you to end with a definite programme. So end with one line on paper: what you will do, on which day, at what time.' },
    reflect: 'Which sentence do you say to yourself most often? Would you say it to someone you love?' },
  passage: { lines: ['Evening. One drop falls, and the rings go out.', 'Rise above them. They are very regular.', 'They were never only water. They are turning.'] },
}
