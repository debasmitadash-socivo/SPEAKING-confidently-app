import { CoachFeedback, Prompt, SessionRecord, Settings, SpeechMetrics, UserProfile } from './types'
import { methodById } from './methods'
import { store } from './storage'

/**
 * The AI coach. Tries free providers in order until one answers:
 *   1. Google Gemini (free tier)  2. Groq (free tier)  3. OpenRouter (free models)
 * All calls go straight from the browser — no backend, keys stay on-device.
 */

interface Provider {
  name: string
  hasKey: (s: Settings) => boolean
  call: (s: Settings, system: string, user: string) => Promise<string>
}

const PROVIDERS: Provider[] = [
  {
    name: 'Gemini',
    hasKey: (s) => !!s.geminiKey,
    call: async (s, system, user) => {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(s.geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text: user }] }],
            generationConfig: { temperature: 0.6, maxOutputTokens: 2000 },
          }),
        },
      )
      if (!res.ok) throw new Error(`Gemini ${res.status}`)
      const data = await res.json()
      const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') || ''
      if (!text) throw new Error('Gemini empty response')
      return text
    },
  },
  {
    name: 'Groq',
    hasKey: (s) => !!s.groqKey,
    call: async (s, system, user) => {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.groqKey}` },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.6,
          max_tokens: 2000,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
        }),
      })
      if (!res.ok) throw new Error(`Groq ${res.status}`)
      const data = await res.json()
      const text = data?.choices?.[0]?.message?.content || ''
      if (!text) throw new Error('Groq empty response')
      return text
    },
  },
  {
    name: 'OpenRouter',
    hasKey: (s) => !!s.openrouterKey,
    call: async (s, system, user) => {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.openrouterKey}` },
        body: JSON.stringify({
          model: s.openrouterModel || 'meta-llama/llama-3.3-70b-instruct:free',
          temperature: 0.6,
          max_tokens: 2000,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
        }),
      })
      if (!res.ok) throw new Error(`OpenRouter ${res.status}`)
      const data = await res.json()
      const text = data?.choices?.[0]?.message?.content || ''
      if (!text) throw new Error('OpenRouter empty response')
      return text
    },
  },
]

export function anyProviderConfigured(s: Settings): boolean {
  return PROVIDERS.some((p) => p.hasKey(s))
}

async function askLLM(system: string, user: string): Promise<{ text: string; source: string }> {
  const s = store.getSettings()
  const errors: string[] = []
  for (const p of PROVIDERS) {
    if (!p.hasKey(s)) continue
    try {
      const text = await p.call(s, system, user)
      return { text, source: p.name }
    } catch (e: any) {
      errors.push(`${p.name}: ${e?.message || e}`)
    }
  }
  throw new Error(errors.length ? errors.join(' | ') : 'No API keys configured')
}

function extractJson(text: string): any {
  // models love to wrap JSON in ``` fences or add commentary — dig it out
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const candidate = fenced ? fenced[1] : text
  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON in response')
  return JSON.parse(candidate.slice(start, end + 1))
}

const STRICTNESS_VOICE: Record<string, string> = {
  gentle: 'Encouraging but honest. Sandwich criticism between genuine positives.',
  firm: 'Direct and professional, like a good manager. No sugar-coating, no cruelty.',
  'drill-sergeant':
    'Blunt and demanding, like a tough executive coach who refuses to accept mediocrity. Short punchy sentences. Call out every weakness by name. Still constructive — never insulting the person, only the performance.',
}

function methodBrief(prompt: Prompt): string {
  const m = methodById(prompt.methodId)
  if (!m) return ''
  return `\nMETHOD BEING TRAINED: ${m.name} (${m.steps.map((s) => s.short).join(' → ')}).
This lesson teaches that framework. In contentScore and improvements, explicitly judge how well the answer followed ${m.name}: name any step they skipped, rushed, or did out of order, and quote where each step should have appeared. The modelAnswerOutline must follow ${m.name} step by step.`
}

function recentWeaknesses(): string {
  const sessions = store.getSessions().slice(0, 8)
  if (!sessions.length) return 'First session — no history yet.'
  const fillerTotals: Record<string, number> = {}
  let lowScores: string[] = []
  for (const s of sessions) {
    for (const [w, n] of Object.entries(s.metrics.fillerWords)) fillerTotals[w] = (fillerTotals[w] || 0) + n
    const sc = s.scores
    const dims: [string, number][] = [
      ['pace', sc.pace], ['fluency', sc.fluency], ['pause control', sc.pauseControl],
      ['expressiveness', sc.expressiveness], ['vocabulary', sc.vocabulary],
    ]
    dims.filter(([, v]) => v < 55).forEach(([k]) => lowScores.push(k))
  }
  const topFillers = Object.entries(fillerTotals).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([w, n]) => `"${w}" ×${n}`).join(', ')
  const weakDims = [...new Set(lowScores)].join(', ')
  return `Across their recent sessions: top filler words: ${topFillers || 'none notable'}. Recurring weak dimensions: ${weakDims || 'none'}.`
}

