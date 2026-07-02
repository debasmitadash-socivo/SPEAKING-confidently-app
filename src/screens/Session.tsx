import { useEffect, useRef, useState } from 'react'
import { Lesson, Prompt, SessionRecord, UserProfile } from '../lib/types'
import { AudioSampler } from '../lib/audio'
import { SpeechEngine, speechSupported } from '../lib/speech'
import { analyzeSpeech, blendCoachScores, computeScores } from '../lib/analysis'
import { anyProviderConfigured, getCoachFeedback } from '../lib/coach'
import { recordSession, xpForSession } from '../lib/gamification'
import { methodById } from '../lib/methods'
import { store } from '../lib/storage'

type Phase = 'ready' | 'prep' | 'recording' | 'judging'

export default function Session({
  profile,
  lesson,
  prompt,
  wasAmbush,
  onDone,
  onCancel,
}: {
  profile: UserProfile
  lesson: Lesson
  prompt: Prompt
  wasAmbush: boolean
  onDone: (s: SessionRecord) => void
  onCancel: () => void
}) {
  const [phase, setPhase] = useState<Phase>('ready')
  const [prepLeft, setPrepLeft] = useState(lesson.prepSeconds)
  const [elapsed, setElapsed] = useState(0)
  const [liveText, setLiveText] = useState('')
  const [levels, setLevels] = useState<number[]>(Array(14).fill(0.05))
  const [judgeNote, setJudgeNote] = useState('Coach Rio is listening back…')

  const sampler = useRef<AudioSampler | null>(null)
  const speech = useRef<SpeechEngine | null>(null)
  const startedAt = useRef(0)
  const stopped = useRef(false)

  const hardCapSec = Math.round(lesson.maxSeconds * 1.15) + 3
  const canStop = elapsed >= Math.max(3, lesson.minSeconds * 0.4)
  const method = methodById(prompt.methodId)

  // prep countdown → auto-start recording
  useEffect(() => {
    if (phase !== 'prep') return
    if (prepLeft <= 0) {
      startRecording()
      return
    }
    const t = setTimeout(() => setPrepLeft((p) => p - 1), 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, prepLeft])

  // recording timer + auto-stop at hard cap
  useEffect(() => {
    if (phase !== 'recording') return
    const t = setInterval(() => {
      const e = (performance.now() - startedAt.current) / 1000
      setElapsed(e)
      if (e >= hardCapSec) stopRecording()
    }, 200)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // live mic visualizer
  useEffect(() => {
    if (phase !== 'recording') return
    let raf = 0
    const tick = () => {
      const lv = sampler.current?.currentLevel() ?? 0
      setLevels((prev) => [...prev.slice(1), Math.max(0.05, lv)])
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase])

  // cleanup on unmount
  useEffect(
    () => () => {
      sampler.current?.stop()
      speech.current?.stop()
    },
    [],
  )

  async function startRecording() {
    stopped.current = false
    sampler.current = new AudioSampler()
    await sampler.current.start() // ok if it fails; metrics degrade gracefully
    speech.current = new SpeechEngine()
    speech.current.onUpdate = (c) => setLiveText((c.finalText + ' ' + c.interimText).trim())
    speech.current.start()
    startedAt.current = performance.now()
    setElapsed(0)
    setPhase('recording')
  }

  async function stopRecording() {
    if (stopped.current) return
    stopped.current = true
    const durationSec = (performance.now() - startedAt.current) / 1000
    const transcript = speech.current?.stop() ?? ''
    const frames = sampler.current?.stop() ?? []
    setPhase('judging')

    const metrics = analyzeSpeech(transcript, frames, durationSec, prompt)
    let scores = computeScores(metrics, lesson)

    let feedback = null
    if (metrics.wordCount >= 5 && anyProviderConfigured(store.getSettings())) {
      setJudgeNote('Coach Rio is judging your answer…')
      try {
        feedback = await Promise.race([
          getCoachFeedback(profile, prompt, transcript, metrics),
          new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 30000)),
        ])
        scores = blendCoachScores(scores, feedback.contentScore, feedback.grammarScore, feedback.careerTermScore)
      } catch (e) {
        console.warn('coach feedback unavailable', e)
      }
    }

    const passed = scores.overall >= lesson.passScore && metrics.wordCount >= 5
    const xpEarned = metrics.wordCount >= 5 ? xpForSession(scores, lesson.xp, wasAmbush) : 0
    const session: SessionRecord = {
      id: `s-${Date.now()}`,
      lessonId: lesson.id,
      promptText: prompt.text,
      promptKind: prompt.kind,
      transcript,
      metrics,
      scores,
      feedback,
      xpEarned,
      passed,
      wasAmbush,
      at: Date.now(),
    }
    recordSession(session)
    onDone(session)
  }

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const inTargetZone = elapsed >= lesson.minSeconds && elapsed <= lesson.maxSeconds

  return (
    <div className="screen" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="topbar">
        <button className="btn ghost" style={{ padding: '8px 14px' }} onClick={onCancel} disabled={phase === 'judging'}>
          ✕
        </button>
        <span className="stat-chip">
          {lesson.emoji} {lesson.title} · target {lesson.minSeconds}–{lesson.maxSeconds}s
        </span>
      </div>

      <div className="prompt-card" style={{ whiteSpace: 'pre-line' }}>{prompt.text}</div>
      {method ? (
        <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {method.steps.map((s, i) => (
            <span
              key={i}
              style={{
                padding: '5px 10px', borderRadius: 999, background: method.color, color: '#fff',
                fontWeight: 800, fontSize: 12.5,
              }}
            >
              {s.label} {s.short}
            </span>
          ))}
        </div>
      ) : (
        <p style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-soft)', margin: '12px 2px 0' }}>
          💡 {prompt.coachHint}
        </p>
      )}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18, paddingTop: 10 }}>
        {phase === 'ready' && (
          <>
            {!speechSupported() && (
              <div className="card" style={{ borderColor: 'var(--amber)' }}>
                ⚠️ Speech recognition isn't available in this browser. On iPhone, use <b>Safari</b> and make sure
                Settings → Siri &amp; Search → dictation is enabled. You can still record — you'll get audio-only metrics.
              </div>
            )}
            <button
              className="btn big full green"
              onClick={() => {
                if (lesson.prepSeconds > 0) setPhase('prep')
                else startRecording()
              }}
            >
              🎤 I'm ready — start
            </button>
            <p style={{ textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 700, fontSize: 14 }}>
              You'll get {lesson.prepSeconds}s to think, then the mic goes live.
            </p>
          </>
        )}

        {phase === 'prep' && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 800, color: 'var(--ink-soft)' }}>Think. Structure. Breathe.</p>
            <div className="session-timer" style={{ color: 'var(--amber)' }}>{prepLeft}</div>
            <button className="btn teal" onClick={() => setPrepLeft(0)}>Skip — I'm ready</button>
          </div>
        )}

        {phase === 'recording' && (
          <>
            <div style={{ textAlign: 'center' }}>
              <div className="session-timer" style={{ color: inTargetZone ? 'var(--green)' : elapsed > lesson.maxSeconds ? 'var(--coral)' : 'var(--ink)' }}>
                {fmt(elapsed)}
              </div>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink-soft)' }}>
                <span className="rec-dot" />
                {elapsed < lesson.minSeconds
                  ? `keep going — ${Math.ceil(lesson.minSeconds - elapsed)}s to minimum`
                  : elapsed <= lesson.maxSeconds
                    ? 'in the zone — land your ending'
                    : `wrap it up! auto-stop in ${Math.max(0, Math.ceil(hardCapSec - elapsed))}s`}
              </div>
            </div>
            <div className="mic-meter">
              {levels.map((l, i) => (
                <span key={i} style={{ height: `${8 + l * 48}px`, opacity: 0.35 + l * 0.65 }} />
              ))}
            </div>
            <div className="card transcript-live">{liveText || <i>listening…</i>}</div>
            <button className="btn big full coral" onClick={stopRecording} disabled={!canStop}>
              ⏹ Done speaking
            </button>
          </>
        )}

        {phase === 'judging' && (
          <div style={{ textAlign: 'center' }}>
            <div className="mascot" style={{ fontSize: 72 }}>🦜</div>
            <h2 style={{ margin: '14px 0 8px' }}>
              <span className="spin">⏳</span> {judgeNote}
            </h2>
            <p style={{ color: 'var(--ink-soft)', fontWeight: 700 }}>Measuring pace, pauses, fillers, tone…</p>
          </div>
        )}
      </div>
    </div>
  )
}
