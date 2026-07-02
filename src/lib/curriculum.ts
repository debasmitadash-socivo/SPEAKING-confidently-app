import { Lesson, Prompt, PromptKind, Unit, UserProfile } from './types'
import { store } from './storage'

export const UNITS: Unit[] = [
  {
    id: 'u1',
    title: 'Warm-Ups',
    emoji: '⚡️',
    color: '#F59E0B',
    description: '10–20 second quick-fire answers. Kill the "um", find your voice.',
    lessons: [
      mkLesson('u1', 1, 'First Words', '🎤', 8, 20, 5, 'quickfire', 50, 20),
      mkLesson('u1', 2, 'Define It', '📖', 10, 25, 5, 'quickfire', 55, 20),
      mkLesson('u1', 3, 'One-Liner Intro', '👋', 10, 25, 5, 'quickfire', 60, 25),
      mkLesson('u1', 4, 'Rapid Takes', '🔥', 12, 25, 4, 'quickfire', 62, 25),
    ],
  },
  {
    id: 'u2',
    title: 'Elevator Pitches',
    emoji: '🛗',
    color: '#10B981',
    description: '30–45 seconds. Structured intros that land: who, what, proof.',
    lessons: [
      mkLesson('u2', 1, 'The Intro', '🤝', 25, 45, 10, 'pitch', 60, 30),
      mkLesson('u2', 2, 'Pitch Your Work', '💼', 25, 50, 10, 'pitch', 62, 30),
      mkLesson('u2', 3, 'Why You?', '🌟', 30, 50, 8, 'pitch', 65, 35),
      mkLesson('u2', 4, 'Pitch Under Pressure', '⏱', 30, 45, 5, 'pitch', 68, 40),
    ],
  },
  {
    id: 'u3',
    title: 'Story Time',
    emoji: '📚',
    color: '#3B82F6',
    description: '60–90 seconds. STAR stories from your real experience.',
    lessons: [
      mkLesson('u3', 1, 'A Win', '🏆', 45, 90, 15, 'story', 62, 40),
      mkLesson('u3', 2, 'A Failure', '🧯', 45, 90, 15, 'story', 65, 40),
      mkLesson('u3', 3, 'A Conflict', '⚔️', 50, 95, 12, 'story', 68, 45),
      mkLesson('u3', 4, 'Prove a Skill', '🧰', 50, 95, 10, 'story', 70, 50),
    ],
  },
  {
    id: 'u4',
    title: 'Hot Takes',
    emoji: '🌶',
    color: '#EC4899',
    description: '90–120 seconds. Take a stance on your industry and defend it.',
    lessons: [
      mkLesson('u4', 1, 'Your Opinion', '🗣', 60, 120, 15, 'opinion', 65, 50),
      mkLesson('u4', 2, 'Defend It', '🛡', 70, 130, 12, 'opinion', 68, 55),
      mkLesson('u4', 3, 'Steelman the Other Side', '🔁', 70, 130, 12, 'opinion', 70, 55),
      mkLesson('u4', 4, 'Live Debate Mode', '🎙', 80, 140, 8, 'opinion', 72, 60),
    ],
  },
  {
    id: 'u5',
    title: 'Deep Dives',
    emoji: '🧠',
    color: '#7C3AED',
    description: '2–5 minutes. Strategy walkthroughs and boss-level presentations.',
    lessons: [
      mkLesson('u5', 1, 'Walk the Strategy', '🗺', 110, 200, 20, 'deep-dive', 65, 70),
      mkLesson('u5', 2, 'Present to Leadership', '📊', 120, 240, 20, 'deep-dive', 68, 80),
      mkLesson('u5', 3, 'Handle the Q&A', '❓', 120, 240, 15, 'deep-dive', 70, 85),
      mkLesson('u5', 4, 'The Keynote', '👑', 180, 300, 20, 'deep-dive', 72, 100),
    ],
  },
]

export const ALL_LESSONS: Lesson[] = UNITS.flatMap((u) => u.lessons)

function mkLesson(
  unitId: string, n: number, title: string, emoji: string,
  minSeconds: number, maxSeconds: number, prepSeconds: number,
  promptKind: PromptKind, passScore: number, xp: number,
): Lesson {
  return { id: `${unitId}-l${n}`, unitId, title, emoji, minSeconds, maxSeconds, prepSeconds, promptKind, passScore, xp }
}

export function lessonById(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id)
}

export function isUnlocked(lesson: Lesson, completed: string[]): boolean {
  const idx = ALL_LESSONS.findIndex((l) => l.id === lesson.id)
  if (idx === 0) return true
  return completed.includes(ALL_LESSONS[idx - 1].id)
}

// ---------------------------------------------------------------------------
// Prompt generation: personalized templates + optional AI-generated bank.
// ---------------------------------------------------------------------------

const QUICK_TERMS = [
  'positioning', 'a value proposition', 'customer acquisition cost', 'a growth loop',
  'retention', 'product-market fit', 'a large language model', 'RAG (retrieval augmented generation)',
  'prompt engineering', 'a conversion funnel', 'attribution', 'personalization at scale',
  'an AI agent', 'hallucination in AI', 'churn', 'brand equity', 'A/B testing', 'fine-tuning',
]

