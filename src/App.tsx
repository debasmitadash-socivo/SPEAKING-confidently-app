import { useEffect, useMemo, useState } from 'react'
import { Lesson, Prompt, SessionRecord, UserProfile } from './lib/types'
import { store } from './lib/storage'
import { generatePrompt, lessonById } from './lib/curriculum'
import { dodgeAmbush } from './lib/gamification'
import { methodById, methodDrillLesson } from './lib/methods'
import { termDrillLesson } from './lib/glossary'
import Onboarding from './screens/Onboarding'
import Home from './screens/Home'
import Learn from './screens/Learn'
import Session from './screens/Session'
import Results from './screens/Results'
import Stats from './screens/Stats'
import Settings from './screens/Settings'

export type Tab = 'home' | 'learn' | 'stats' | 'settings'

const AMBUSH_LESSON: Lesson = {
  id: 'ambush',
  unitId: 'ambush',
  title: 'AMBUSH',
  emoji: '🚨',
  minSeconds: 30,
  maxSeconds: 90,
  prepSeconds: 5,
  promptKind: 'ambush',
  passScore: 60,
  xp: 50,
}

type View =
  | { name: 'onboarding' }
  | { name: 'tab'; tab: Tab }
  | { name: 'session'; lesson: Lesson; prompt: Prompt; wasAmbush: boolean }
  | { name: 'results'; session: SessionRecord }

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() => store.getProfile())
  const [view, setView] = useState<View>(() =>
    store.getProfile() ? { name: 'tab', tab: 'home' } : { name: 'onboarding' },
  )
  const [ambushPending, setAmbushPending] = useState(false)

  // Ambush mode: the strict coach may intercept when you open the app
  useEffect(() => {
    if (!profile) return
    const settings = store.getSettings()
    if (!settings.ambushEnabled) return
    const sessions = store.getSessions()
    const lastAt = sessions[0]?.at ?? 0
    const hoursSince = (Date.now() - lastAt) / 36e5
    if (hoursSince > 4 && Math.random() < settings.ambushChance) {
      setAmbushPending(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startLesson = (lesson: Lesson, wasAmbush = false) => {
    if (!profile) return
    const prompt = generatePrompt(lesson, profile)
    setView({ name: 'session', lesson, prompt, wasAmbush })
  }

  const acceptAmbush = () => {
    setAmbushPending(false)
    startLesson(AMBUSH_LESSON, true)
  }
  const declineAmbush = () => {
    dodgeAmbush()
    setAmbushPending(false)
  }

  if (view.name === 'onboarding' || !profile) {
    return (
      <Onboarding
        onDone={(p) => {
          setProfile(p)
          setView({ name: 'tab', tab: 'home' })
        }}
      />
    )
  }

  return (
    <>
      {view.name === 'tab' && view.tab === 'home' && (
        <Home profile={profile} onStartLesson={(l) => startLesson(l)} onAmbushMe={() => startLesson(AMBUSH_LESSON, true)} />
      )}
      {view.name === 'tab' && view.tab === 'learn' && <Learn onStartLesson={(l) => startLesson(l)} />}
      {view.name === 'tab' && view.tab === 'stats' && <Stats />}
      {view.name === 'tab' && view.tab === 'settings' && (
        <Settings
          profile={profile}
          onProfileChange={setProfile}
          onReset={() => {
            setProfile(null)
            setView({ name: 'onboarding' })
          }}
        />
      )}

      {view.name === 'session' && (
        <Session
          profile={profile}
          lesson={view.lesson}
          prompt={view.prompt}
          wasAmbush={view.wasAmbush}
          onDone={(session) => setView({ name: 'results', session })}
          onCancel={() => setView({ name: 'tab', tab: 'home' })}
        />
      )}

      {view.name === 'results' && (
        <Results
          session={view.session}
          onRetry={() => {
            const id = view.session.lessonId
            let lesson: Lesson | undefined
            if (id === 'ambush') lesson = AMBUSH_LESSON
            else if (id.startsWith('drill-term-')) lesson = termDrillLesson(id.replace('drill-term-', '') as any)
            else if (id.startsWith('drill-')) {
              const m = methodById(id.replace('drill-', ''))
              lesson = m ? methodDrillLesson(m) : undefined
            } else lesson = lessonById(id)
            if (lesson) startLesson(lesson, view.session.wasAmbush)
          }}
          onHome={() => setView({ name: 'tab', tab: 'home' })}
        />
      )}

      {view.name === 'tab' && (
        <nav className="bottomnav">
          <button className={view.tab === 'home' ? 'active' : ''} onClick={() => setView({ name: 'tab', tab: 'home' })} aria-label="Practice">🎯</button>
          <button className={view.tab === 'learn' ? 'active' : ''} onClick={() => setView({ name: 'tab', tab: 'learn' })} aria-label="Learn">📚</button>
          <button className={view.tab === 'stats' ? 'active' : ''} onClick={() => setView({ name: 'tab', tab: 'stats' })} aria-label="Progress">📈</button>
          <button className={view.tab === 'settings' ? 'active' : ''} onClick={() => setView({ name: 'tab', tab: 'settings' })} aria-label="Settings">⚙️</button>
        </nav>
      )}

      {ambushPending && view.name === 'tab' && (
        <div className="ambush-overlay">
          <div style={{ fontSize: 72 }}>🚨</div>
          <h1 style={{ fontSize: 34, margin: '12px 0' }}>AMBUSH!</h1>
          <p style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.5, maxWidth: 340 }}>
            Coach Rio caught you. Time for an impromptu challenge — a surprise question, answered on the spot.
            Real life doesn't schedule its moments.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28, width: '100%', maxWidth: 320 }}>
            <button className="btn green big full" onClick={acceptAmbush}>
              💪 Bring it on (+50% XP)
            </button>
            <button className="btn ghost full" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)' }} onClick={declineAmbush}>
              Chicken out (−20 XP)
            </button>
          </div>
        </div>
      )}
    </>
  )
}
