import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result } from '../ui/controls'

const Gate: Lab = ({ show }) => {
  const [v, set] = useState('open')
  useEffect(() => show({ world: { flow: v === 'open' ? 1 : 0 } }), [v, show])
  return <>
    <Choice label="A gate across the river" value={v} options={[['open', 'Leave it open'], ['shut', 'Shut it. There may not be enough']]} onChange={set} />
    <Result>{v === 'open' ? 'They come, and they go on. You never have many, and you are never without.' : 'Now nothing can be taken from you. It is getting crowded on this side, and dark on the other. Nobody down there has anything to send back.'}</Result>
  </>
}
const PEOPLE = ['the woman who bakes before dawn', 'the ferryman', 'a boy with his homework', 'the doctor on the corner', 'two old brothers who do not speak', 'someone you have never met']
const Serve: Lab = ({ show }) => {
  const [n, set] = useState(0)
  useEffect(() => show({ world: { serve: n / 6 } }), [n, show])
  return <>
    <p className="legend">Your boat is full of lamps. The street is dark</p>
    <div className="row"><button className="btn" disabled={n >= 6} onClick={() => set(n + 1)}>Give one away</button>{n > 0 && <button className="link" onClick={() => set(0)}>Begin again</button>}</div>
    <Result>{n === 0 ? 'You could sell them, too. He has nothing against that, as long as they give light.' : n < 6 ? `One for ${PEOPLE[n - 1]}. You can see a little further than before.` : `And one for ${PEOPLE[5]}. You have six lamps fewer, and you are standing in a lit street.`}</Result>
  </>
}
const Own: Lab = ({ show }) => {
  const [v, set] = useState('0')
  useEffect(() => show({ world: { own: +v } }), [v, show])
  return <>
    <Choice label="The river divides. The blue lamp is yours" value={v} options={[['0', 'Stay here, and look'], ['1', 'Go the way nobody is going']]} onChange={set} />
    <Result>{v === '0' ? 'They are all going to the left. Ask one of them why, and it will tell you that everybody does.' : 'It is quieter here. It may be the better way or the worse one, but you will know why you took it.'}</Result>
  </>
}
const Others: Lab = ({ show }) => {
  const [on, set] = useState(false)
  useEffect(() => show({ world: { others: on ? 1 : 0 } }), [on, show])
  return <>
    <p className="legend">A man in Chicago had one big idea, and made half a million</p>
    <div className="row"><button className="btn" onClick={() => set(!on)}>{on ? 'Tell only the story' : 'Who else set out that evening?'}</button></div>
    <Result>{on ? 'These did. They believed as strongly, and used their courage and experience. No friend tells their stories in amazement. To learn what makes a lamp arrive, you have to count all of them.' : 'It is a splendid lamp. If it is the only one you are shown, the reason seems quite clear.'}</Result>
  </>
}

