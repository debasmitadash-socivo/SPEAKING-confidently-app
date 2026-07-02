import { AudioFrame, Lesson, Prompt, Scores, SpeechMetrics } from './types'
import { AI_TERMS, COMMON_WORDS, FILLER_WORDS, MARKETING_TERMS } from './terms'

const SILENCE_RMS = 0.012
const PAUSE_MIN_MS = 600
const LONG_PAUSE_MS = 2000

export function analyzeSpeech(
  transcript: string,
  frames: AudioFrame[],
  durationSec: number,
  prompt: Prompt,
): SpeechMetrics {
  const norm = ' ' + transcript.toLowerCase().replace(/[^a-z0-9'\- ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '
  const words = norm.trim().split(/\s+/).filter(Boolean)
  const wordCount = words.length

  // ---- fillers (count phrase occurrences in normalized text) ----
  const fillerWords: Record<string, number> = {}
  let fillerCount = 0
  for (const f of FILLER_WORDS) {
    const n = countOccurrences(norm, f)
    if (n > 0) {
      fillerWords[f] = n
      fillerCount += n
    }
  }

  // ---- pauses & silence from audio frames ----
  const pauses: { startMs: number; durationMs: number }[] = []
  let silenceMs = 0
  let speechMs = 0
  const audioAvailable = frames.length > 10
  if (audioAvailable) {
    let pauseStart = -1
    // skip lead-in silence before the first speech
    let firstSpeech = frames.findIndex((f) => f.rms > SILENCE_RMS)
    if (firstSpeech < 0) firstSpeech = 0
    for (let i = firstSpeech; i < frames.length; i++) {
      const f = frames[i]
      const dt = i > 0 ? f.t - frames[i - 1].t : 50
      if (f.rms <= SILENCE_RMS) {
        silenceMs += dt
        if (pauseStart < 0) pauseStart = f.t
      } else {
        speechMs += dt
        if (pauseStart >= 0) {
          const dur = f.t - pauseStart
          if (dur >= PAUSE_MIN_MS) pauses.push({ startMs: pauseStart, durationMs: dur })
          pauseStart = -1
        }
      }
    }
  }
  const longPauses = pauses.filter((p) => p.durationMs > LONG_PAUSE_MS)
  const strategicPauses = pauses.filter((p) => p.durationMs <= LONG_PAUSE_MS)

  // ---- pitch / tone ----
  const voiced = frames.filter((f) => f.pitch > 0)
  const pitchMean = voiced.length ? avg(voiced.map((f) => f.pitch)) : 0
  const pitchStd = voiced.length > 5 ? std(voiced.map((f) => f.pitch)) : 0
  // 12+ Hz of std-dev reads as expressive; under ~5 Hz reads as flat
  const monotoneScore = voiced.length > 5 ? clamp(((pitchStd - 4) / 20) * 100, 5, 100) : 50

  // ---- volume dynamics ----
  const loud = frames.filter((f) => f.rms > SILENCE_RMS).map((f) => f.rms)
  const volumeVariation = loud.length > 5 ? std(loud) / (avg(loud) || 1) : 0.3

  // ---- vocabulary ----
  const unique = new Set(words)
  const vocabRichness = wordCount ? unique.size / wordCount : 0

  const repeatedWords: Record<string, number> = {}
  const counts: Record<string, number> = {}
  for (const w of words) {
    if (COMMON_WORDS.has(w) || w.length < 3) continue
    counts[w] = (counts[w] || 0) + 1
  }
  for (const [w, n] of Object.entries(counts)) if (n >= 4) repeatedWords[w] = n

  // ---- career terminology ----
  const allTerms = [...new Set([...MARKETING_TERMS, ...AI_TERMS])]
  const careerTermsUsed = allTerms.filter((t) => countOccurrences(norm, t) > 0)
  const expected = prompt.expectedTerms.map((t) => t.toLowerCase())
  const expectedTermsHit = expected.filter((t) => countOccurrences(norm, t) > 0)
  const expectedTermsMissed = expected.filter((t) => !expectedTermsHit.includes(t))

  const speakingMinutes = Math.max(durationSec - silenceMs / 1000, 1) / 60

  return {
    durationSec,
    wordCount,
    wpm: Math.round(wordCount / Math.max(speakingMinutes, 0.05)),
    fillerCount,
    fillerWords,
    fillersPer100Words: wordCount ? (fillerCount / wordCount) * 100 : 0,
    pauses,
    longPauseCount: longPauses.length,
    strategicPauseCount: strategicPauses.length,
    longestPauseMs: pauses.length ? Math.max(...pauses.map((p) => p.durationMs)) : 0,
    silenceRatio: audioAvailable && speechMs + silenceMs > 0 ? silenceMs / (speechMs + silenceMs) : 0,
    pitchMean: Math.round(pitchMean),
    pitchStd: Math.round(pitchStd * 10) / 10,
    monotoneScore: Math.round(monotoneScore),
    volumeVariation: Math.round(volumeVariation * 100) / 100,
    vocabRichness: Math.round(vocabRichness * 100) / 100,
    careerTermsUsed,
    expectedTermsHit,
    expectedTermsMissed,
    repeatedWords,
    audioAvailable,
  }
}

export function computeScores(m: SpeechMetrics, lesson: Lesson): Scores {
  // pace: sweet spot 120–160 wpm
  const pace = m.wordCount < 5 ? 0 : bell(m.wpm, 140, 45)

  // fluency: 0 fillers per 100 words = 100; 10+ = harsh
  const fluency = m.wordCount < 5 ? 0 : clamp(100 - m.fillersPer100Words * 9, 0, 100)

  // pause control: strategic pauses are good, long hesitations are not
  let pauseControl = 75
  if (m.audioAvailable) {
    const perMin = m.durationSec > 0 ? (m.longPauseCount / m.durationSec) * 60 : 0
    pauseControl = clamp(
      100 - perMin * 22 - Math.max(0, m.silenceRatio - 0.25) * 120 + Math.min(m.strategicPauseCount, 4) * 3,
      0,
      100,
    )
  }

  const expressiveness = m.audioAvailable ? m.monotoneScore : 60

  // vocabulary: richness + career-term usage
  const termBonus = Math.min(m.careerTermsUsed.length * 7, 35)
  const vocabulary = clamp(m.vocabRichness * 110 + termBonus, 0, 100)

  // duration adherence
  let duration = 100
  if (m.durationSec < lesson.minSeconds) {
    duration = clamp((m.durationSec / lesson.minSeconds) * 100, 0, 100)
  } else if (m.durationSec > lesson.maxSeconds * 1.25) {
    duration = 70
  }

  const overall = Math.round(
    pace * 0.15 + fluency * 0.25 + pauseControl * 0.15 + expressiveness * 0.15 + vocabulary * 0.15 + duration * 0.15,
  )

  return {
    pace: Math.round(pace),
    fluency: Math.round(fluency),
    pauseControl: Math.round(pauseControl),
    expressiveness: Math.round(expressiveness),
    vocabulary: Math.round(vocabulary),
    duration: Math.round(duration),
    overall,
  }
}

/** blend AI coach scores into the composite once feedback arrives */
export function blendCoachScores(s: Scores, content: number, grammar: number, careerTerms: number): Scores {
  const overall = Math.round(s.overall * 0.55 + content * 0.2 + grammar * 0.15 + careerTerms * 0.1)
  return { ...s, content, grammar, careerTerms, overall }
}

function countOccurrences(haystack: string, phrase: string): number {
  const p = ` ${phrase.toLowerCase()} `
  let n = 0
  let i = haystack.indexOf(p)
  while (i !== -1) {
    n++
    i = haystack.indexOf(p, i + 1)
  }
  return n
}

function avg(a: number[]) {
  return a.reduce((x, y) => x + y, 0) / a.length
}
function std(a: number[]) {
  const m = avg(a)
  return Math.sqrt(avg(a.map((x) => (x - m) ** 2)))
}
function clamp(x: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, x))
}
/** score that peaks at `ideal` and falls off with distance / width */
function bell(x: number, ideal: number, width: number) {
  return clamp(100 - (Math.abs(x - ideal) / width) * 60, 0, 100)
}