export async function getCoachFeedback(
  profile: UserProfile,
  prompt: Prompt,
  transcript: string,
  metrics: SpeechMetrics,
): Promise<CoachFeedback> {
  const system = `You are "Coach Rio", a strict but fair executive speaking coach inside a gamified practice app. You coach a professional on spoken communication for their career (marketing + AI industry). Voice: ${STRICTNESS_VOICE[profile.strictness]}
You are given a speech-to-text transcript, so ignore missing punctuation/capitalization — judge the SPOKEN language: content, structure, word choice, grammar of the spoken sentences, and correct use of marketing/AI terminology.
Respond with ONLY valid JSON matching exactly:
{
  "contentScore": 0-100,        // did they actually answer the prompt well, with structure and substance
  "grammarScore": 0-100,        // spoken grammar and sentence construction
  "careerTermScore": 0-100,     // correct, natural use of professional marketing/AI terminology
  "headline": "one punchy summary line in your coach voice",
  "strengths": ["2-3 specific things they did well, quote their words"],
  "improvements": ["2-4 specific, actionable fixes, most important first"],
  "grammarFixes": [{"said": "their exact words", "better": "the corrected phrasing"}],
  "missedOpportunities": ["terms or points they should have used given the prompt"],
  "modelAnswerOutline": "a 3-5 bullet outline (as one string, use \\n) of a top-tier answer to this exact prompt, personalized to their background",
  "followUpQuestion": "one tough follow-up question an interviewer would ask next"
}`

  const user = `SPEAKER PROFILE
Name: ${profile.name}
Role: ${profile.role}
Industry: ${profile.industry}
Background & experiences: ${profile.experiences}
Goals: ${profile.goals}
${recentWeaknesses()}

PROMPT THEY WERE GIVEN (${prompt.kind}, target ${Math.round(metrics.durationSec)}s spoken):
"${prompt.text}"
${methodBrief(prompt)}

MEASURED DELIVERY METRICS (from on-device audio analysis):
- ${metrics.wordCount} words in ${Math.round(metrics.durationSec)}s (${metrics.wpm} wpm)
- Filler words: ${metrics.fillerCount} (${JSON.stringify(metrics.fillerWords)})
- Hesitation pauses >2s: ${metrics.longPauseCount}; longest ${Math.round(metrics.longestPauseMs / 100) / 10}s
- Monotone/expressiveness score: ${metrics.monotoneScore}/100
- Career terms detected: ${metrics.careerTermsUsed.join(', ') || 'none'}
- Crutch words repeated 4+ times: ${JSON.stringify(metrics.repeatedWords)}

TRANSCRIPT:
"${transcript}"

Judge this answer. Return ONLY the JSON.`

  const { text, source } = await askLLM(system, user)
  const j = extractJson(text)
  return {
    contentScore: num(j.contentScore),
    grammarScore: num(j.grammarScore),
    careerTermScore: num(j.careerTermScore),
    headline: str(j.headline, 'Feedback ready.'),
    strengths: arr(j.strengths),
    improvements: arr(j.improvements),
    grammarFixes: Array.isArray(j.grammarFixes)
      ? j.grammarFixes.filter((g: any) => g && g.said && g.better).map((g: any) => ({ said: String(g.said), better: String(g.better) }))
      : [],
    missedOpportunities: arr(j.missedOpportunities),
    modelAnswerOutline: str(j.modelAnswerOutline, ''),
    followUpQuestion: str(j.followUpQuestion, ''),
    source,
  }
}

/** Generate a personalized question bank from the profile; cached locally. */
export async function refreshPromptBank(profile: UserProfile): Promise<boolean> {
  const system = `You write speaking-practice prompts for a gamified app. The user practices career communication (marketing + AI). Respond with ONLY valid JSON.`
  const user = `USER PROFILE
Role: ${profile.role}
Industry: ${profile.industry}
Background & experiences: ${profile.experiences}
Goals: ${profile.goals}
Focus areas: ${profile.focusAreas.join(', ')}

Write personalized spoken-answer prompts that reference their actual background and goals where natural. Mix marketing and AI topics. Make them feel like real interview / meeting / networking moments.
Return JSON exactly:
{
  "quickfire": ["6 prompts answerable in 10-20 seconds"],
  "pitch": ["5 prompts for 30-45 second answers"],
  "story": ["5 behavioral prompts for 60-90 second STAR answers"],
  "opinion": ["5 debate/stance prompts for ~2 minute answers"],
  "deep-dive": ["5 presentation/strategy prompts for 2-5 minute answers"],
  "ambush": ["5 surprise 'introduce yourself / defend yourself right now' prompts, each starting with 'AMBUSH!'"]
}`
  try {
    const { text } = await askLLM(system, user)
    const j = extractJson(text)
    const cache: Record<string, string[]> = {}
    for (const k of ['quickfire', 'pitch', 'story', 'opinion', 'deep-dive', 'ambush']) {
      if (Array.isArray(j[k])) cache[k] = j[k].map(String).filter(Boolean)
    }
    if (Object.keys(cache).length) {
      store.setPromptCache(cache)
      return true
    }
    return false
  } catch (e) {
    console.warn('prompt bank refresh failed', e)
    return false
  }
}

function num(x: any): number {
  const n = Number(x)
  return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : 50
}
function str(x: any, fb: string): string {
  return typeof x === 'string' && x.trim() ? x : fb
}
function arr(x: any): string[] {
  return Array.isArray(x) ? x.map(String).filter(Boolean) : []
}
