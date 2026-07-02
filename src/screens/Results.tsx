import { SessionRecord } from '../lib/types'
import { lessonById } from '../lib/curriculum'

const DIM_LABELS: [key: string, label: string, emoji: string][] = [
  ['pace', 'Pace', '🏃'],
  ['fluency', 'Filler control', '🧹'],
  ['pauseControl', 'Pause control', '⏸'],
  ['expressiveness', 'Expressiveness', '🎭'],
  ['vocabulary', 'Vocabulary', '📖'],
  ['duration', 'Length', '⏱'],
  ['content', 'Content (AI)', '🧠'],
  ['grammar', 'Grammar (AI)', '✍️'],
  ['careerTerms', 'Career terms (AI)', '💼'],
]

function scoreColor(v: number) {
  return v >= 75 ? 'var(--green)' : v >= 55 ? 'var(--amber)' : 'var(--coral)'
}

export default function Results({
  session,
  onRetry,
  onHome,
}: {
  session: SessionRecord
  onRetry: () => void
  onHome: () => void
}) {
  const { metrics: m, scores, feedback } = session
  const lesson = lessonById(session.lessonId)
  const passScore = lesson?.passScore ?? 60
  const tooShort = m.wordCount < 5

  return (
    <div className="screen">
      <div className="score-hero">
        <div style={{ fontSize: 56 }}>{tooShort ? '🤐' : session.passed ? '🎉' : '😤'}</div>
        <div className="score-big" style={{ color: scoreColor(scores.overall) }}>
          {tooShort ? '—' : scores.overall}
        </div>
        <div style={{ fontWeight: 900, fontSize: 18, marginTop: 2 }}>
          {tooShort
            ? "I barely heard you. Again — and this time, speak."
            : session.passed
              ? `PASSED! +${session.xpEarned} XP 💎`
              : `Not yet. You need ${passScore} to pass. +${session.xpEarned} XP for trying.`}
        </div>
        {feedback && (
          <p style={{ marginTop: 10, fontWeight: 800, fontSize: 16, color: 'var(--purple)' }}>
            🦜 "{feedback.headline}"
          </p>
        )}
      </div>

      {/* dimension meters */}
      <div className="card" style={{ marginTop: 14 }}>
        {DIM_LABELS.filter(([k]) => (scores as any)[k] !== undefined).map(([k, label, emoji]) => {
          const v = (scores as any)[k] as number
          return (
            <div key={k} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 13.5 }}>
                <span>{emoji} {label}</span>
                <span style={{ color: scoreColor(v) }}>{v}</span>
              </div>
              <div className="meter" style={{ marginTop: 3 }}>
                <div style={{ width: `${v}%`, background: scoreColor(v) }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* delivery facts */}
      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 16, marginBottom: 8 }}>📊 The numbers</h3>
        <div className="score-grid" style={{ fontSize: 14, fontWeight: 700 }}>
          <div>🗣 {m.wordCount} words · {m.wpm} wpm</div>
          <div>⏱ {Math.round(m.durationSec)}s spoken</div>
          <div>🧹 {m.fillerCount} filler words</div>
          <div>⏸ {m.longPauseCount} long pauses{m.audioAvailable ? '' : '*'}</div>
          <div>🎭 tone variety {m.audioAvailable ? `${m.monotoneScore}/100` : 'n/a*'}</div>
          <div>📖 {m.careerTermsUsed.length} career terms</div>
        </div>
        {!m.audioAvailable && (
          <p style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 8, fontWeight: 600 }}>
            *audio analysis unavailable this session — pause/tone metrics skipped
          </p>
        )}
        {Object.keys(m.fillerWords).length > 0 && (
          <div style={{ marginTop: 10 }}>
            {Object.entries(m.fillerWords).map(([w, n]) => (
              <span key={w} className="pill bad">"{w}" ×{n}</span>
            ))}
          </div>
        )}
        {Object.keys(m.repeatedWords).length > 0 && (
          <div style={{ marginTop: 6 }}>
            {Object.entries(m.repeatedWords).map(([w, n]) => (
              <span key={w} className="pill warn">crutch: "{w}" ×{n}</span>
            ))}
          </div>
        )}
        {m.careerTermsUsed.length > 0 && (
          <div style={{ marginTop: 6 }}>
            {m.careerTermsUsed.slice(0, 8).map((t) => (
              <span key={t} className="pill good">{t}</span>
            ))}
          </div>
        )}
      </div>

      {/* AI coach feedback */}
      {feedback ? (
        <>
          {feedback.strengths.length > 0 && (
            <div className="card" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>💪 What worked</h3>
              {feedback.strengths.map((s, i) => (
                <p key={i} style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.55, marginBottom: 6 }}>• {s}</p>
              ))}
            </div>
          )}
          {feedback.improvements.length > 0 && (
            <div className="card" style={{ marginTop: 12, borderColor: '#fecaca' }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>🎯 Fix these</h3>
              {feedback.improvements.map((s, i) => (
                <p key={i} style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.55, marginBottom: 6 }}>{i + 1}. {s}</p>
              ))}
            </div>
          )}
          {feedback.grammarFixes.length > 0 && (
            <div className="card" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>✍️ Say it better</h3>
              {feedback.grammarFixes.map((g, i) => (
                <div key={i} style={{ fontSize: 14, marginBottom: 8, lineHeight: 1.5 }}>
                  <span style={{ color: 'var(--coral)', fontWeight: 700, textDecoration: 'line-through' }}>{g.said}</span>
                  <br />
                  <span style={{ color: 'var(--green-dark)', fontWeight: 800 }}>→ {g.better}</span>
                </div>
              ))}
            </div>
          )}
          {feedback.missedOpportunities.length > 0 && (
            <div className="card" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>💡 You should have mentioned</h3>
              {feedback.missedOpportunities.map((s, i) => (
                <span key={i} className="pill warn">{s}</span>
              ))}
            </div>
          )}
          {feedback.modelAnswerOutline && (
            <div className="card" style={{ marginTop: 12, background: '#f5edff', borderColor: '#ddd6fe' }}>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>🏆 A top-tier answer looks like</h3>
              <p style={{ fontSize: 14.5, fontWeight: 600, whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                {feedback.modelAnswerOutline}
              </p>
            </div>
          )}
          {feedback.followUpQuestion && (
            <div className="card" style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: 16, marginBottom: 6 }}>😈 They'd ask you next…</h3>
              <p style={{ fontSize: 15, fontWeight: 700, fontStyle: 'italic' }}>"{feedback.followUpQuestion}"</p>
            </div>
          )}
          <p style={{ fontSize: 11.5, color: 'var(--ink-soft)', textAlign: 'center', marginTop: 8, fontWeight: 600 }}>
            AI feedback via {feedback.source} (free tier)
          </p>
        </>
      ) : (
        !tooShort && (
          <div className="card" style={{ marginTop: 12, borderColor: 'var(--amber)' }}>
            <p style={{ fontSize: 14, fontWeight: 700 }}>
              🤖 Want deep coaching on content, grammar &amp; terminology? Add a free API key in ⚙️ Settings —
              Coach Rio will judge every answer.
            </p>
          </div>
        )
      )}

      {/* transcript */}
      {session.transcript && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 16, marginBottom: 6 }}>📝 What I heard</h3>
          <p style={{ fontSize: 14, color: 'var(--ink-soft)', fontWeight: 600, lineHeight: 1.6 }}>{session.transcript}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <button className="btn ghost" style={{ flex: 1 }} onClick={onRetry}>🔁 Retry</button>
        <button className="btn green" style={{ flex: 2 }} onClick={onHome}>
          {session.passed ? 'Continue →' : 'Back to path'}
        </button>
      </div>
    </div>
  )
}
