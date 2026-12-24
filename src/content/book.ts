export interface Part { part: number; intro: string[]; lesson: { n: number; text: string }[]; qa: { n: number; q: string; a: string }[]; epigraph: string[] }
const files = import.meta.glob<Part>('./part*.json', { eager: true, import: 'default' })
export const BOOK: Record<number, Part> = Object.fromEntries(Object.values(files).map(p => [p.part, p]))
export const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty', 'Twenty-One', 'Twenty-Two', 'Twenty-Three', 'Twenty-Four']

/** Acts and chapter titles are ours. The book has neither. */
export const ACTS = [
  { name: 'The Inner Universe', parts: ['The World Within', 'The Conscious and the Subconscious', 'The Interaction of Mind and Body', 'The Real You'] },
  { name: 'The Invisible Mechanism', parts: ['The Power of Thought', 'The Mechanism of Growth', 'Making the Image', 'The Law of Thought'] },
  { name: 'The Art of Self-Direction', parts: ['The Law of Growth', 'Cause and Effect', 'The Law of Attraction', 'Concentration'] },
  { name: 'The Expanding World', parts: ['Dreamers and Observers', 'Where Attention Goes', 'The Principle of Exchange', 'Sevens, and the Use of Wealth', 'Symbol and Reality', 'In Relation'] },
  { name: 'Mastery and Freedom', parts: ['Fear, and the Nature of Opposites', 'The Power of Recognition', 'Thinking Large', 'The Seeds of Thought', 'Prosperity and Service', 'The Master Key'] },
]

/** Plain misprints in the 1919 book. We correct them and show what was printed. */
export const FIXES: { part: number; printed: string; reads: string }[] = [
  { part: 1, printed: 'discord and in harmony is', reads: 'discord and inharmony is' },
  { part: 2, printed: 'vascillation', reads: 'vacillation' },
  { part: 9, printed: 'Alladin', reads: 'Aladdin' },
  { part: 10, printed: 'impassible barrier', reads: 'impassable barrier' },
  { part: 17, printed: 'pretentions', reads: 'pretensions' },
]

export interface Hit { part: number; ref: string; where: string; text: string }
/** Every searchable passage, addressed the way the reader panel addresses it. */
export function passages(): Hit[] {
  return Object.values(BOOK).flatMap(p => [
    ...p.intro.map((text, i) => ({ part: p.part, ref: `i${i + 1}`, where: 'introduction', text })),
    ...p.lesson.map(l => ({ part: p.part, ref: `p${l.n}`, where: `paragraph ${l.n}`, text: l.text })),
    ...p.qa.map(q => ({ part: p.part, ref: `q${q.n}`, where: `question ${q.n}`, text: `${q.q} ${q.a}` })),
  ])
}
export function search(term: string): Hit[] {
  const words = term.toLowerCase().split(/\s+/).filter(w => w.length > 1)
  if (!words.length) return []
  return passages().filter(h => { const t = h.text.toLowerCase(); return words.every(w => t.includes(w)) })
}

