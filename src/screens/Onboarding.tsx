import { useState } from 'react'
import { FocusArea, UserProfile } from '../lib/types'
import { store } from '../lib/storage'
import { refreshPromptBank } from '../lib/coach'

const FOCUS_OPTIONS: { id: FocusArea; label: string }[] = [
  { id: 'interviews', label: '🎯 Interviews' },
  { id: 'client-calls', label: '📞 Client calls' },
  { id: 'presentations', label: '📊 Presentations' },
  { id: 'networking', label: '🤝 Networking' },
  { id: 'meetings', label: '🧑‍💼 Meetings' },
  { id: 'storytelling', label: '📚 Storytelling' },
]

export default function Onboarding({ onDone }: { onDone: (p: UserProfile) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [industry, setIndustry] = useState('')
  const [experiences, setExperiences] = useState('')
  const [goals, setGoals] = useState('')
  const [focusAreas, setFocusAreas] = useState<FocusArea[]>(['interviews'])
  const [strictness, setStrictness] = useState<UserProfile['strictness']>('firm')

  const toggleFocus = (f: FocusArea) =>
    setFocusAreas((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]))

  const finish = () => {
    const profile: UserProfile = {
      name: name.trim() || 'Speaker',
      role: role.trim() || 'marketing professional',
      industry: industry.trim() || 'marketing & AI',
      experiences: experiences.trim(),
      goals: goals.trim() || 'speak with confidence at work',
      focusAreas,
      strictness,
      createdAt: Date.now(),
    }
    store.setProfile(profile)
    // fire-and-forget: build a personalized question bank if a key is configured later
    refreshPromptBank(profile).catch(() => {})
    onDone(profile)
  }

  const steps = [
    // 0 — welcome
    <div key="0" style={{ textAlign: 'center', paddingTop: 60 }}>
      <div style={{ fontSize: 84 }}>🎙</div>
      <h1 style={{ fontSize: 36, margin: '16px 0 10px' }}>SpeakUp</h1>
      <p style={{ fontSize: 18, color: 'var(--ink-soft)', fontWeight: 600, lineHeight: 1.5 }}>
        Duolingo taught you languages.
        <br />
        I'll teach you to <b style={{ color: 'var(--purple)' }}>own the room</b>.
      </p>
      <div className="card" style={{ margin: '28px 0', textAlign: 'left', fontSize: 15, lineHeight: 1.9, fontWeight: 600 }}>
        ⚡️ Daily speaking challenges, 10 sec → 5 min
        <br />🧠 Real analysis: fillers, pauses, tone, pace
        <br />📖 Marketing + AI terminology drills
        <br />🚨 Surprise ambushes to build real confidence
        <br />🔥 Streaks, XP, levels & badges
      </div>
      <button className="btn big full" onClick={() => setStep(1)}>Let's go →</button>
    </div>,

    // 1 — who are you
    <div key="1">
      <h2 style={{ fontSize: 26, marginBottom: 6 }}>Who am I coaching? 🧐</h2>
      <p style={{ color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 20 }}>
        I personalize every question to your actual career.
      </p>
      <label className="field">
        Your first name
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Debasmita" />
      </label>
      <label className="field">
        Your role (current or target)
        <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Marketing specialist moving into AI products" />
      </label>
      <label className="field">
        Your industry / space
        <input type="text" value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="B2B SaaS marketing, AI tools" />
      </label>
      <button className="btn big full" onClick={() => setStep(2)} disabled={!role.trim()}>Next →</button>
    </div>,

    // 2 — experiences & goals
    <div key="2">
      <h2 style={{ fontSize: 26, marginBottom: 6 }}>Your story 📖</h2>
      <p style={{ color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 20 }}>
        The more real detail you give me, the sharper my questions get. I'll quiz you on <i>your</i> projects.
      </p>
      <label className="field">
        Past experiences, projects, wins (bullet-style is fine)
        <textarea rows={5} value={experiences} onChange={(e) => setExperiences(e.target.value)}
          placeholder="Ran social for a D2C brand, grew IG 3x. Built email funnels. Currently learning AI marketing automation…" />
      </label>
      <label className="field">
        Your goals — what should confident-you achieve?
        <textarea rows={3} value={goals} onChange={(e) => setGoals(e.target.value)}
          placeholder="Crack senior marketing interviews, speak up in meetings, present to clients without panic" />
      </label>
      <button className="btn big full" onClick={() => setStep(3)} disabled={!experiences.trim()}>Next →</button>
    </div>,

    // 3 — focus + strictness
    <div key="3">
      <h2 style={{ fontSize: 26, marginBottom: 6 }}>Set my personality 🎭</h2>
      <p style={{ color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 20 }}>Where do you want to shine, and how hard should I push?</p>
      <label className="field">Focus areas (pick any)</label>
      <div className="choice-row" style={{ marginBottom: 22 }}>
        {FOCUS_OPTIONS.map((f) => (
          <button key={f.id} className={`choice ${focusAreas.includes(f.id) ? 'on' : ''}`} onClick={() => toggleFocus(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <label className="field">Coach strictness</label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 26 }}>
        {(
          [
            ['gentle', '🧸 Gentle', 'Encouraging, kind, builds you up'],
            ['firm', '🎯 Firm', 'Direct and honest, like a good manager'],
            ['drill-sergeant', '🫡 Drill Sergeant', 'Brutal honesty. Zero mercy for "um".'],
          ] as const
        ).map(([id, label, desc]) => (
          <button
            key={id}
            className="card"
            style={{
              textAlign: 'left', cursor: 'pointer', width: '100%',
              borderColor: strictness === id ? 'var(--purple)' : 'var(--line)',
              background: strictness === id ? '#f5edff' : 'var(--card)',
            }}
            onClick={() => setStrictness(id)}
          >
            <div style={{ fontWeight: 800, fontSize: 16 }}>{label}</div>
            <div style={{ color: 'var(--ink-soft)', fontSize: 14, fontWeight: 600 }}>{desc}</div>
          </button>
        ))}
      </div>
      <button className="btn big full green" onClick={finish}>Start training 🚀</button>
    </div>,
  ]

  return <div className="screen">{steps[step]}</div>
}
