import { useEffect, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'

const Shape: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ world: { lift: v / 100 } }), [v, show])
  return <>
    <Slide label="There is something very large on the wall. Lift the light" value={v} onChange={set} ends={['Down here', 'Up there']} text={v > 60 ? 'held high' : 'held low'} />
    <Result>{v < 20 ? 'It is twice as tall as you, and it is not moving. Before you decide what it is, find out what is making it.' : v < 60 ? 'It shrinks when the light moves. Real monsters do not usually do that.' : 'A frog. It lives here, and it was a little worried about you.'}</Result>
  </>
}
const Cut: Lab = ({ show }) => {
  const [n, set] = useState(1)
  useEffect(() => show({ world: { cut: n } }), [n, show])
  return <>
    <p className="legend">A bar with a light end and a dark end. Try to keep only the light end</p>
    <div className="row"><button className="btn" disabled={n >= 8} onClick={() => set(n * 2)}>Cut it</button>{n > 1 && <button className="link" onClick={() => set(1)}>Make it whole</button>}</div>
    <Result>{n === 1 ? 'One bar, two ends.' : n === 2 ? 'Two bars. The light one has a dark end now. Cut again?' : n === 4 ? 'Four bars, and four dark ends. It is not going well.' : 'Eight. You could go on all night. “They are not separate entities”, he says. The ends belong to the bar.'}</Result>
  </>
}
const Age: Lab = ({ show }) => {
  const [v, set] = useState('0')
  useEffect(() => show({ world: { age: [0.02, 0.12, 0.45, 1][+v] } }), [v, show])
  return <>
    <Choice label="A drop is falling. Come back in" value={v} options={[['0', 'An hour'], ['1', 'A thousand years'], ['2', 'Twenty thousand'], ['3', 'Seventy thousand']]} onChange={set} />
    <Result>{v === '0' ? 'Plink. Nothing here ever changes.' : v === '1' ? 'About the length of your forearm. Kingdoms have come and gone up there.' : v === '2' ? 'Two teeth, one above and one below. The ice came and went. Nobody down here noticed.' : 'A pillar, which looks as if it had always been holding up the roof. It was made by the drop.'}</Result>
  </>
}
const Power: Lab = ({ show }) => {
  const [on, set] = useState(false)
  useEffect(() => show({ world: { conn: on ? 1 : 0 } }), [on, show])
  return <>
    <p className="legend">Zinc on the left, copper on the right, salt water between them</p>
    <div className="row"><button className="btn" onClick={() => set(!on)}>{on ? 'Take the wire away' : 'Join them with a wire'}</button></div>
    <Result>{on ? 'Neither metal had any light in it. It comes from the difference, and only when they are joined. Look how large this place is.' : 'Two pieces of metal, standing apart. They could stand here for a hundred years.'}</Result>
  </>
}

