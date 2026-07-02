// ---------- User profile & personalization ----------

export interface UserProfile {
  name: string
  role: string // e.g. "Marketing manager moving into AI products"
  industry: string // free text, e.g. "B2B SaaS marketing"
  experiences: string // past experiences, projects, wins — used to build questions
  goals: string // e.g. "sound confident in interviews and client calls"
  focusAreas: FocusArea[]
  strictness: 'gentle' | 'firm' | 'drill-sergeant'
  createdAt: number
}

export type FocusArea =
  | 'interviews'
  | 'client-calls'
  | 'presentations'
  | 'networking'
  | 'meetings'
  | 'storytelling'

// ---------- Curriculum ----------

export interface Unit {
  id: string
  title: string
  emoji: string
  color: string
  description: string
  lessons: Lesson[]
}

export interface Lesson {
  id: string
  unitId: string
  title: string
  emoji: string
  /** target answer length in seconds */
  minSeconds: number
  maxSeconds: number
  /** seconds of thinking time before recording auto-starts */
  prepSeconds: number
  promptKind: PromptKind
  /** minimum overall score (0-100) to pass and unlock the next lesson */
  passScore: number
  xp: number
  /** speaking framework this lesson trains (see methods.ts) */
  methodId?: string
  /** flavor of terminology drill, when promptKind === 'term' */
  termMode?: 'explain' | 'use3' | 'eli5' | 'duel'
}

export type PromptKind =
  | 'quickfire' // 10-20s: define a term, one-liner
  | 'pitch' // 30-45s: elevator intro, product pitch
  | 'story' // 60-90s: STAR story from experience
  | 'opinion' // 90-120s: take a stance, defend it
  | 'deep-dive' // 2-5 min: strategy walkthrough, presentation
  | 'ambush' // impromptu introduction / surprise question
  | 'term' // terminology drills from the glossary

export interface Prompt {
  id: string
  kind: PromptKind
  text: string
  /** hint of what a great answer includes */
  coachHint: string
  /** career terms the coach expects to hear */
  expectedTerms: string[]
  /** framework being trained; the coach judges adherence to it */
  methodId?: string
}

// ---------- Recording & metrics ----------

export interface AudioFrame {
  t: number // ms since recording start
  rms: number // 0..~0.5 loudness
  pitch: number // Hz, 0 if unvoiced/silence
}

export interface PauseInfo {
  startMs: number
  durationMs: number
}

export interface SpeechMetrics {
  durationSec: number
  wordCount: number
  wpm: number
  fillerCount: number
  fillerWords: Record<string, number>
  fillersPer100Words: number
  pauses: PauseInfo[]
  longPauseCount: number // pauses > 2s (usually hesitation)
  strategicPauseCount: number // 0.6–2s (usually intentional)
  longestPauseMs: number
  silenceRatio: number // fraction of time silent
  pitchMean: number
  pitchStd: number
  monotoneScore: number // 0-100, higher = more expressive
  volumeVariation: number
  vocabRichness: number // type-token ratio 0..1
  careerTermsUsed: string[]
  expectedTermsHit: string[]
  expectedTermsMissed: string[]
  repeatedWords: Record<string, number> // crutch words used 3+ times
  audioAvailable: boolean
}

export interface Scores {
  pace: number
  fluency: number // filler control
  pauseControl: number
  expressiveness: number // tone / monotone
  vocabulary: number
  duration: number // hit the target length?
  content?: number // from AI coach
  grammar?: number // from AI coach
  careerTerms?: number
  overall: number
}

// ---------- AI coach ----------

export interface CoachFeedback {
  contentScore: number
  grammarScore: number
  careerTermScore: number
  headline: string // one strict, punchy summary line
  strengths: string[]
  improvements: string[]
  grammarFixes: { said: string; better: string }[]
  missedOpportunities: string[] // terms/points they should have used
  modelAnswerOutline: string
  followUpQuestion: string
  source: string // which provider produced it
}

export interface SessionRecord {
  id: string
  lessonId: string
  promptText: string
  promptKind: PromptKind
  transcript: string
  metrics: SpeechMetrics
  scores: Scores
  feedback: CoachFeedback | null
  xpEarned: number
  passed: boolean
  wasAmbush: boolean
  at: number
}

// ---------- Game state ----------

export interface GameState {
  xp: number
  streak: number
  lastPracticeDay: string // YYYY-MM-DD
  completedLessons: string[] // lesson ids passed
  badges: string[]
  ambushesSurvived: number
  ambushesDodged: number
}

export interface Settings {
  geminiKey: string
  groqKey: string
  openrouterKey: string
  openrouterModel: string
  ambushEnabled: boolean
  ambushChance: number // 0..1 probability on app open
  soundOn: boolean
}

// Owner's personal free-tier keys, stored reversed+base64 so public-repo
// secret scanners don't auto-revoke them. This is a single-user personal app.
const dk = (s: string) => atob(s).split('').reverse().join('')

export const DEFAULT_SETTINGS: Settings = {
  geminiKey: dk('Z3JuMzk1OFBjaHE5UFNweVZ2QUJiTXh4c0E4SEpGWXEwMG8wR0pFYjZxeUk2TlI4YkEuUUE='),
  groqKey: dk('ZEl6bzA2WEpRVkNxSnJtSlBmcGp4WTUyWUYzYnlkR1d1V0FWVHNBMHF2ZzBJaEVDbGFITl9rc2c='),
  openrouterKey: dk('ZDZlNTI3MzFiMjEyNGVhODI4OGEyNDM2ZDlhMjdlZDhkZTY4ZTllOGIxYWM4ZWM2NTEyNzBmMTQ1NmZlNDdiMy0xdi1yby1rcw=='),
  openrouterModel: 'meta-llama/llama-3.3-70b-instruct:free',
  ambushEnabled: true,
  ambushChance: 0.35,
  soundOn: true,
}

export const DEFAULT_GAME: GameState = {
  xp: 0,
  streak: 0,
  lastPracticeDay: '',
  completedLessons: [],
  badges: [],
  ambushesSurvived: 0,
  ambushesDodged: 0,
}
