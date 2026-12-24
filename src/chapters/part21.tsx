import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'

const Wire: Lab = ({ show }) => {
  const [on, set] = useState(false)
  useEffect(() => show({ world: { wire: on ? 1 : 0 } }), [on, show])
  return <>
    <div className="row"><button className="btn" onClick={() => set(!on)}>{on ? 'Take the wire down' : 'Let the loose wire touch the line'}</button></div>
    <Result>{on ? 'It is the same wire. It had nothing in it a moment ago, and it has not been improved. It is touching something.' : 'A village before dawn. The line runs past every house, and one wire is hanging loose.'}</Result>
  </>
}
const High: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ world: { high: v / 100 } }), [v, show])
  return <>
    <Slide label="There is something in your way. Think a little bigger" value={v} onChange={set} ends={['Nose to it', 'Up here']} text={v < 15 ? 'very close' : v < 55 ? 'standing up' : 'high above'} />
    <Result>{v < 15 ? 'This is all there is. It is grey, and it is enormous.' : v < 55 ? 'A pebble. There appear to be other things as well.' : 'It is still down there, and just as heavy. It is no longer what today is about.'}</Result>
  </>
}
const Plate: Lab = ({ show }) => {
  const [n, set] = useState(0), [slip, setSlip] = useState(false), k = Math.min(n, 5)
  useEffect(() => show({ world: { neg: 1 - k / 5 } }), [k, show])
  return <>
    <p className="legend">An old photographic negative. Practise the new picture</p>
    <div className="row"><button className="btn" disabled={k >= 5} onClick={() => { set(n + 1); setSlip(false) }}>Do it again</button><button className="btn quiet" disabled={k === 0 || k >= 5} onClick={() => setSlip(true)}>Miss a day</button>{n > 0 && <button className="link" onClick={() => { set(0); setSlip(false) }}>Begin again</button>}</div>
    <Result>{slip ? 'You missed a day. Look: nothing has been lost. He says that you get “credit for every effort”, even when they are “intermittent”.' : ['Everything light is dark in it, and the other way round. You have been seeing the world through this for some time.', 'Once. It is hard to see any difference.', 'Twice. It feels like pretending.', 'Three times. It looks grey, neither one thing nor the other. Many people stop here.', 'Four. There is a sky in it.', 'And one morning it is simply how things look.'][k]}</Result>
  </>
}
const Lend: Lab = ({ show }) => {
  const [v, set] = useState('0')
  useEffect(() => show({ world: { lend: +v } }), [v, show])
  return <>
    <Choice label="Every light down there is one person’s say" value={v} options={[['0', 'Each keeps their own'], ['1', 'Everyone hands it to one']]} onChange={set} />
    <Result>{v === '1' ? 'It is very bright, and it seems to shine by itself. It does not. Every spark of it was lent, and can be asked for back.' : 'Nobody down there has more of it than anybody else, “except such as may willingly be delegated”.'}</Result>
  </>
}