export const part19: ChapterData = {
  part: 19, title: 'The Way Through Fear', place: 'cave',
  theme: { '--ground': '#0c0a0b', '--deep': '#050405', '--ink': '#ffe6c2', '--soft': '#cdb393', '--light': '#ffb45e', '--light-ink': '#231404', '--plate': '#1c1512' },
  opening: 'You are under the ground, with a small light. Nothing here will jump out at you. Move the light about if you like.',
  letterAfter: <><p>He would like to find one thing underneath everything. If he is right, no two things are truly opposites, and that includes fear and courage. The passage is tight just here. It gets wider.</p><p className="key">Fear is an alarm, and an alarm is not a fault in you. If it rings on most days, or keeps you from living as you want to, a doctor or a therapist can help, and it usually gets better.</p></>,
  sections: [
    { id: 'shape', title: 'Look for what makes it', range: [1, 3], quote: [1, 2], swarm: 'current', Lab: Shape, first: true,
      body: <p>Truth is found step by step, he says, and what we look for is the cause. Of all his advice about fear, this is the most useful, and he does not even mention fear.</p>,
      known: <><p>This is close to how fears are treated today. You approach the thing in small steps, stay a while, and find out what happens. The fear nearly always turns out to be larger than the thing.</p><p>Paragraph 3 promises that fate can be controlled as easily as a train. No. Some causes are in your hands, and some are not.</p></>,
      deeper: <p>Sometimes the thing on the wall is real, and fear is right. Lifting the light is useful then too. You will want to see it clearly.</p> },
    { id: 'ends', title: 'One thing, two ends', range: [4, 9], quote: [5, 6], swarm: 'current', Lab: Cut, first: true,
      body: <p>Hot and cold, inside and outside, North Pole and South Pole. We have two words, and so we think that there are two things.</p>,
      known: <><p>For heat this is exact: there is one scale, and cold is the low part of it. It holds for a magnet too. Cut one in half, and you have two whole magnets.</p><p>Paragraph 8 then says that evil is only an absence, with “no vitality, no life”. Philosophers have defended this for sixteen centuries. But anyone who has been harmed on purpose knows that it did not feel like an absence.</p></>,
      deeper: <p>So courage is not a different thing from fear, by this account. It is further along the same bar. Nobody has to jump from one to the other. You can move by an inch.</p> },
    { id: 'moves', title: 'Everything moves', range: [10, 13], quote: [11, 12], swarm: 'current', Lab: Age,
      body: <p>Stand in a city, he says, and look: hardly any of it was here a hundred years ago. Then look at a mountain, and wait longer.</p>,
      known: <><p>The geology is right. Continents move about as fast as fingernails grow, and glaciers did carve Yosemite. Dripstone grows roughly ten centimetres in a thousand years, some much faster and some slower.</p><p>That all this is “the evolution of the Universal Mind” is his belief, and no geologist’s finding.</p></>,
      deeper: <p>This belongs in a chapter on fear. What frightens you tonight is also moving. It will not look like this in a year, and neither will you.</p> },
    { id: 'power', title: 'Where power comes from', range: [14, 26], quote: [15, 26], swarm: 'current', Lab: Power, first: true,
      body: <p>Now he comes down to earth. You have to eat in order to think. A battery needs two different metals. Power is made out of something, and between things.</p>,
      known: <><p>The battery is correct, and so is lunch: your brain uses about a fifth of the energy you take in.</p><p>Paragraph 25 argues that light must travel in an ether. Physicists had tested for it in 1887 and found nothing, and by Haanel’s time they were giving it up. Light needs no such stuff. And paragraph 17 reads your worth from your health and money. Do not do that, to yourself or to anyone else.</p></>,
      deeper: <p>He calls schools and universities “mental powerhouses”. It is a lovely idea of a school. Notice that a powerhouse is a place with other people in it.</p> },
  ],
  lamps: 'Ten small lamps stand in niches along the way. Each question you try lights one.',
  notes: { 181: 'By their names. The names are what makes them look like two.', 182: 'One bar.', 183: 'His first principle, once more.', 184: 'By thinking. He never tires of it.', 185: 'Seed, action, form. The middle step is yours, and he does include it.', 186: 'His picture. Vibration here is not a measurement.', 187: 'You can change your mood and your actions. You cannot change the atoms by thinking.', 188: 'It takes two, like the metals.', 189: 'The source is elsewhere, and the doing is here.', 190: 'The oddest and most human answer in the book: because somebody has to have breakfast.' },
  checks: [
    { ask: 'You lie awake, and everything seems hopeless. What would lifting the light be?', options: [{ text: 'Telling yourself that all is well', why: 'That paints over the wall. The shape is still there.' }, { text: 'Asking what exactly I am afraid of, and what makes it so big just now', right: true, why: 'Yes. Often part of the answer is that it is three in the morning.' }, { text: 'Making yourself stop thinking', why: 'Try it, and you will find that it does not work well.' }] },
    { ask: '“I am not a brave person.” What does the bar suggest?', options: [{ text: 'Then you are a coward', why: 'That is cutting the bar and expecting only one end.' }, { text: 'You are somewhere along it, and can move a little', right: true, why: 'Yes. There are not two kinds of people. There is a next inch.' }, { text: 'Fear is not real', why: 'It is quite real. It is an end of something real.' }] },
    { ask: 'What does his battery need before anything lights up?', options: [{ text: 'Two different metals, joined', right: true, why: 'Yes. Keep that in mind when somebody very different from you sits down at your table.' }, { text: 'Two of the strongest metal', why: 'Two the same give nothing at all.' }, { text: 'A strong wish', why: 'He would be tempted. But here he says zinc and copper.' }] },
  ],
  close: {
    idea: 'When something looms, lift the light and look for what is casting it. Fear and courage are one bar, and you can move along it by an inch. Everything here is moving, also this. And eat something.',
    principles: [{ text: 'Look for the cause, and begin with what you can change.', ref: 2 }, { text: 'Opposites are two ends of one thing.', ref: 6 }, { text: 'Everything is always changing.', ref: 12 }, { text: 'Power comes from joining what is different.', ref: 26 }],
    practice: { paras: [27, 28, 29], minutes: [10, 15, 20, 5], tip: 'Choose one from his list and feel it. You are sitting still, and the ground is carrying you round the sun at thirty kilometres a second. It is remarkably smooth. If sitting with your thoughts makes you more afraid, stop, open your eyes and name five things that you can see.' },
    reflect: 'What has been standing on your wall lately? What might it be, with the light held higher?' },
  passage: { lines: ['The walls are changing. Somebody has cut them straight.', 'They lean together over your head, a long way up.', 'You have been walking into a building.'] },
}
