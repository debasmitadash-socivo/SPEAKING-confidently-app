import { store } from '../lib/storage'
import { BADGES, playerLevel } from '../lib/gamification'

export default function Stats() {
  const game = store.getGame()
  const sessions = store.getSessions()
  const lvl = playerLevel(game.xp)

  const recent = sessions.slice(0, 14).reverse()
  const avgScore = sessions.length
    ? Math.round(sessions.slice(0, 10).reduce((a, s) => a + s.scores.overall, 0) / Math.min(sessions.length, 10))
    : 0

  // filler trend: first 5 sessions vs last 5
  const chrono = [...sessions].reverse()
  const early = chrono.slice(0, 5)
  const late = chrono.slice(-5)
  const f100 = (arr: typeof sessions) =>
    arr.length ? arr.reduce((a, s) => a + s.metrics.fillersPer100Words, 0) / arr.length : 0
  const fillerDelta = early.length >= 3 && late.length >= 3 ? f100(late) - f100(early) : null

  const totalMinutes = Math.round(sessions.reduce((a, s) => a + s.metrics.durationSec, 0) / 60)

  return (
    <div className="screen">
      <h1 style={{ fontSize: 26, marginBottom: 14 }}>Your progress 📈</h1>

      <div className="score-grid">
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--coral)' }}>🔥 {game.streak}</div>
          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink-soft)' }}>day streak</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--purple)' }}>💎 {game.xp}</div>
          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink-soft)' }}>Lv {lvl.level} · {lvl.title}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--teal)' }}>{avgScore}</div>
          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink-soft)' }}>avg score (last 10)</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 900, color: 'var(--amber)' }}>{totalMinutes}</div>
          <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink-soft)' }}>minutes spoken</div>
        </div>
      </div>

      {fillerDelta !== null && (
        <div className="card" style={{ marginTop: 12 }}>
          <p style={{ fontWeight: 800, fontSize: 15 }}>
            {fillerDelta < -0.5
              ? `🧹 Filler words down ${Math.abs(fillerDelta).toFixed(1)} per 100 words since you started. That's real progress.`
              : fillerDelta > 0.5
                ? `⚠️ Filler words UP ${fillerDelta.toFixed(1)} per 100 words lately. Coach Rio has noticed.`
                : '➡️ Filler usage steady. Push for cleaner sentences.'}
          </p>
        </div>
      )}

      {recent.length > 0 && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>Last {recent.length} sessions</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 110 }}>
            {recent.map((s) => (
              <div key={s.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                <div
                  style={{
                    width: '100%', borderRadius: 5,
                    height: `${Math.max(6, s.scores.overall)}%`,
                    background: s.scores.overall >= 75 ? 'var(--green)' : s.scores.overall >= 55 ? 'var(--amber)' : 'var(--coral)',
                  }}
                  title={`${s.scores.overall}`}
                />
                <span style={{ fontSize: 9 }}>{s.wasAmbush ? '🚨' : ''}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 12 }}>
        <h3 style={{ fontSize: 16, marginBottom: 10 }}>Badges 🏅</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {BADGES.map((b) => {
            const got = game.badges.includes(b.id)
            return (
              <div key={b.id} style={{ textAlign: 'center', opacity: got ? 1 : 0.3 }}>
                <div style={{ fontSize: 34 }}>{b.emoji}</div>
                <div style={{ fontWeight: 800, fontSize: 12 }}>{b.title}</div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-soft)', fontWeight: 600 }}>{b.desc}</div>
              </div>
            )
          })}
        </div>
      </div>

      {sessions.length > 0 && (
        <div className="card" style={{ marginTop: 12 }}>
          <h3 style={{ fontSize: 16, marginBottom: 10 }}>History</h3>
          {sessions.slice(0, 12).map((s) => (
            <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--line)', fontSize: 13.5, fontWeight: 700, gap: 8 }}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                {s.wasAmbush ? '🚨' : '🎤'} {s.promptText.slice(0, 44)}…
              </span>
              <span style={{ color: s.passed ? 'var(--green-dark)' : 'var(--coral)' }}>{s.scores.overall}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
