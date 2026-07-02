/**
 * Career vocabulary the analyzer listens for. Multi-word phrases are matched
 * against the normalized transcript. Extend freely — this is what powers the
 * "did you actually use professional terminology" score.
 */

export const MARKETING_TERMS = [
  'go-to-market', 'gtm', 'positioning', 'value proposition', 'target audience',
  'segmentation', 'persona', 'funnel', 'top of funnel', 'bottom of funnel',
  'conversion rate', 'cac', 'customer acquisition cost', 'ltv', 'lifetime value',
  'retention', 'churn', 'engagement rate', 'brand awareness', 'brand equity',
  'demand generation', 'lead generation', 'nurture', 'attribution',
  'a/b test', 'a b test', 'ab test', 'ctr', 'click-through rate', 'roi', 'roas',
  'kpi', 'okr', 'north star metric', 'growth loop', 'flywheel', 'virality',
  'organic', 'paid media', 'earned media', 'owned media', 'seo', 'sem',
  'content strategy', 'copywriting', 'call to action', 'cta', 'landing page',
  'campaign', 'omnichannel', 'customer journey', 'touchpoint', 'activation',
  'product-market fit', 'differentiation', 'competitive advantage', 'moat',
  'messaging', 'storytelling', 'social proof', 'influencer', 'community-led',
  'product-led growth', 'plg', 'referral', 'cohort', 'benchmark', 'market share',
  'pricing strategy', 'upsell', 'cross-sell', 'personalization', 'audience insight',
]

export const AI_TERMS = [
  'machine learning', 'deep learning', 'neural network', 'large language model',
  'llm', 'generative ai', 'gen ai', 'foundation model', 'transformer',
  'fine-tuning', 'fine tuning', 'prompt engineering', 'prompt', 'inference',
  'training data', 'dataset', 'hallucination', 'grounding', 'rag',
  'retrieval augmented generation', 'embedding', 'vector database', 'context window',
  'token', 'multimodal', 'computer vision', 'nlp', 'natural language processing',
  'recommendation system', 'predictive analytics', 'automation', 'agent',
  'agentic', 'copilot', 'chatbot', 'model evaluation', 'benchmark', 'latency',
  'api', 'open source', 'closed source', 'alignment', 'responsible ai',
  'ai ethics', 'bias', 'guardrails', 'human in the loop', 'synthetic data',
  'personalization at scale', 'sentiment analysis', 'churn prediction',
  'lookalike audience', 'dynamic creative', 'marketing automation',
  'attribution modeling', 'propensity model', 'data pipeline', 'analytics',
]

export const FILLER_WORDS = [
  'um', 'uh', 'umm', 'uhh', 'er', 'ah', 'hmm', 'like', 'you know', 'i mean',
  'basically', 'actually', 'literally', 'kind of', 'sort of', 'so yeah',
  'right?', 'okay so', 'well', 'stuff like that', 'things like that', 'whatever',
]

/** words that don't count as crutch words even when repeated a lot */
export const COMMON_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'to', 'of', 'in', 'on', 'at', 'for',
  'with', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'i', 'we', 'you',
  'they', 'he', 'she', 'it', 'my', 'our', 'your', 'their', 'that', 'this',
  'these', 'those', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'can', 'could', 'should', 'as', 'if', 'then', 'than', 'because', 'about',
  'into', 'from', 'up', 'down', 'out', 'over', 'not', 'no', 'yes', 'more',
  'very', 'also', 'just', 'what', 'which', 'who', 'when', 'where', 'how',
  'there', 'here', 'all', 'some', 'any', 'one', 'two', 'me', 'us', 'them', 'am',
])