export const GLOSSARY: { term: string; means: string; at: [number, string][] }[] = [
  { term: 'Affirmation', means: 'A sentence about yourself, repeated until it is part of your thinking.', at: [[9, 'p12'], [9, 'p24']] },
  { term: 'Cerebro-spinal system', means: 'The brain, spinal cord and the nerves of sensation and voluntary movement. Haanel calls it the organ of the conscious mind.', at: [[1, 'p18'], [3, 'p1']] },
  { term: 'Concentration', means: 'For Haanel not an effort but absorption: being so interested that you forget everything else.', at: [[17, 'p6'], [17, 'q161']] },
  { term: 'Conscious mind', means: 'The part that perceives, reasons, chooses and wills. Haanel also calls it the objective mind.', at: [[2, 'p10'], [2, 'p12']] },
  { term: 'Constructive and destructive thought', means: 'Thought that builds a condition you want, and thought that builds one you do not. He says one law serves both.', at: [[20, 'p28'], [16, 'p22']] },
  { term: 'Counter suggestion', means: 'A deliberate, repeated thought used to replace a harmful habit of thought.', at: [[2, 'p23']] },
  { term: 'Discord', means: 'The opposite of harmony: confusion within, which Haanel says shows itself as trouble without.', at: [[1, 'p17'], [1, 'p20']] },
  { term: 'Ether', means: 'A medium once thought to fill all space and carry light. Physicists gave it up in the early twentieth century, and Haanel still uses it.', at: [[20, 'p23'], [24, 'p3']] },
  { term: 'Harmony', means: 'The ability to control our thoughts and to decide how an experience will affect us.', at: [[1, 'p10']] },
  { term: 'Idealization, visualization, materialization', means: 'His three steps: decide what you want, see it whole and in detail, and bring it into the world.', at: [[7, 'p1'], [16, 'p8']] },
  { term: 'Impress', means: 'To fix an idea in the subconscious mind, chiefly by concentrating on it.', at: [[2, 'p13'], [3, 'p22']] },
  { term: 'Inductive reasoning', means: 'Comparing many separate cases until you see what they have in common.', at: [[11, 'p1'], [11, 'q101']] },
  { term: 'Law of Attraction', means: 'Haanel’s name for the principle that thought “correlates with its object” and brings it into being. A belief of the New Thought movement, not a scientific law.', at: [[2, 'p28'], [2, 'q20']] },
  { term: 'Law of Growth', means: 'Whatever you attend to increases. He uses it with the law of attraction.', at: [[15, 'p11'], [18, 'q177']] },
  { term: 'Mental Home', means: 'The set of thoughts you live among. Haanel asks you to choose them as carefully as building material.', at: [[5, 'p9']] },
  { term: 'Polarity', means: 'Two poles that make a circuit possible. The Universal is one and the individual the other.', at: [[10, 'q97'], [19, 'q188']] },
  { term: 'Predominant mental attitude', means: 'The habitual tone of a person’s thinking, as opposed to an occasional thought.', at: [[1, 'p2'], [3, 'q28']] },
  { term: 'Rushlight', means: 'A cheap, dim candle made by dipping the pith of a rush in fat.', at: [[2, 'p1']] },
  { term: 'The Silence', means: 'Sitting physically still and mentally quiet, as in the weekly exercises.', at: [[4, 'q39'], [4, 'p25']] },
  { term: 'Solar plexus', means: 'A network of nerves behind the stomach. Haanel makes it the “sun of the body” and the organ of the subconscious. Its modern name is the coeliac plexus.', at: [[1, 'p21'], [3, 'p2'], [3, 'p5']] },
  { term: 'Subconscious mind', means: 'The part that works outside awareness: memory, habit, intuition and the vital processes. Also called the subjective mind.', at: [[2, 'p10'], [2, 'p24']] },
  { term: 'Sympathetic system', means: 'For Haanel, all the nerves that run the body without our attention. Today it names only one division of the autonomic nervous system.', at: [[1, 'p21'], [3, 'p2']] },
  { term: 'Universal Mind', means: 'One consciousness that Haanel believes pervades everything, and of which each person is an individual expression.', at: [[1, 'p24'], [1, 'p28'], [1, 'q5']] },
  { term: 'Vagus nerve', means: 'A long nerve from the brain to the chest and abdomen. Haanel describes it as the link between the two nervous systems.', at: [[3, 'p3']] },
  { term: 'Vibration', means: 'Haanel’s word for the difference between one thing and another. It was fashionable physics in his day and is not how we would put it now.', at: [[22, 'p18'], [12, 'q116']] },
  { term: 'Watchman at the gate', means: 'The conscious mind in its duty of examining suggestions before the subconscious accepts them.', at: [[2, 'p14'], [2, 'p18']] },
  { term: 'World within, world without', means: 'Thought, feeling and power on one side; circumstances and conditions on the other. For Haanel the first is cause and the second effect.', at: [[1, 'p6'], [1, 'p8'], [1, 'p36']] },
]
