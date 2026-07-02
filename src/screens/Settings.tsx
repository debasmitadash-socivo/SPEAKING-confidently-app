import { useState } from 'react'
import { Settings as TSettings, UserProfile } from '../lib/types'
import { store } from '../lib/storage'
import { refreshPromptBank } from '../lib/coach'

export default function Settings({
  profile,
  onProfileChange,
  onReset,
}: {
  profile: UserProfile
  onProfileChange: (p: UserProfile) => void
  onReset: () => void
}) {
  const [s, setS] = useState<TSettings>(() => store.getSettings())
  const [p, setP] = useState<UserProfile>(profile)
  const [saved, setSaved] = useState(false)
  const [bankState, setBankState] = useState<'idle' | 'working' | 'ok' | 'fail'>('idle')

  const save = () => {
    store.setSettings(s)
    store.setProfile(p)
    onProfileChange(p)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const regenBank = async () => {
    store.setSettings(s)
    setBankState('working')
    const ok = await refreshPromptBank(p)
    setBankState(ok ? 'ok' : 'fail')
  }

  return (
    <div className="screen">
      <h1 style={{ fontSize: 26, marginBottom: 14 }}>Settings ⚙️</h1>

      <div className="card" style={{ marginBottom: 14 }}>
        <h3 style={{ fontSize: 17, marginBottom: 4 }}>🤖 AI Coach (free API keys)</h3>
        <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 14, lineHeight: 1.5 }}>
          Add any of these — the app tries them in order, all have free tiers, and keys never leave your device.
        </p>
        <label className="field">
          Google Gemini key — <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">get free key</a>
          <input type="password" value={s.geminiKey} onChange={(e) => setS({ ...s, geminiKey: e.target.value.trim() })} placeholder="AIza…" autoCapitalize="off" />
        </label>
        <label className="field">
          Groq key — <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">get free key</a>
          <input type="password" value={s.groqKey} onChange={(e) => setS({ ...s, groqKey: e.target.value.trim() })} placeholder="gsk_…" autoCapitalize="off" />
        </label>
        <label className="field">
          OpenRouter key — <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer">get free key</a>
          <input type="password" value={s.openrouterKey} onChange={(e) => setS({ ...s, openrouterKey: e.target.value.trim() })} placeholder="sk-or-…" autoCapitalize="off" />
        </label>
        {s.openrouterKey && (
          <label className="field">
            OpenRouter free model id
            <input type="text" value={s.openrouterModel} onChange={(e) => setS({ ...s, openrouterModel: e.target.value.trim() })} />
          </label>
        )}
        <button className="btn teal full" onClick={regenBank} disabled={bankState === 'working'}>
          {bankState === 'working' ? '✨ Generating…' : '✨ Generate my personalized question bank'}
        </button>
        {bankState === 'ok' && <p style={{ marginTop: 8, fontWeight: 700, color: 'var(--green-dark)', fontSize: 14 }}>Done! New questions are personalized to your profile.</p>}
        {bankState === 'fail' && <p style={{ marginTop: 8, fontWeight: 700, color: 'var(--coral)', fontSize: 14 }}>Couldn't reach any provider — check a key above and try again.</p>}
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <h3 style={{ fontSize: 17, marginBottom: 10 }}>🚨 Ambush mode</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span style={{ fontWeight: 800, fontSize: 15 }}>Surprise me when I open the app</span>
          <button className={`choice ${s.ambushEnabled ? 'on' : ''}`} onClick={() => setS({ ...s, ambushEnabled: !s.ambushEnabled })}>
            {s.ambushEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        <label className="field">
          Ambush frequency
          <select value={s.ambushChance} onChange={(e) => setS({ ...s, ambushChance: Number(e.target.value) })}>
            <option value={0.15}>Rare (15%)</option>
            <option value={0.35}>Sometimes (35%)</option>
            <option value={0.6}>Often (60%)</option>
            <option value={0.9}>Relentless (90%)</option>
          </select>
        </label>
        <p style={{ fontSize: 12.5, color: 'var(--ink-soft)', fontWeight: 600, lineHeight: 1.5 }}>
          💡 Tip: to get ambushed at random times of day, add SpeakUp to your iPhone home screen and set a few
          random iOS Reminders/alarms that say "open SpeakUp" — when you open it, Rio may be waiting.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <h3 style={{ fontSize: 17, marginBottom: 10 }}>👤 Profile (the coach learns from this)</h3>
        <label className="field">Name<input type="text" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
        <label className="field">Role<input type="text" value={p.role} onChange={(e) => setP({ ...p, role: e.target.value })} /></label>
        <label className="field">Industry<input type="text" value={p.industry} onChange={(e) => setP({ ...p, industry: e.target.value })} /></label>
        <label className="field">Experiences<textarea rows={4} value={p.experiences} onChange={(e) => setP({ ...p, experiences: e.target.value })} /></label>
        <label className="field">Goals<textarea rows={3} value={p.goals} onChange={(e) => setP({ ...p, goals: e.target.value })} /></label>
        <label className="field">
          Coach strictness
          <select value={p.strictness} onChange={(e) => setP({ ...p, strictness: e.target.value as UserProfile['strictness'] })}>
            <option value="gentle">🧸 Gentle</option>
            <option value="firm">🎯 Firm</option>
            <option value="drill-sergeant">🫡 Drill Sergeant</option>
          </select>
        </label>
      </div>

      <button className="btn big full green" onClick={save}>{saved ? '✓ Saved!' : 'Save everything'}</button>

      <button
        className="btn ghost full"
        style={{ marginTop: 26, color: 'var(--coral)' }}
        onClick={() => {
          if (confirm('Delete ALL data — profile, progress, streak, history? This cannot be undone.')) {
            store.resetAll()
            onReset()
          }
        }}
      >
        🗑 Reset everything
      </button>
    </div>
  )
}
