import { Lesson, UserProfile } from '../lib/types'
import { store } from '../lib/storage'
import { UNITS, isUnlocked } from '../lib/curriculum'
import { playerLevel } from '../lib/gamification'

export default function Home({
  profile,
  onStartLesson,
  onAmbushMe,
}: {
  profile: UserProfile
  onStartLesson: (l: Lesson) => void
  onAmbushMe: () => void
}) {
  const game = store.getGame()
  const lvl = playerLevel(game.xp)
  const completed = game.completedLessons

  // the next lesson to play gets the wiggle
  const nextLesson = UNITS.flatMap((u) => u.lessons).find(
    (l) => !completed.includes(l.id) && isUnlocked(l, completed),
  )

  return (
    <div className="screen">
      <div className="topbar">
        <div>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink-soft)' }}>
            Lv {lvl.level} · {lvl.title}
          </div>
          <h1 style={{ fontSize: 24 }}>Hi {profile.name} 👋</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="stat-chip">🔥 {game.streak}</span>
          <span className="stat-chip">💎 {game.xp}</span>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
        <div className="mascot">🦜</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 15 }}>
            {game.streak > 0 ? `Day ${game.streak}. Don't you dare break it.` : 'Coach Rio here. Ready when you are.'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 600 }}>
            {lvl.progress}/{lvl.next} XP to level {lvl.level + 1}
          </div>
          <div className="meter" style={{ marginTop: 6 }}>
            <div style={{ width: `${Math.round((lvl.progress / lvl.next) * 100)}%`, background: 'var(--purple)' }} />
          </div>
        </div>
      </div>

      <button className="btn coral full" style={{ margin: '14px 0 4px' }} onClick={onAmbushMe}>
        🚨 Ambush me right now
      </button>

      {UNITS.map((unit) => (
        <div key={unit.id}>
          <div className="unit-header" style={{ background: unit.color }}>
            <div style={{ fontSize: 20, fontWeight: 900 }}>
              {unit.emoji} {unit.title}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 600, opacity: 0.95 }}>{unit.description}</div>
          </div>
          <div className="path">
            {unit.lessons.map((lesson, i) => {
              const unlocked = isUnlocked(lesson, completed)
              const done = completed.includes(lesson.id)
              const isNext = nextLesson?.id === lesson.id
              return (
                <div key={lesson.id} style={{ transform: `translateX(${[0, -60, 0, 60][i % 4]}px)`, marginBottom: 34 }}>
                  <button
                    className={`path-node ${unlocked ? '' : 'locked'} ${done ? 'done' : ''} ${isNext ? 'wiggle' : ''}`}
                    style={{ background: done ? '#f0fdf4' : 'var(--card)' }}
                    onClick={() => onStartLesson(lesson)}
                  >
                    <span>{unlocked ? lesson.emoji : '🔒'}</span>
                    <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--ink-soft)' }}>
                      {done ? '✓' : `${lesson.minSeconds}–${lesson.maxSeconds}s`}
                    </span>
                    <span className="node-title">{lesson.title}</span>
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      <p style={{ textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 700, fontSize: 13, marginTop: 10 }}>
        {UNITS.reduce((a, u) => a + u.lessons.length, 0)} lessons on the path — plus endless drills in 📚 Learn 👑
      </p>
    </div>
  )
}
