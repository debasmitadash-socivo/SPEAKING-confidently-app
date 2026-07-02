import { Lesson, UserProfile } from './types'

/**
 * The speaking frameworks the app teaches. Each method has full teaching
 * content (shown in the Learn tab), step chips (shown live during a session),
 * and drill prompt templates (used to practice it).
 */

export interface SpeakingMethod {
  id: string
  name: string
  emoji: string
  color: string
  tagline: string
  /** the situations where this method is THE right tool */
  whenToUse: string[]
  steps: { label: string; short: string; detail: string }[]
  /** a worked marketing/AI-flavored example, one line per step */
  example: string
  mistakes: string[]
  /** drill config */
  drillSeconds: [number, number]
  drillPrompts: ((p: UserProfile) => string)[]
}

export const METHODS: SpeakingMethod[] = [
  {
    id: 'star',
    name: 'STAR',
    emoji: '⭐️',
    color: '#3B82F6',
    tagline: 'The behavioral-interview story formula',
    whenToUse: [
      '"Tell me about a time when…" questions',
      'Any story about your past work',
      'Proving a skill with evidence instead of claiming it',
    ],
    steps: [
      { label: 'S', short: 'Situation', detail: 'One or two sentences of context. Where were you, what was at stake?' },
      { label: 'T', short: 'Task', detail: 'What YOU specifically were responsible for. Own it with "I", not "we".' },
      { label: 'A', short: 'Action', detail: 'The 2–3 concrete things you did. This is 60% of your answer.' },
      { label: 'R', short: 'Result', detail: 'The outcome — with a number if possible. Then one line on what you learned.' },
    ],
    example:
      'S: "Our product launch got 40% fewer signups than projected."\nT: "I owned the email and social channels."\nA: "I rebuilt the nurture sequence around one clear value proposition and A/B-tested the landing page."\nR: "Signups recovered to 15% above target in three weeks — and I now always test messaging before launch."',
    mistakes: [
      'Spending half the answer on Situation — context should be 15 seconds max',
      'Saying "we" everywhere so the interviewer can\'t tell what YOU did',
      'A result with no number ("it went well") — quantify or it didn\'t happen',
    ],
    drillSeconds: [60, 100],
    drillPrompts: [
      () => 'Using STAR: tell me about a time a campaign or project underperformed and you turned it around.',
      () => 'Using STAR: tell me about a time you had to convince a skeptical stakeholder.',
      (p) => `Using STAR: tell me about the accomplishment you're proudest of as a ${p.role}.`,
      () => 'Using STAR: tell me about a time you used data (or AI) to change a decision.',
      () => 'Using STAR: tell me about a deadline you nearly missed. What did you do?',
    ],
  },
  {
    id: 'prep',
    name: 'PREP',
    emoji: '🎯',
    color: '#EC4899',
    tagline: 'Sound structured when asked your opinion — instantly',
    whenToUse: [
      '"What do you think about X?" in meetings',
      'Defending a recommendation on the spot',
      'Any answer where you take a position',
    ],
    steps: [
      { label: 'P', short: 'Point', detail: 'Your position in ONE clear sentence. Say it first, not last.' },
      { label: 'R', short: 'Reason', detail: 'The strongest "because…" you have.' },
      { label: 'E', short: 'Example', detail: 'One concrete example, number, or story that proves the reason.' },
      { label: 'P', short: 'Point', detail: 'Restate your position in fresh words. This is your confident ending.' },
    ],
    example:
      'P: "We should shift 20% of paid budget into lifecycle email."\nR: "Because our CAC is rising while repeat-purchase revenue is untouched."\nE: "Last quarter, one win-back email drove more revenue than our entire display spend."\nP: "So yes — I\'d fund retention before buying more strangers."',
    mistakes: [
      'Burying your point at the end — people stop listening before you get there',
      'Stacking 4 weak reasons instead of 1 strong one',
      'Forgetting the final P, so the answer just trails off…',
    ],
    drillSeconds: [40, 80],
    drillPrompts: [
      () => 'Using PREP: should brands publicly say when content is AI-generated?',
      () => 'Using PREP: is influencer marketing still worth the money?',
      (p) => `Using PREP: what's the most overrated trend in ${p.industry} right now?`,
      () => 'Using PREP: should marketing teams build AI skills in-house or hire agencies?',
      () => 'Using PREP: your manager asks — "TikTok or LinkedIn for our next campaign?"',
    ],
  },
  {
    id: 'pyramid',
    name: 'Pyramid Principle',
    emoji: '🔺',
    color: '#F59E0B',
    tagline: 'Answer first. Executives love you for it.',
    whenToUse: [
      'Talking to senior people with no patience',
      'Answering "so what should we do?" questions',
      'Emails, updates, and any answer under time pressure',
    ],
    steps: [
      { label: '1', short: 'Answer', detail: 'Lead with the conclusion or recommendation. One sentence.' },
      { label: '2', short: '3 Supports', detail: 'Give the 2–3 grouped reasons that hold it up: "for three reasons…"' },
      { label: '3', short: 'Evidence', detail: 'Under each reason, one piece of data or an example.' },
    ],
    example:
      'Answer: "We should kill the free trial and move to a demo-first funnel."\nSupports: "Trial users don\'t convert, they burn support time, and our best deals all started with demos."\nEvidence: "Trial→paid is 1.2%, versus 34% from demos."',
    mistakes: [
      'Telling the story of HOW you found the answer before the answer ("mystery novel" mode)',
      'More than 3 supporting points — nobody remembers point four',
      'Leading with caveats instead of the recommendation',
    ],
    drillSeconds: [40, 75],
    drillPrompts: [
      () => 'Answer-first: your CEO asks, "Should we add an AI chatbot to our website?" Recommend and support.',
      () => 'Answer-first: "Which single metric should our marketing team obsess over this quarter?"',
      (p) => `Answer-first: "What's the one thing our ${p.industry} team should stop doing?"`,
      () => 'Answer-first: "Should we sponsor a big industry conference or spend that budget on content?"',
    ],
  },
  {
    id: 'wsw',
    name: 'What / So What / Now What',
    emoji: '➡️',
    color: '#10B981',
    tagline: 'The status update that makes you sound senior',
    whenToUse: [
      'Project updates and stand-ups',
      'Reporting results (good or bad) upward',
      'Debriefs after a launch, test, or incident',
    ],
    steps: [
      { label: 'W', short: 'What', detail: 'The facts: what happened, with the key number.' },
      { label: 'SW', short: 'So What', detail: 'Why it matters: the implication for goals, money, or customers.' },
      { label: 'NW', short: 'Now What', detail: 'What you\'re doing about it — your recommendation or next step.' },
    ],
    example:
      'What: "Open rates dropped 22% after the iOS privacy update."\nSo what: "Email attribution is now unreliable — we\'re flying blind on our biggest channel."\nNow what: "I\'m moving reporting to click-based metrics and testing SMS as a fallback channel."',
    mistakes: [
      'Only reporting the What — a data dump with no interpretation',
      'Skipping straight to Now What so nobody understands the stakes',
      'Passive Now What ("we\'ll see how it goes") instead of an owned action',
    ],
    drillSeconds: [45, 80],
    drillPrompts: [
      () => 'What/So what/Now what: your latest campaign got great reach but terrible conversion. Give the update.',
      () => 'What/So what/Now what: a competitor just launched an AI feature your customers are asking about. Brief your team.',
      (p) => `What/So what/Now what: give a 60-second status update on a real (or realistic) project from your work as a ${p.role}.`,
      () => 'What/So what/Now what: your A/B test came back flat — no winner. Report it to your manager.',
    ],
  },
  {
    id: 'three',
    name: 'Rule of Three',
    emoji: '3️⃣',
    color: '#7C3AED',
    tagline: 'Three points. People remember three.',
    whenToUse: [
      'Persuading a room to act',
      'Keynotes, toasts, and openings',
      'Summarizing anything complex ("three things to know…")',
    ],
    steps: [
      { label: '📣', short: 'Announce', detail: 'Tell them the structure: "There are three reasons this matters."' },
      { label: '123', short: 'Deliver', detail: 'Number each point out loud — "First… Second… Third…" — with a beat of pause between.' },
      { label: '🔁', short: 'Echo', detail: 'Close by replaying the three in a punchy summary line.' },
    ],
    example:
      '"Three reasons we win with AI personalization: First — speed: campaigns in hours, not weeks. Second — scale: a segment of one. Third — spend: we stop paying to show the wrong ad. Speed, scale, spend. That\'s the case."',
    mistakes: [
      'Five points. That\'s a list, not a message',
      'No pauses between points — they blur into one',
      'Forgetting the echo at the end, which is where the memorability comes from',
    ],
    drillSeconds: [45, 90],
    drillPrompts: [
      () => 'Rule of Three: give me three reasons your company (or dream company) should invest more in AI. Announce, number, echo.',
      () => 'Rule of Three: three things every marketer should learn this year.',
      (p) => `Rule of Three: three reasons someone should hire you for a senior ${p.industry} role.`,
      () => 'Rule of Three: three mistakes companies make with social media.',
    ],
  },
  {
    id: 'scqa',
    name: 'SCQA',
    emoji: '🎬',
    color: '#F97316',
    tagline: 'The presentation opener that hooks any room',
    whenToUse: [
      'The first 30 seconds of a presentation or pitch deck',
      'Framing a problem before proposing a solution',
      'Making people care before you show data',
    ],
    steps: [
      { label: 'S', short: 'Situation', detail: 'A fact everyone nods along to. Establish common ground.' },
      { label: 'C', short: 'Complication', detail: 'The "but…" — what changed or broke. This creates tension.' },
      { label: 'Q', short: 'Question', detail: 'The question that tension raises (say it or imply it).' },
      { label: 'A', short: 'Answer', detail: 'Your thesis — the thing the rest of the talk will prove.' },
    ],
    example:
      'S: "We\'ve grown 40% a year on paid acquisition."\nC: "But CAC doubled in 18 months and payback is now 14 months."\nQ: "So how do we keep growing without buying growth?"\nA: "By turning our customer base into the acquisition engine — here\'s the referral flywheel plan."',
    mistakes: [
      'Starting with your org chart / agenda instead of tension',
      'A complication that isn\'t actually painful — no tension, no attention',
      'Answering a question nobody was made to feel',
    ],
    drillSeconds: [50, 100],
    drillPrompts: [
      () => 'Open with SCQA: pitch a project to automate part of your marketing workflow with AI.',
      () => 'Open with SCQA: convince leadership to invest in a community instead of more ads.',
      (p) => `Open with SCQA: the first 60 seconds of a talk you'd give at a ${p.industry} conference.`,
      () => 'Open with SCQA: propose killing a legacy channel that no longer performs.',
    ],
  },
  {
    id: 'hook',
    name: 'Pitch Formula',
    emoji: '🪝',
    color: '#14B8A6',
    tagline: 'Hook → Who → Proof → Close: the 30-second intro',
    whenToUse: [
      '"Tell me about yourself" / "So, what do you do?"',
      'Networking events and first meetings',
      'The intro slide of any personal pitch',
    ],
    steps: [
      { label: '🪝', short: 'Hook', detail: 'One line that makes them curious — a result, a mission, a spiky belief.' },
      { label: '👤', short: 'Who', detail: 'Who you are and what you actually do, in plain words.' },
      { label: '📈', short: 'Proof', detail: 'One concrete achievement with a number.' },
      { label: '🎯', short: 'Close', detail: 'Why you\'re here / what you want next. End looking forward, not trailing off.' },
    ],
    example:
      'Hook: "I turn scrolling into buying."\nWho: "I\'m a growth marketer specializing in AI-assisted campaigns."\nProof: "Last year I tripled a D2C brand\'s Instagram-driven revenue."\nClose: "Now I\'m looking to do that at scale for an AI product."',
    mistakes: [
      'Starting with your job title (the least interesting fact about you)',
      'A biography instead of a pitch — nobody needs your chronology',
      'No close, so the listener doesn\'t know what to do with you',
    ],
    drillSeconds: [25, 50],
    drillPrompts: [
      (p) => `Hook→Who→Proof→Close: introduce yourself to a hiring manager for a senior role in ${p.industry}.`,
      () => 'Hook→Who→Proof→Close: introduce yourself at a conference mixer full of AI founders.',
      (p) => `Hook→Who→Proof→Close: 30-second intro in a client kickoff call, as the ${p.role}.`,
      () => 'Hook→Who→Proof→Close: introduce yourself to someone you admire — in an actual elevator.',
    ],
  },
]

