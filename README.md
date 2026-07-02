# 🎙 SpeakUp — your strict, gamified career speaking coach

Duolingo taught you languages. **SpeakUp teaches you to own the room.**

A 100% free PWA that trains spoken confidence for your career (marketing + AI focus):
10-second quick-fires up to 5-minute keynote-style deep dives, judged on the things that
actually matter — filler words, pauses, pace, tone, vocabulary, terminology, grammar,
and content — by an on-device analyzer plus an optional free-tier AI coach.

## ✨ Features

- **Duolingo-style level path** — 9 units, 33 lessons in pedagogical order: Warm-Ups ⚡️ → Talk the Talk 📖 → Elevator Pitches 🛗 → Method School: PREP 🎯 → Story Time (STAR) 📚 → Method School: Exec Talk 🔺 → Hot Takes 🌶 → Method School: The Stage 🎬 → Deep Dives 🧠
- **Learn tab 📚 that teaches speaking methods** — STAR, PREP, Pyramid Principle, What/So What/Now What, Rule of Three, SCQA, and the Pitch Formula. Each with when-to-use guidance, step-by-step structure, a worked example, common mistakes, and a repeatable voice drill. Method steps stay on screen while you speak, and the AI coach judges adherence to the framework.
- **Terminology trainer** — a 48-term glossary (Marketing Core, Growth & Metrics, AI Fundamentals, AI × Marketing) with plain-language definitions and example sentences. A term counts as "mastered" only when you've actually said it in a recorded answer. Four drill modes: Term Sprint, No-Jargon Zone, Use 3 Terms, Term Duel.
- **Real speech analysis, on-device & free** — live transcription (browser speech recognition), filler-word counting, pause detection (hesitation vs strategic), pace (WPM), pitch variance (monotone detection), volume dynamics, vocabulary richness, marketing/AI terminology tracking
- **Coach Rio 🦜, the strict AI coach** — judges content, grammar, and career-term usage, quotes your own words back at you, rewrites weak sentences, shows a model answer, and asks the follow-up an interviewer would. Three strictness levels up to 🫡 Drill Sergeant.
- **Fully personalized** — onboarding learns your role, industry, experiences and goals; questions are generated about *your* career, and the coach remembers your recurring weaknesses across sessions
- **🚨 Ambush Mode** — open the app and Coach Rio may intercept you with a surprise "introduce yourself for this role — now." Survive for bonus XP, chicken out and lose XP.
- **Gamification** — XP, player levels (Mumbler → Keynote Legend), daily streaks, 12 badges, pass scores that gate progression
- **Private by design** — everything (profile, transcripts, keys) stays in your browser's local storage. No backend. No account.

## 📱 Install on your iPhone

1. Open the deployed app URL in **Safari** (see hosting below).
2. Tap the **Share** button → **Add to Home Screen**.
3. Open it from the home screen — it runs full-screen like a native app.
4. First recording will ask for microphone permission — allow it.

> Speech recognition uses Safari's built-in engine (Siri dictation). If transcripts stay empty,
> check Settings → General → Keyboard → **Enable Dictation**.

## 🚀 Hosting (free, one-time setup)

The repo ships with a GitHub Actions workflow that deploys to **GitHub Pages**:

1. In the GitHub repo: **Settings → Pages → Source: GitHub Actions**.
2. Push to the deploy branch (or run the workflow manually from the Actions tab).
3. Your app will be live at `https://<user>.github.io/<repo>/` — open that on your iPhone.

Local development:

```bash
npm install
npm run icons   # generate PWA icons (once)
npm run dev     # dev server
npm run build   # production build in dist/
```

Note: the mic requires HTTPS (or localhost). For phone testing on a LAN use `vite --host` plus a tunnel, or just deploy to Pages.

## 🤖 Free AI coach keys (optional but recommended)

On-device metrics always work. For deep feedback on content/grammar/terminology, add any of
these **free** keys in ⚙️ Settings (the app tries them in order and falls back automatically):

| Provider | Free tier | Get a key |
|---|---|---|
| Google Gemini | generous daily free quota | https://aistudio.google.com/apikey |
| Groq | fast Llama models, free quota | https://console.groq.com/keys |
| OpenRouter | `:free` models | https://openrouter.ai/keys |

Keys are stored only in your browser's localStorage and sent directly to the provider.

After adding a key, tap **"Generate my personalized question bank"** in Settings —
the coach writes interview/meeting/networking questions about your actual background.

## 🧠 How scoring works

| Dimension | Source | What it measures |
|---|---|---|
| Pace | on-device | words/minute, sweet spot ≈ 120–160 |
| Filler control | on-device | "um, uh, like, you know…" per 100 words |
| Pause control | on-device | hesitation pauses (>2s) vs strategic pauses (0.6–2s) |
| Expressiveness | on-device | pitch variance — monotone detection |
| Vocabulary | on-device | richness + marketing/AI terminology usage |
| Length | on-device | did you hit the target duration |
| Content | AI coach | did you actually answer, with structure & substance |
| Grammar | AI coach | spoken-sentence grammar with rewrites |
| Career terms | AI coach | correct, natural use of professional terminology |

Overall = weighted blend; each lesson has a pass score that unlocks the next node.

## 🛠 Stack

React 18 + TypeScript + Vite + `vite-plugin-pwa`. Web Speech API for transcription,
Web Audio API (RMS + autocorrelation pitch) for delivery metrics. No backend, no database, no cost.
