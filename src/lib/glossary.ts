import { Lesson, SessionRecord } from './types'

/**
 * The terminology curriculum: the terms a marketing/AI professional should be
 * able to use out loud, with plain-language definitions and example sentences.
 * The Learn tab teaches them; term drills test them; mastery = you actually
 * said it in a recorded answer.
 */

export interface GlossaryTerm {
  term: string
  /** lowercase aliases to detect in transcripts */
  match: string[]
  category: string
  def: string
  example: string
}

export const TERM_CATEGORIES = [
  'Marketing Core',
  'Growth & Metrics',
  'AI Fundamentals',
  'AI × Marketing',
] as const

const t = (
  term: string, category: string, def: string, example: string, ...match: string[]
): GlossaryTerm => ({ term, category, def, example, match: [term.toLowerCase(), ...match] })

export const GLOSSARY: GlossaryTerm[] = [
  // ---------- Marketing Core ----------
  t('Positioning', 'Marketing Core',
    'The specific place your product owns in the customer\'s mind versus alternatives.',
    '"Our positioning is the AI email tool for non-technical marketers."'),
  t('Value Proposition', 'Marketing Core',
    'The clear promise of the value a customer gets — why they should pick you.',
    '"The value proposition is simple: launch campaigns in hours, not weeks."', 'value prop'),
  t('Target Audience', 'Marketing Core',
    'The specific group of people a campaign or product is built to reach.',
    '"Our target audience is heads of growth at Series A startups."'),
  t('Persona', 'Marketing Core',
    'A fictional profile of a typical customer — goals, pains, habits — used to guide decisions.',
    '"For the \'busy founder\' persona, we lead with time savings."', 'buyer persona'),
  t('Segmentation', 'Marketing Core',
    'Splitting an audience into groups that get different messaging or offers.',
    '"Segmentation by usage let us send power users a very different email."'),
  t('Go-to-Market', 'Marketing Core',
    'The plan for how a product reaches customers: audience, channels, messaging, pricing.',
    '"Our go-to-market leans on partnerships instead of paid ads."', 'gtm', 'go to market'),
  t('Brand Equity', 'Marketing Core',
    'The commercial value of being known and trusted — why people pay more for a name.',
    '"Years of consistent content built brand equity we now monetize."'),
  t('Customer Journey', 'Marketing Core',
    'Every step someone takes from first hearing about you to buying and staying.',
    '"We mapped the customer journey and found drop-off at pricing."'),
  t('Call to Action', 'Marketing Core',
    'The specific next step you ask the audience to take.',
    '"Every landing page needs one call to action, not five."', 'cta'),
  t('Omnichannel', 'Marketing Core',
    'A consistent experience across all channels — store, web, email, social — as one system.',
    '"Omnichannel means the cart follows you from app to desktop."'),
  t('Differentiation', 'Marketing Core',
    'What makes you meaningfully different from competitors — the reason to choose you.',
    '"Our differentiation isn\'t features, it\'s onboarding speed."'),
  t('Social Proof', 'Marketing Core',
    'Evidence other people trust you — reviews, logos, case studies — used to reduce doubt.',
    '"Adding customer logos as social proof lifted signups 12%."'),

  // ---------- Growth & Metrics ----------
  t('Funnel', 'Growth & Metrics',
    'The stages people move through toward purchase — awareness, consideration, conversion.',
    '"The funnel leaks at consideration: traffic is fine, demos are not."', 'conversion funnel', 'top of funnel', 'bottom of funnel'),
  t('Conversion Rate', 'Growth & Metrics',
    'The percentage of people who take the desired action.',
    '"The landing page converts at 3.4% — above industry benchmark."'),
  t('CAC', 'Growth & Metrics',
    'Customer Acquisition Cost — total sales & marketing spend divided by new customers won.',
    '"Paid social CAC doubled, so we shifted budget to referrals."', 'customer acquisition cost'),
  t('LTV', 'Growth & Metrics',
    'Lifetime Value — the total revenue an average customer brings over the whole relationship.',
    '"With an LTV of $900 against a $150 CAC, we can spend aggressively."', 'lifetime value', 'ltv to cac'),
  t('Churn', 'Growth & Metrics',
    'The rate at which customers stop buying or cancel.',
    '"Monthly churn of 6% quietly caps our growth."', 'churn rate'),
  t('Retention', 'Growth & Metrics',
    'How well you keep customers active over time — the opposite of churn.',
    '"Improving day-30 retention beats any acquisition hack."'),
  t('Attribution', 'Growth & Metrics',
    'Working out which touchpoint deserves credit for a conversion.',
    '"Last-click attribution over-credits branded search."', 'attribution modeling'),
  t('A/B Testing', 'Growth & Metrics',
    'Showing two variants to similar audiences to measure which performs better.',
    '"We A/B tested the subject line and the loser cost us 20% opens."', 'a/b test', 'ab test', 'a b test', 'split test'),
  t('ROAS', 'Growth & Metrics',
    'Return On Ad Spend — revenue generated per unit of ad money.',
    '"A ROAS of 4 means every ad dollar returns four."', 'return on ad spend'),
  t('North Star Metric', 'Growth & Metrics',
    'The single metric that best captures the value you deliver, which the whole team drives.',
    '"Our north star metric is weekly active projects, not signups."'),
  t('Cohort', 'Growth & Metrics',
    'A group of users who started at the same time, tracked together to see behavior over time.',
    '"The January cohort retains 2x better — what changed?"', 'cohort analysis'),
  t('Product-Market Fit', 'Growth & Metrics',
    'When a product satisfies strong demand — customers pull it out of your hands.',
    '"Retention curves flattening is the classic product-market fit signal."', 'product market fit', 'pmf'),
  t('Growth Loop', 'Growth & Metrics',
    'A self-reinforcing cycle where usage creates new users (referrals, content, network effects).',
    '"Each shared report is a growth loop — viewers become signups."', 'flywheel'),

  // ---------- AI Fundamentals ----------
  t('Large Language Model', 'AI Fundamentals',
    'An AI trained on massive text data to understand and generate language (like GPT or Claude).',
    '"We use a large language model to draft first-pass ad copy."', 'llm', 'llms'),
  t('Generative AI', 'AI Fundamentals',
    'AI that creates new content — text, images, video — rather than just classifying data.',
    '"Generative AI cut our creative production time by 70%."', 'gen ai', 'genai'),
  t('Machine Learning', 'AI Fundamentals',
    'Systems that learn patterns from data instead of following hand-written rules.',
    '"Machine learning ranks leads by likelihood to convert."', 'ml'),
  t('Training Data', 'AI Fundamentals',
    'The examples a model learns from — its quality decides the model\'s quality.',
    '"Biased training data means biased outputs, full stop."', 'dataset'),
  t('Fine-tuning', 'AI Fundamentals',
    'Further training a pre-built model on your own data to specialize it.',
    '"We fine-tuned the model on our brand voice guidelines."', 'fine tuning', 'finetuning', 'fine-tuned', 'fine tuned'),
  t('Prompt Engineering', 'AI Fundamentals',
    'Crafting the instructions given to an AI to reliably get the output you want.',
    '"Good prompt engineering turned generic copy into on-brand copy."'),
  t('Hallucination', 'AI Fundamentals',
    'When an AI confidently states something false or invented.',
    '"We fact-check every AI draft because hallucination is a brand risk."', 'hallucinations', 'hallucinate'),
  t('RAG', 'AI Fundamentals',
    'Retrieval-Augmented Generation — the AI looks up your real documents before answering, reducing made-up answers.',
    '"The support bot uses RAG over our help center, so answers cite real docs."', 'retrieval augmented generation'),
  t('Inference', 'AI Fundamentals',
    'Running a trained model to get an output (as opposed to training it).',
    '"Inference costs scale with every user query, so we cache."'),
  t('Context Window', 'AI Fundamentals',
    'How much text a model can consider at once — its working memory.',
    '"The whole brand guide fits in the context window, so the AI stays on-voice."'),
  t('AI Agent', 'AI Fundamentals',
    'AI that doesn\'t just answer but takes multi-step actions toward a goal using tools.',
    '"An AI agent monitors spend and rebalances budgets overnight."', 'agentic', 'agents'),
  t('Guardrails', 'AI Fundamentals',
    'Rules and filters that keep AI outputs safe, on-brand, and within policy.',
    '"Guardrails stop the chatbot from discussing competitors or pricing."'),

  // ---------- AI × Marketing ----------
  t('Marketing Automation', 'AI × Marketing',
    'Software that runs repetitive marketing tasks — sends, triggers, scoring — automatically.',
    '"Marketing automation nurtures leads while the team sleeps."'),
  t('Personalization at Scale', 'AI × Marketing',
    'Using AI to tailor content per person across millions of users — a segment of one.',
    '"Personalization at scale means no two onboarding emails are identical."', 'personalization', 'hyper-personalization'),
  t('Predictive Analytics', 'AI × Marketing',
    'Using historical data to forecast behavior — who will buy, churn, or upgrade.',
    '"Predictive analytics flags at-risk accounts 30 days before churn."'),
  t('Churn Prediction', 'AI × Marketing',
    'Models that identify which customers are likely to leave, in time to save them.',
    '"Churn prediction feeds the win-back campaign automatically."'),
  t('Lead Scoring', 'AI × Marketing',
    'Ranking prospects by their likelihood to convert so sales focuses on the hottest.',
    '"AI lead scoring doubled demo-to-close by prioritizing intent signals."'),
  t('Sentiment Analysis', 'AI × Marketing',
    'AI reading text (reviews, social) to judge whether opinion is positive or negative.',
    '"Sentiment analysis caught the backlash six hours before it trended."'),
  t('Dynamic Creative', 'AI × Marketing',
    'Ads assembled on the fly — headline, image, offer — matched to each viewer.',
    '"Dynamic creative tests thousands of ad combinations we\'d never build by hand."', 'dynamic creative optimization', 'dco'),
  t('Lookalike Audience', 'AI × Marketing',
    'A new audience modeled by AI to resemble your best existing customers.',
    '"We seeded a lookalike audience from our top 500 LTV customers."', 'lookalike'),
  t('Propensity Model', 'AI × Marketing',
    'A model scoring how likely each person is to take a specific action (buy, click, churn).',
    '"The propensity model decides who gets the discount — and who doesn\'t need one."'),
  t('Recommendation Engine', 'AI × Marketing',
    'AI suggesting the next product/content per user, based on behavior patterns.',
    '"The recommendation engine drives 30% of order value."', 'recommendation system', 'recommender'),
  t('Conversational AI', 'AI × Marketing',
    'Chat and voice AI that handles customer conversations — support, qualification, sales.',
    '"Conversational AI qualifies leads on the pricing page at 2am."', 'chatbot', 'ai chatbot'),
  t('Synthetic Data', 'AI × Marketing',
    'Artificially generated data used to test or train systems without touching private customer data.',
    '"We validated the model on synthetic data before touching real PII."'),
]

