import { GameState, Scores, SessionRecord } from './types'
import { store, todayStr } from './storage'

export interface Badge {
  id: string
  emoji: string
  title: string
  desc: string
  earned: (g: GameState, sessions: SessionRecord[]) => boolean
}

export const BADGES: Badge[] = [
  { id: 'first-words', emoji: '🐣', title: 'First Words', desc: 'Complete your first session', earned: (_g, s) => s.length >= 1 },
  { id: 'streak-3', emoji: '🔥', title: 'On Fire', desc: '3-day streak', earned: (g) => g.streak >= 3 },
  { id: 'streak-7', emoji: '⚡️', title: 'Unstoppable', desc: '7-day streak', earned: (g) => g.streak >= 7 },
  { id: 'streak-30', emoji: '🏆', title: 'Habit Machine', desc: '30-day streak', earned: (g) => g.streak >= 30 },
  { id: 'zero-filler', emoji: '🧹', title: 'Filler Slayer', desc: 'A session with zero filler words', earned: (_g, s) => s.some((x) => x.metrics.fillerCount === 0 && x.metrics.wordCount > 20) },
  { id: 'smooth-talker', emoji: '🎯', title: 'Smooth Talker', desc: 'Score 85+ overall', earned: (_g, s) => s.some((x) => x.scores.overall >= 85) },
  { id: 'terminator', emoji: '📖', title: 'Terminator', desc: 'Use 8+ career terms in one answer', earned: (_g, s) => s.some((x) => x.metrics.careerTermsUsed.length >= 8) },
  { id: 'ambush-1', emoji: '🥷', title: 'Ambush Survivor', desc: 'Pass a surprise ambush', earned: (g) => g.ambushesSurvived >= 1 },
  { id: 'ambush-5', emoji: '🛡', title: 'Unshakeable', desc: 'Survive 5 ambushes', earned: (g) => g.ambushesSurvived >= 5 },
  { id: 'marathon', emoji: '🏃', title: 'Marathon Mouth', desc: 'Complete a 3+ minute deep dive', earned: (_g, s) => s.some((x) => x.metrics.durationSec >= 180) },
  { id: 'xp-500', emoji: '💎', title: 'Grinder', desc: 'Earn 500 XP', earned: (g) => g.xp >= 500 },
  { id: 'xp-2000', emoji: '👑', title: 'Keynote Ready', desc: 'Earn 2000 XP', earned: (g) => g.xp >= 2000 },
]

export function playerLevel(xp: number): { level: number; title: string; progress: number; next: number } {
  // 100 XP for level 2, growing ~30% per level
  let level = 1
  let need = 100
  let rem = xp
  while (rem >= need) {
    rem -= need
    level++
    need = Math.round(need * 1.3)
  }
  const titles = ['Mumbler', 'Speaker-in-Training', 'Clear Communicator', 'Confident Voice',
    'Room Commander', 'Story Weaver', 'Persuader', 'Executive Presence', 'Stage Owner', 'Keynote Legend']
  return { level, title: titles[Math.min(level - 1, titles.length - 1)], progress: rem, next: need }
}

export function xpForSession(scores: Scores, baseXp: number, wasAmbush: boolean): number {
  const mult = scores.overall >= 90 ? 1.5 : scores.overall >= 75 ? 1.2 : scores.overall >= 60 ? 1.0 : 0.6
  const ambushBonus = wasAmbush ? 1.5 : 1
  return Math.round(baseXp * mult * ambushBonus)
}

/** update streak + xp + completions; returns newly earned badges */
export function recordSession(session: SessionRecord): { game: GameState; newBadges: Badge[] } {
  const g = store.getGame()
  const today = todayStr()

  if (g.lastPracticeDay !== today) {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`
    g.streak = g.lastPracticeDay === yStr ? g.streak + 1 : 1
    g.lastPracticeDay = today
  }

  g.xp += session.xpEarned
  if (session.passed && !g.completedLessons.includes(session.lessonId)) {
    g.completedLessons.push(session.lessonId)
  }
  if (session.wasAmbush && session.passed) g.ambushesSurvived++

  store.addSession(session)
  const sessions = store.getSessions()
  const newBadges = BADGES.filter((b) => !g.badges.includes(b.id) && b.earned(g, sessions))
  g.badges.push(...newBadges.map((b) => b.id))
  store.setGame(g)
  return { game: g, newBadges }
}

export function dodgeAmbush(): GameState {
  const g = store.getGame()
  g.ambushesDodged++
  g.xp = Math.max(0, g.xp - 20)
  store.setGame(g)
  return g
}
