import { useEffect, useRef, useState } from 'react'
import type { ChapterData, Lab } from '../ui/Chapter'
import { Choice, Result, Slide } from '../ui/controls'

const Sow: Lab = ({ show }) => {
  const [v, set] = useState(''), t = useRef(0)
  useEffect(() => { clearTimeout(t.current); show({ world: { kind: v === 'b' ? 1 : v === 'n' ? 2 : 0, grow: 0.02 } }); if (v === 'a' || v === 'b') t.current = window.setTimeout(() => show({ world: { kind: v === 'b' ? 1 : 0, grow: 1 } }), 500); return () => clearTimeout(t.current) }, [v, show])
  return <>
    <Choice label="Before you went to sleep, you went over the day. Which thought did you leave in the ground?" value={v} options={[['a', '“She did stop to help”'], ['b', '“They all saw me fail”'], ['n', 'None']]} onChange={set} />
    <Result>{v === 'a' ? 'You will look for the next person who stops. You will find one, too.' : v === 'b' ? 'Prickly, and it grows very well without any help. It is a thought like others. You can pull it up, and you may need gloves, or a friend.' : v === 'n' ? 'Bare earth. Something will blow in.' : 'He says that every impression is a seed. Choose one, and wait.'}</Result>
  </>
}
const Told: Lab = ({ show }) => {
  const [v, set] = useState('0')
  useEffect(() => show({ world: { feel: +v } }), [v, show])
  return <>
    <Choice label="Say something to them" value={v} options={[['0', 'Nothing'], ['1', 'A very bad joke'], ['2', 'A sad story'], ['3', 'An insult']]} onChange={set} />
    <Result>{['They are listening.', 'The muscles go. Some forty of them had not planned to do anything today.', 'The eyes fill. A few words went in at the ear, and water came out.', 'The blood goes to the face. Nobody touched them.'][+v]}</Result>
  </>
}
const Mend: Lab = ({ show }) => {
  const [v, set] = useState(0)
  useEffect(() => show({ world: { heal: v / 100 } }), [v, show])
  return <>
    <Slide label="A broken bough. Let some weeks go by" value={v} onChange={set} ends={['The day it broke', 'Next summer']} text={v < 4 ? 'just now' : v < 30 ? 'the first days' : v < 75 ? 'some weeks' : 'months later'} />
    <Result>{v < 4 ? 'It is a clean break. Nobody has sent for anyone.' : v < 30 ? 'They are coming from both sides already. Nobody gave an order.' : v < 75 ? 'A soft lump, larger than it needs to be. A broken bone does exactly the same.' : 'It has been trimmed to size. Now it is hard to find the place.'}</Result>
  </>
}
const CLAIMS: [string, number, string][] = [
  ['Laughing loosens you', 1, 'It opens all the way. Muscles relax after a good laugh, and pain is easier to bear for a while.'],
  ['Worry can spoil sleep and digestion', 1, 'Wide open. This is very well shown, and the reverse holds too: a bad stomach can make you anxious.'],
  ['Expecting relief can ease pain', 0.72, 'Most of the way. This is the placebo effect. It is real for pain and nausea. It does not shrink a tumour or kill a germ.'],
  ['Long stress slows healing', 0.55, 'Half open. Small wounds do heal more slowly in people under heavy strain. By days, and not by a miracle.'],
  ['Thinking of health cures disease', 0.03, 'It stays shut. People who trusted this instead of a doctor have died of things that could be treated.'],
  ['Illness comes from wrong thinking', 0.0, 'Shut. Children and saints fall ill. So do cheerful people, and dogs.']]
const Proof: Lab = ({ show }) => {
  const [v, set] = useState('')
  useEffect(() => show({ world: { proof: v === '' ? 0.4 : CLAIMS[+v][1] } }), [v, show])
  return <>
    <Choice label="This flower opens as far as the evidence goes" value={v} options={CLAIMS.map((c, i) => [String(i), c[0]])} onChange={set} />
    <Result>{v === '' ? 'Offer it a sentence.' : CLAIMS[+v][2]}</Result>
  </>
}

