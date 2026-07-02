import { useMemo, useState } from 'react'
import { Lesson } from '../lib/types'
import { store } from '../lib/storage'
import { CHEAT_SHEET, METHODS, methodById, methodDrillLesson } from '../lib/methods'
import { GLOSSARY, TERM_CATEGORIES, masteryStats, termDrillLesson } from '../lib/glossary'

export default function Learn({ onStartLesson }: { onStartLesson: (l: Lesson) => void }) {
  const [openMethod, setOpenMethod] = useState<string | null>(null)
  const [openCat, setOpenCat] = useState<string | null>(null)
  const sessions = useMemo(() => store.getSessions(), [])
  const mastery = useMemo(() => masteryStats(sessions), [sessions])

  return (
    <div className="screen">
      <h1 style={{ fontSize: 26, marginBottom: 4 }}>Learn 📚</h1>
      <p style={{ color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 16 }}>
        Learn the method → drill it out loud → it shows up in your scores.
      </p>

      {/* ---------- speaking methods ---------- */}
      <h3 style={{ fontSize: 18, margin: '4px 0 10px' }}>🗣 Speaking methods</h3>
      {METHODS.map((m) => {
        const open = openMethod === m.id
        return (
          <div key={m.id} className="card" style={{ marginBottom: 10, borderColor: open ? m.color : 'var(--line)', padding: 14 }}>
            <button
              onClick={() => setOpenMethod(open ? null : m.id)}
              style={{ all: 'unset', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}
            >
              <span style={{ fontSize: 30 }}>{m.emoji}</span>
              <span style={{ flex: 1 }}>
                <span style={{ fontWeight: 900, fontSize: 16, display: 'block' }}>{m.name}</span>
                <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--ink-soft)' }}>{m.tagline}</span>
              </span>
              <span style={{ fontSize: 18, color: 'var(--ink-soft)' }}>{open ? '▾' : '▸'}</span>
            </button>

            {open && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontWeight: 800, fontSize: 13, color: m.color, marginBottom: 6 }}>WHEN TO USE IT</div>
                {m.whenToUse.map((w, i) => (
                  <p key={i} style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>• {w}</p>
                ))}

                <div style={{ fontWeight: 800, fontSize: 13, color: m.color, margin: '12px 0 6px' }}>THE STEPS</div>
                {m.steps.map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                    <span
                      style={{
                        minWidth: 34, height: 34, borderRadius: 10, background: m.color, color: '#fff',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 13,
                      }}
                    >
                      {s.label}
                    </span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 14 }}>{s.short}</div>
                      <div style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 600, lineHeight: 1.4 }}>{s.detail}</div>
                    </div>
                  </div>
                ))}

                <div style={{ fontWeight: 800, fontSize: 13, color: m.color, margin: '12px 0 6px' }}>HEAR IT</div>
                <p style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'pre-line', lineHeight: 1.6, background: '#faf6ef', borderRadius: 12, padding: 12 }}>
                  {m.example}
                </p>

                <div style={{ fontWeight: 800, fontSize: 13, color: m.color, margin: '12px 0 6px' }}>DON'T DO THIS</div>
                {m.mistakes.map((x, i) => (
                  <p key={i} style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>⚠️ {x}</p>
                ))}

                <button className="btn full" style={{ marginTop: 14, background: m.color, boxShadow: `0 4px 0 rgba(0,0,0,0.25)` }} onClick={() => onStartLesson(methodDrillLesson(m))}>
                  🎤 Drill {m.name} now (+25 XP, repeatable)
                </button>
              </div>
            )}
          </div>
        )
      })}

      {/* ---------- cheat sheet ---------- */}
      <h3 style={{ fontSize: 18, margin: '22px 0 10px' }}>🧭 Which method, when?</h3>
      <div className="card" style={{ padding: 14 }}>
        {CHEAT_SHEET.map((c, i) => {
          const m = methodById(c.methodId)!
          return (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < CHEAT_SHEET.length - 1 ? '1px solid var(--line)' : 'none' }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, flex: 1 }}>{c.situation}</span>
              <span className="pill" style={{ background: m.color, color: '#fff', whiteSpace: 'nowrap' }}>
                {m.emoji} {m.name}
              </span>
            </div>
          )
        })}
      </div>

      {/* ---------- terminology ---------- */}
      <h3 style={{ fontSize: 18, margin: '22px 0 6px' }}>📖 Terminology ({mastery.mastered}/{mastery.total} spoken)</h3>
      <p style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 10 }}>
        A term counts as ✅ once you've actually said it in a recorded answer. Read here, then drill below.
      </p>
      <div className="meter" style={{ marginBottom: 12 }}>
        <div style={{ width: `${Math.round((mastery.mastered / mastery.total) * 100)}%`, background: 'var(--teal)' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        <button className="btn teal" style={{ padding: '12px 8px', fontSize: 14 }} onClick={() => onStartLesson(termDrillLesson('explain'))}>⚡️ Term Sprint</button>
        <button className="btn teal" style={{ padding: '12px 8px', fontSize: 14 }} onClick={() => onStartLesson(termDrillLesson('eli5'))}>🧸 No-Jargon Zone</button>
        <button className="btn teal" style={{ padding: '12px 8px', fontSize: 14 }} onClick={() => onStartLesson(termDrillLesson('use3'))}>🎯 Use 3 Terms</button>
        <button className="btn teal" style={{ padding: '12px 8px', fontSize: 14 }} onClick={() => onStartLesson(termDrillLesson('duel'))}>🥊 Term Duel</button>
      </div>

      {TERM_CATEGORIES.map((cat) => {
        const terms = GLOSSARY.filter((g) => g.category === cat)
        const done = terms.filter((t) => mastery.masteredSet.has(t.term)).length
        const open = openCat === cat
        return (
          <div key={cat} className="card" style={{ marginBottom: 10, padding: 14 }}>
            <button onClick={() => setOpenCat(open ? null : cat)} style={{ all: 'unset', cursor: 'pointer', display: 'flex', width: '100%', alignItems: 'center' }}>
              <span style={{ flex: 1, fontWeight: 900, fontSize: 15 }}>{cat}</span>
              <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--ink-soft)' }}>{done}/{terms.length} {open ? '▾' : '▸'}</span>
            </button>
            {open && (
              <div style={{ marginTop: 10 }}>
                {terms.map((t) => (
                  <div key={t.term} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                    <div style={{ fontWeight: 800, fontSize: 14.5 }}>
                      {mastery.masteredSet.has(t.term) ? '✅' : '⬜️'} {t.term}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 600, lineHeight: 1.45, margin: '3px 0' }}>{t.def}</div>
                    <div style={{ fontSize: 12.5, fontWeight: 600, fontStyle: 'italic', color: 'var(--teal-dark)' }}>{t.example}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
