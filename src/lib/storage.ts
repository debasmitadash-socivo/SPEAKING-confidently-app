import {
  UserProfile,
  GameState,
  Settings,
  SessionRecord,
  DEFAULT_GAME,
  DEFAULT_SETTINGS,
} from './types'

const KEYS = {
  profile: 'speakup.profile',
  game: 'speakup.game',
  settings: 'speakup.settings',
  sessions: 'speakup.sessions',
  promptCache: 'speakup.promptCache',
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return { ...fallback, ...JSON.parse(raw) }
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

export const store = {
  getProfile(): UserProfile | null {
    const raw = localStorage.getItem(KEYS.profile)
    return raw ? (JSON.parse(raw) as UserProfile) : null
  },
  setProfile(p: UserProfile) {
    write(KEYS.profile, p)
  },

  getGame(): GameState {
    return read(KEYS.game, DEFAULT_GAME)
  },
  setGame(g: GameState) {
    write(KEYS.game, g)
  },

  getSettings(): Settings {
    return read(KEYS.settings, DEFAULT_SETTINGS)
  },
  setSettings(s: Settings) {
    write(KEYS.settings, s)
  },

  getSessions(): SessionRecord[] {
    try {
      return JSON.parse(localStorage.getItem(KEYS.sessions) || '[]')
    } catch {
      return []
    }
  },
  addSession(s: SessionRecord) {
    const all = store.getSessions()
    all.unshift(s)
    // keep transcripts of the last 100 sessions to stay within localStorage limits
    write(KEYS.sessions, all.slice(0, 100))
  },

  /** AI-generated personalized prompts, cached per lesson kind */
  getPromptCache(): Record<string, string[]> {
    try {
      return JSON.parse(localStorage.getItem(KEYS.promptCache) || '{}')
    } catch {
      return {}
    }
  },
  setPromptCache(c: Record<string, string[]>) {
    write(KEYS.promptCache, c)
  },

  resetAll() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k))
  },
}

export function todayStr(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`
}