export function generatePrompt(lesson: Lesson, profile: UserProfile, seed?: number): Prompt {
  // Prefer AI-generated personalized questions if the coach has cached some
  const cache = store.getPromptCache()
  const bank = cache[lesson.promptKind]
  const r = seed ?? Math.random()
  if (bank && bank.length > 0 && r < 0.7) {
    const text = bank[Math.floor(Math.random() * bank.length)]
    return { id: `ai-${lesson.id}`, kind: lesson.promptKind, text, coachHint: hintFor(lesson.promptKind), expectedTerms: pickTerms(3) }
  }
  const templates = TEMPLATES[lesson.promptKind]
  const t = templates[Math.floor(Math.random() * templates.length)]
  return {
    id: `tpl-${lesson.id}`,
    kind: lesson.promptKind,
    text: t(profile),
    coachHint: hintFor(lesson.promptKind),
    expectedTerms: pickTerms(3),
  }
}

function pickTerms(n: number): string[] {
  const pool = ['positioning', 'value proposition', 'retention', 'funnel', 'kpi', 'roi',
    'machine learning', 'llm', 'automation', 'personalization', 'segmentation', 'analytics']
  const out: string[] = []
  while (out.length < n) {
    const t = pool[Math.floor(Math.random() * pool.length)]
    if (!out.includes(t)) out.push(t)
  }
  return out
}

type Tpl = (p: UserProfile) => string

const TEMPLATES: Record<PromptKind, Tpl[]> = {
  quickfire: [
    () => `In one or two sentences, explain "${QUICK_TERMS[Math.floor(Math.random() * QUICK_TERMS.length)]}" to a new intern.`,
    (p) => `In one sentence: what do you do as a ${p.role}?`,
    () => `Quick: what's one AI tool you'd recommend to a marketing team, and why?`,
    (p) => `In 15 seconds, name the single biggest challenge in ${p.industry} right now.`,
    () => `Give a one-line answer: what makes a campaign successful?`,
    () => `Fast one: what's the difference between a KPI and a metric?`,
  ],
  pitch: [
    (p) => `You just stepped into an elevator with the head of marketing at your dream company. Introduce yourself as a ${p.role}. 30 seconds. Go.`,
    (p) => `A recruiter says: "Tell me about yourself." Answer for a senior role in ${p.industry}. Keep it tight and confident.`,
    (p) => `Pitch your best piece of work — remember: ${p.experiences ? 'draw on your real experience' : 'use a real example'} — as if the listener will decide your promotion.`,
    () => `You're at a conference networking mixer. Someone asks "so, what do you do?" Answer in a way they'll remember tomorrow.`,
    (p) => `Convince me in 40 seconds why someone with your background should lead an AI initiative in ${p.industry}.`,
  ],
  story: [
    () => `Tell me about a time you turned around an underperforming campaign or project. Use Situation → Task → Action → Result.`,
    () => `Tell me about a time you disagreed with a decision at work. What did you do, and what happened?`,
    (p) => `Describe a real project from your experience as a ${p.role} that you're proud of. Make me feel the stakes, then land the result with numbers.`,
    () => `Tell me about a time you had to learn something completely new — fast. What was your process?`,
    () => `Tell me about a failure. What broke, what did you own, and what changed in how you work?`,
  ],
  opinion: [
    () => `"AI will replace most marketing jobs within 5 years." Agree or disagree — take a clear stance and defend it for 90 seconds.`,
    () => `"Brand marketing is dead; performance marketing is all that matters." Take a side. Defend it.`,
    (p) => `What's one widely-held belief in ${p.industry} that you think is wrong? Make your case.`,
    () => `Should companies disclose when content is AI-generated? Take a stance, give two strong reasons and one counterpoint you reject.`,
    () => `"Personalization has gone too far and now it's just creepy." Your take — with examples.`,
  ],
  'deep-dive': [
    (p) => `You have the room for 3 minutes: walk leadership through how you'd bring AI into the marketing workflow of a company in ${p.industry}. Cover the problem, the plan, the metrics, and the risks.`,
    () => `Present a 90-day go-to-market plan for a new AI-powered product. Structure it: audience, positioning, channels, KPIs.`,
    (p) => `A client's growth has flatlined. Walk me through how you would diagnose it and what you'd try first. Speak as the ${p.role} in the room.`,
    () => `Give a mini-keynote: "What the next 3 years of AI mean for marketers." Open strong, make 3 points, close with a call to action.`,
    () => `Your CEO asks: "Should we build our AI features in-house or buy?" Present a recommendation with trade-offs.`,
  ],
  ambush: [
    (p) => `AMBUSH! A hiring manager for a senior ${p.industry} role just said: "You have 60 seconds — introduce yourself." Cover who you are, your relevant experience, and why you fit. No restarts.`,
    (p) => `AMBUSH! You bump into a VP at a conference who asks: "What have you been working on lately?" Answer as a ${p.role} — specific, confident, 45 seconds.`,
    () => `AMBUSH! Your manager pings you: "The client call started early — give them the project status update." Go, right now.`,
    (p) => `AMBUSH! Panel interview, final round. "Walk us through your background and why you're here." Your goals: ${p.goals || 'a senior role'}. Make it count.`,
    () => `AMBUSH! Someone senior challenges you in a meeting: "Why should we spend budget on this?" Defend your current project. Now.`,
  ],
}

function hintFor(kind: PromptKind): string {
  switch (kind) {
    case 'quickfire': return 'One clean idea, zero fillers, land the ending.'
    case 'pitch': return 'Hook → who you are → proof → why it matters. Confident close.'
    case 'story': return 'STAR structure. Numbers in the result. Own the "I", not "we".'
    case 'opinion': return 'Clear stance in the first sentence. Two reasons. Address one counterpoint.'
    case 'deep-dive': return 'Signpost the structure out loud. Pause between sections. Strong close.'
    case 'ambush': return 'No warm-up allowed. First sentence must be confident.'
  }
}