/** term pairs for "duel" drills: compare & contrast */
export const TERM_DUELS: [string, string][] = [
  ['CAC', 'LTV'],
  ['Churn', 'Retention'],
  ['Positioning', 'Differentiation'],
  ['Fine-tuning', 'RAG'],
  ['A/B Testing', 'Predictive Analytics'],
  ['Segmentation', 'Personalization at Scale'],
  ['Machine Learning', 'Generative AI'],
  ['Funnel', 'Growth Loop'],
  ['Lead Scoring', 'Propensity Model'],
  ['Conversion Rate', 'ROAS'],
]

/** Has this term ever been spoken in a recorded session? */
export function termMastered(term: GlossaryTerm, sessions: SessionRecord[]): boolean {
  return sessions.some((s) => {
    const hay = ' ' + s.transcript.toLowerCase().replace(/[^a-z0-9'\- ]+/g, ' ').replace(/\s+/g, ' ') + ' '
    return term.match.some((m) => hay.includes(' ' + m + ' '))
  })
}

export function masteryStats(sessions: SessionRecord[]) {
  const mastered = GLOSSARY.filter((g) => termMastered(g, sessions))
  return { mastered: mastered.length, total: GLOSSARY.length, masteredSet: new Set(mastered.map((m) => m.term)) }
}

/** pick n terms, preferring ones not yet mastered */
export function pickDrillTerms(n: number, sessions: SessionRecord[]): GlossaryTerm[] {
  const { masteredSet } = masteryStats(sessions)
  const fresh = GLOSSARY.filter((g) => !masteredSet.has(g.term))
  const pool = fresh.length >= n ? fresh : GLOSSARY
  const out: GlossaryTerm[] = []
  const used = new Set<number>()
  while (out.length < n && used.size < pool.length) {
    const i = Math.floor(Math.random() * pool.length)
    if (used.has(i)) continue
    used.add(i)
    out.push(pool[i])
  }
  return out
}

/** Ad-hoc, repeatable terminology drill lessons (launched from Learn tab) */
export function termDrillLesson(mode: NonNullable<Lesson['termMode']>): Lesson {
  const cfg = {
    explain: { title: 'Term Sprint', emoji: '⚡️', min: 12, max: 35, xp: 15 },
    use3: { title: 'Use It or Lose It', emoji: '🎯', min: 35, max: 70, xp: 25 },
    eli5: { title: 'No-Jargon Zone', emoji: '🧸', min: 20, max: 45, xp: 20 },
    duel: { title: 'Term Duel', emoji: '🥊', min: 25, max: 60, xp: 20 },
  }[mode]
  return {
    id: `drill-term-${mode}`,
    unitId: 'drill',
    title: cfg.title,
    emoji: cfg.emoji,
    minSeconds: cfg.min,
    maxSeconds: cfg.max,
    prepSeconds: 6,
    promptKind: 'term',
    passScore: 60,
    xp: cfg.xp,
    termMode: mode,
  }
}