export const part21: ChapterData = {
  part: 21, title: 'Thinking Large', place: 'ascent', bright: x => x > 2.95 && x < 4.72,
  theme: { '--ground': '#33406a', '--deep': '#1a2444', '--ink': '#fff8ec', '--soft': '#cdd6ea', '--light': '#ffd68a', '--light-ink': '#2a1c08', '--plate': '#3c4b78' },
  opening: 'You are on your stomach in the grass, and there is a pebble in front of you. It takes up nearly everything.',
  letterAfter: <><p>A large thought is no harder to think than a small one. This is the most cheerful idea in the course, and it costs nothing to try.</p><p className="key">In Haanel’s booklet this summary is printed under Part Twenty-Three, and the one about money under this number. By the time of the book the two lessons had changed places. We have put each summary with its own lesson.</p></>,
  sections: [
    { id: 'wire', title: 'The live wire', range: [1, 5], quote: [4], swarm: 'lend', Lab: Wire, first: true,
      body: <p>You are not the power station, he says. You are a wire. It sounds modest, and he means it to be enormous.</p>,
      known: <p>“All science recognizes the reality of this world.” It does not. The world within, as he describes it, is a belief about what lies beneath our minds. You can take the wire as a picture for what happens when you join in with something larger: a choir, a good team, a cause.</p>,
      deeper: <p>Paragraph 1 says that the more you are conscious of your unity, the less you notice your limits. Musicians and climbers describe such moments. They also practise a great deal, and check the rope.</p> },
    { id: 'big', title: 'A bigger thought', range: [6, 9], quote: [6, 7], swarm: 'lend', Lab: High, first: true,
      body: <p>Do not fight small worries one at a time. Hold a thought so large that they no longer fill the view. “He thinks big thoughts.”</p>,
      known: <><p>Seeing a trouble from further away does work. In studies, people who look at a quarrel as if from a distance, or from ten years on, are less upset by it and reason about it better.</p><p>But the pebble may be a real stone in a real road. Look from above first, and then come down and move it.</p></>,
      deeper: <p>He says that mind handles “large situations” as easily as small ones. Anyone who has organised a wedding will doubt that. What does get easier is deciding which things matter.</p> },
    { id: 'plates', title: 'New pictures', range: [10, 19], quote: [14, 18], swarm: 'lend', Lab: Plate, first: true,
      body: <p>You act from the pictures you carry. If you do not like them, make new ones, and make them again. This is also his kindest passage on failing.</p>,
      known: <><p>Habits do form by repetition, and in one well-known study it took about two months on average, and for some people eight. Missing a single day made no real difference. He was right about that, with no study to go by.</p><p>Paragraph 13 says that a change in thought is “all that is necessary” for a change in conditions. It is often necessary. It is seldom all.</p></>,
      deeper: <p>You cannot quite “destroy the negatives”. An old habit fades, and the new one is laid over it, which is why it may come back when you are tired. That is not the end of the new picture. Do it again.</p> },
    { id: 'lent', title: 'Power is lent', range: [20, 27], quote: [25, 26], swarm: 'lend', Lab: Lend, first: true,
      body: <p>And suddenly he is talking politics. If the same power is in everyone, then nobody was born to rule, and laws should serve “the many instead of the privileges of the few”.</p>,
      known: <><p>He wrote this in the years before votes for women in America, and while many Black citizens were kept from voting by force. Taken at its word, the paragraph goes further than he may have noticed.</p><p>Paragraph 22 sorts all people into two classes, forward and backward. Be careful with any writer who does that, on the days when you are in the good class.</p></>,
      deeper: <p>There is “no standing still”, he says, because everything is in motion. From up here you can see that he is right about the motion.</p> },
  ],
  lamps: 'Ten small lights are in orbit ahead. Each question you try lights one.',
  notes: { 201: 'To be conscious of it. The word comes twice, so that you do not miss it.', 202: 'One and indivisible. He borrows the phrase from politics.', 203: 'Through each of us. A wire, and not a battery.', 204: 'By thinking. You have met this answer in nearly every part.', 205: 'He is excited, and does not hide it.', 206: 'Some you can. Others need a spanner, a law or a doctor.', 207: 'Ideas so large that the petty ones have no room.', 208: 'His law again. Chance and other people also send experiences.', 209: 'By the attitude you wear most of the time.', 210: 'It is the most political answer of the 240.' },
  checks: [
    { ask: 'A colleague’s remark has spoiled your whole day. What does this part advise?', options: [{ text: 'Go over it until you have understood it', why: 'Nose to the pebble. It will only get larger.' }, { text: 'Ask what this week is really for, and look at the remark from there', right: true, why: 'Yes. It may still need a word with them. It will take five minutes, and not the day.' }, { text: 'Pretend that it did not happen', why: 'It is down there. You need not deny it in order to stand up.' }] },
    { ask: 'You had a new habit for nine days, and yesterday you forgot. What have you lost?', options: [{ text: 'Nine days', why: 'No. They are in the picture already.' }, { text: 'Next to nothing. Do it today', right: true, why: 'Yes. He gives credit “for every effort and every success”, and so do the studies.' }, { text: 'It shows that you cannot change', why: 'It shows that you are tenth-day normal.' }] },
    { ask: 'Where does a mayor’s power come from, according to paragraph 26?', options: [{ text: 'From the office', why: 'The chair was empty before, and had no power then.' }, { text: 'From everyone who lent it', right: true, why: 'Yes. It is delegated, and that word has a way back in it.' }, { text: 'From being a greater person', why: '“No human being has any more power than any other human being.”' }] },
  ],
  close: {
    idea: 'Touch something larger than you. Look at your troubles from high enough to see their size. Make the new picture again, and again after you have failed. And remember who lends power to whom.',
    principles: [{ text: 'You are a wire. Let yourself be in contact.', ref: 4 }, { text: 'Large ideas crowd out small ones.', ref: 6 }, { text: 'Repeat it. Every effort counts, even with gaps.', ref: 18 }, { text: 'All power over others is lent.', ref: 26 }],
    practice: { paras: [28], minutes: [10, 15, 20, 5], tip: 'He promises that nothing can stand in the way of “perfect success”. Leave the promise aside, and keep the silence. Imagine rising slowly from the chair you are in: the house, the town, the coast. Then come down again by the same way.' },
    reflect: 'What has been filling your view this week? How large is it from up here?' },
  passage: { lines: ['It is getting smaller, and all of it is still in there.', 'Every forest, every river, everyone you know.', 'You could hold it between two fingers, and plant it.'] },
}