export const part22: ChapterData = {
  part: 22, title: 'Seeds of Thought', place: 'garden',
  theme: { '--ground': '#12262e', '--deep': '#081319', '--ink': '#f0f6ec', '--soft': '#b9ccc8', '--light': '#ffe08a', '--light-ink': '#22200a', '--plate': '#1b3740' },
  opening: 'A garden with the moon in it. The flowers are closed until somebody comes.',
  letterAfter: <><p className="key">Please read this first. Haanel writes in this part that illness comes from wrong thinking, and that right thinking removes it. That is not true. If you are ill, it is not your fault, and please see a doctor. Do not put off or stop any treatment because of this chapter.</p><p>What he saw correctly is still here, and it is remarkable: mind and body talk to each other all day long. Let us look at how far that goes.</p></>,
  sections: [
    { id: 'sow', title: 'What you sow', range: [1, 9], quote: [2, 7], swarm: 'moved', Lab: Sow, first: true,
      body: <p>Every thought leaves something in the ground. Most of it never comes up. What you leave there again and again usually does.</p>,
      known: <><p>As a picture of habits of mind it is a good one. Going over the same hurt again and again feeds low mood, and three good things written down in the evening can lift it a little.</p><p>As medicine it is wrong. Paragraph 3 makes sickness the harvest of thoughts, and paragraph 4 promises cures in minutes. No study has ever found this. “The law of vibration” is not one that physicists know.</p></>,
      deeper: <p>A thistle in the garden is not proof that you are a bad gardener. Dark thoughts come to everybody. If they come every day, and tell you that you would be better off not here, tell somebody today: a doctor, a friend or a crisis line.</p> },
    { id: 'told', title: 'Laughter, tears and blood', range: [10, 10], quote: [10], swarm: 'moved', Lab: Told,
      body: <p>And here is the best paragraph in the chapter. Three small things that everybody has felt, and that nobody can quite explain.</p>,
      known: <p>All three are correct. A few sounds in the air, and muscles, glands and blood vessels answer. Today we would name the nerves and hormones that carry the news. How a <em>meaning</em> gets into them is still a deep question.</p>,
      deeper: <p>He adds that these effects “soon pass away”. It is a comfort worth keeping. The hottest anger, if you do not feed it, begins to cool within minutes.</p> },
    { id: 'mend', title: 'The army of repair', range: [11, 12], quote: [11], swarm: 'army', Lab: Mend,
      body: <p>You cut your finger, and thousands of workers set out. You do not know their names, and you did not call them. This has been going on since before you were born.</p>,
      known: <><p>The description is right: cells wall off infection, white blood cells eat the invaders, and bone grows together. It happens without any “subjective mind”. Chemical signals do it.</p><p>Paragraph 12 says that fear makes the workers “finally get discouraged and give up”. They do not get discouraged. Heavy, long stress can slow them, and that is all.</p></>,
      deeper: <p>A surgeon can only bring the ends together and keep them still. The rest is done by the patient, asleep. Doctors have known this for a long time. A French one of the sixteenth century said that he dressed the wound, and God healed it.</p> },
    { id: 'proof', title: 'How far does it go?', range: [13, 27], quote: [27], swarm: 'army', Lab: Proof, first: true,
      body: <p>He climbs from “thought produces an impression on the mind”, which is true, to “there is practically no limit”, which is not. Let us see at which step the ladder ends.</p>,
      known: <><p>Paragraph 27, though, is careful and nearly modern: patients can help themselves by calming the mind, by hope, by regular work and by turning their attention elsewhere. All of these are used in hospitals today, beside the treatment and not in place of it.</p></>,
      deeper: <p>Follow paragraphs 18 to 23: “We know … we know … we know … Therefore”. Six steps, each one said firmly. Check them one at a time. A chain of reasoning is as strong as its weakest “we know”.</p> },
  ],
  lamps: 'Ten night flowers wait beside the path ahead. Each question you try opens one.',
  notes: { 211: 'By the evidence: through hygiene, food, rest, vaccines, medicine and luck. Hope helps you to bear it.', 212: 'It is a belief about what a person is. It may be a comfort. It is not a treatment.', 213: 'First with the head and then with the heart. He said the same in Part Twenty.', 214: 'The chain you know. For the body it does not hold.', 215: 'It is not a law that anyone has measured.', 216: 'He states it. He does not show it.', 217: 'Perhaps so. A million people have been wrong before.', 218: 'Demonstrable is a good word. Ask for the demonstration.', 219: 'Beware of anything that is good for everything.', 220: 'Both, he hopes. Science would ask him for a test, and religion might ask for a little more humility.' },
  checks: [
    { ask: 'A friend with a serious illness is told to “think positively”. What is wrong with that?', options: [{ text: 'Nothing. It cannot hurt', why: 'It can. If they get worse, it becomes one more thing that they have failed at.' }, { text: 'It makes them responsible for the illness', right: true, why: 'Yes. Ask instead how they are today, and whether they need a lift to the hospital.' }, { text: 'Feelings do not matter in illness', why: 'They matter a great deal. They are not the cause, and not the cure.' }] },
    { ask: 'Which of these did Haanel get right?', options: [{ text: 'Anger can redden your face', right: true, why: 'Yes. You need no laboratory for it.' }, { text: 'A perfect mental image builds a perfect body', why: 'Paragraph 16 says so. No one has ever seen it happen.' }, { text: 'Every cell obeys your directions', why: 'They have never even heard of you.' }] },
    { ask: 'You are to have an operation and you are frightened. What helps, by good evidence?', options: [{ text: 'Hiding the fear, so as not to harm the healing', why: 'The fear is natural, and it will not undo the stitches.' }, { text: 'Asking what will happen, breathing slowly, having someone with you', right: true, why: 'Yes. All three have been studied. People need less medicine, and feel better.' }, { text: 'Cancelling it and visualizing', why: 'Please do not.' }] },
  ],
  close: {
    idea: 'Take care what you sow, for your own sake and not from fear. Marvel at what laughs, weeps and mends in you without being asked. And when the mending needs help, let it be helped.',
    principles: [{ text: 'What you think often tends to grow.', ref: 2 }, { text: 'A word can move muscles, glands and blood.', ref: 10 }, { text: 'The body repairs itself, mostly while you are not looking.', ref: 11 }, { text: 'A patient can do much, alongside the doctor.', ref: 27 }],
    practice: { paras: [28, 29, 30, 31], minutes: [10, 15, 20, 5], tip: 'He quotes Tennyson, who is worth hearing slowly. Then put a hand on your heart and feel it do its work. It has never once waited for your instructions. (Paragraph 29 again promises an end to all sickness. Let that go by.)' },
    reflect: 'What has mended in you, that you never thanked anyone for?' },
  passage: { lines: ['Something is happening to the flowers.', 'They have let go of their stems, and they are lit from inside.', 'They are not flowers. Somebody has set them on the water.'] },
}