export function methodById(id: string | undefined): SpeakingMethod | undefined {
  return id ? METHODS.find((m) => m.id === id) : undefined
}

/** Situation → method decision guide, shown in the Learn tab */
export const CHEAT_SHEET: { situation: string; methodId: string }[] = [
  { situation: '"Tell me about a time when…"', methodId: 'star' },
  { situation: '"What do you think about…?" / defend a stance', methodId: 'prep' },
  { situation: 'Senior exec asks for a recommendation', methodId: 'pyramid' },
  { situation: 'Status update, results report, or debrief', methodId: 'wsw' },
  { situation: 'Persuading a room / making a memorable case', methodId: 'three' },
  { situation: 'Opening a presentation or pitch', methodId: 'scqa' },
  { situation: '"Tell me about yourself" / networking intro', methodId: 'hook' },
]

/** Ad-hoc, repeatable practice lesson for a method (launched from Learn tab) */
export function methodDrillLesson(m: SpeakingMethod): Lesson {
  return {
    id: `drill-${m.id}`,
    unitId: 'drill',
    title: `${m.name} Drill`,
    emoji: m.emoji,
    minSeconds: m.drillSeconds[0],
    maxSeconds: m.drillSeconds[1],
    prepSeconds: 12,
    promptKind: m.id === 'star' ? 'story' : m.id === 'hook' ? 'pitch' : 'opinion',
    passScore: 65,
    xp: 25,
    methodId: m.id,
  }
}