export const part23: ChapterData = {
  part: 23, title: 'Prosperity and Service', place: 'lamps',
  theme: { '--ground': '#3a2238', '--deep': '#1b1020', '--ink': '#fff0de', '--soft': '#dcc0bd', '--light': '#ffc26a', '--light-ink': '#2c1606', '--plate': '#4a2c44' },
  opening: 'You are in a small boat, and there is nothing to row. This evening the town puts its lamps on the water.',
  letterAfter: <><p>He wrote this to sell a course, and he knew what money was. You will find his best and his weakest thoughts about it side by side in this part. The river takes both.</p><p className="key">Listen for the word that he puts under all the others. It is not “magnet”. It is “service”.</p></>,
  sections: [
    { id: 'gate', title: 'Fear and flow', range: [1, 2], quote: [1], swarm: 'fleet', Lab: Gate,
      body: <p>Fear of not having enough makes people close the gate. It is a natural movement. He asks you to notice what it does to the river.</p>,
      known: <><p>There is evidence for part of this. Worrying about money takes up attention, and leaves less for everything else. People decide worse when they are worried about bills.</p><p>But then the cause is mostly the bills. “If we fear we get what we feared” turns this round, and blames the person who is short. If your gate is shut because there is truly nothing behind it, this paragraph was not written with you in mind.</p></>,
      deeper: <p>When many people grow afraid at once, and all stop spending, his picture becomes exact. Economists call it the paradox of thrift. Twelve years after this book was printed, it closed most of the gates in America.</p> },
    { id: 'serve', title: 'Service comes first', range: [3, 8], quote: [3, 6], swarm: 'fleet', Lab: Serve,
      body: <p>Do not ask how you can get money. Ask how you can be of use, and to whom. “What benefits one must benefit all.”</p>,
      known: <><p>As advice for a trade it is sound, and honest. Businesses that last usually do something for people.</p><p>As history it is generous. Morgan, Rockefeller and Carnegie did build useful things, and gave a great deal away. They also crushed rivals. Carnegie’s company cut wages at Homestead in 1892, and at least ten people died in the strike. “They made money for other people” is a part of the story.</p></>,
      deeper: <p>“To be interested in the race rather than the goal, for the pleasure is in the pursuit rather than the possession.” People who have reached a great goal often report the same. It feels wonderful, and then it is Tuesday.</p> },
    { id: 'own', title: 'Do your own thinking', range: [9, 10], quote: [9], swarm: 'fleet', Lab: Own,
      body: <p>Here he is angry. Most people repeat what they have heard, like parrots, and so a few can “hold the millions in subjection”.</p>,
      known: <><p>We do copy one another, more than we like to think. In a famous series of experiments from the 1950s, about a third of the answers followed a group that was plainly wrong.</p><p>In paragraph 10 he tells you to think of nothing except what you want. Someone who follows that will not notice bad news in time. Grief needs its hours, too. It does not bring “more loss”.</p></>,
      deeper: <p>So apply paragraph 9 to paragraph 10, and to this page as well. To go the other way only because nobody goes there is also a way of letting them decide.</p> },
    { id: 'others', title: 'The man in Chicago', range: [11, 21], quote: [15, 16], swarm: 'fleet', Lab: Others,
      body: <p>He lets a friend tell a story, and tells it well. A man at the end of his rope has one great idea, and eighteen months later he is rich.</p>,
      known: <><p>We do not learn the man’s name, or the company’s. The friend admits in paragraph 19 that he has not asked the man how he did it. Even if every word is true, it is one lamp.</p><p>This has a name today: survivorship bias. We hear from those who arrived. In the war of 1939 to 1945, a statistician advised putting armour on bombers where the returning ones had <em>no</em> holes, because the others had not come back.</p></>,
      deeper: <p>Something in the story does ring true. The man says: “It looks good to me; and I am going to look into it.” Out of money and ideas, he became curious. That is worth something, whether or not it made him rich.</p> },
  ],
  lamps: 'Ten lamps wait along the last of the river. Each question you try lights one.',
  notes: { 221: 'One word, and the right one to begin with.', 222: 'An open mind, and more joy in the going than in the arriving.', 223: 'It falls apart by itself, he says. Some take a very long time over it.', 224: 'Both hands. You met this at the pond, and at the windows.', 225: 'Often. And also through capital, timing, friends and law.', 226: 'His sharpest political sentence. It is still sharp.', 227: 'Turning it over and over does harm. Grieving does not.', 228: 'Success does tend to bring success. Being known helps, and so does money in the bank.', 229: 'The only principle ever used? Any “only” and “ever” deserves a second look.', 230: 'Look for the cause. The best thing in this answer is the word “ascertain”.' },
  checks: [
    { ask: 'You are opening a small shop. What is this part’s first question?', options: [{ text: 'How much can I earn?', why: 'That is the second one. It matters too.' }, { text: 'What do people in this street need?', right: true, why: 'Yes. “How may we be of the most service?”' }, { text: 'How do I feel rich?', why: 'He would like that one better than we do. But service comes first with him, too.' }] },
    { ask: '“Ten millionaires all got up at five.” What do you want to know?', options: [{ text: 'What they had for breakfast', why: 'You would find that all ten had breakfast.' }, { text: 'How many people who got up at five are not millionaires', right: true, why: 'Yes. Look for the unlit lamps. The night bus is full of them.' }, { text: 'Nothing. I will set the alarm', why: 'It will do you no harm. It will not do what the sentence hints.' }] },
    { ask: 'Everyone around you thinks the same about something. What does doing your own thinking mean?', options: [{ text: 'Taking the opposite view', why: 'Then they are still steering, only backwards.' }, { text: 'Finding out why they think so, and whether it holds', right: true, why: 'Yes. You may end up agreeing with them. You will have arrived by yourself.' }, { text: 'Keeping quiet', why: 'Sometimes wise. It is not yet thinking.' }] },
  ],
  close: {
    idea: 'Keep the gate open where you can. Ask first of what use you are. Decide for yourself where to go, and before you believe a bright story, look round for the lamps that did not arrive.',
    principles: [{ text: 'The first law of success is service.', ref: 3 }, { text: 'It is as needful to give as to get.', ref: 6 }, { text: 'Do your own thinking.', ref: 9 }, { text: 'Be practical about what you hold sacred.', ref: 21 }],
    practice: { paras: [22], minutes: [10, 15, 20, 5], tip: 'Money, he says, has a soul, and it “is service”. Take the last thing you paid for. Follow the money backwards, person by person, as far as you can: who did what for you? You will probably not get to the end in one sitting.' },
    reflect: 'Who has a lamp of yours? Whose are you carrying?' },
  passage: { lines: ['The river ends at a wall.', 'There is a door in it. You know this door.', 'It is dark inside. You have been here before.'] },
}
