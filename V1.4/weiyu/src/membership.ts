export type MembershipPlan = 'free' | 'plus' | 'premium'
export type MembershipStatus = 'free' | 'preview'

export type MembershipState = {
  plan: MembershipPlan
  status: MembershipStatus
  startedAt: string | null
  expiresAt: string | null
}

const key = 'weiyu.membership.v1'
const previewDays = 7

const empty: MembershipState = {
  plan: 'free',
  status: 'free',
  startedAt: null,
  expiresAt: null,
}

function parse(value: unknown): MembershipState {
  if (!value || typeof value !== 'object') return empty
  const item = value as Partial<MembershipState>
  const plan = item.plan === 'plus' || item.plan === 'premium' ? item.plan : 'free'
  const status = item.status === 'preview' ? 'preview' : 'free'
  return {
    plan,
    status: plan === 'free' ? 'free' : status,
    startedAt: typeof item.startedAt === 'string' ? item.startedAt : null,
    expiresAt: typeof item.expiresAt === 'string' ? item.expiresAt : null,
  }
}

export function readMembership(now = Date.now()): MembershipState {
  if (typeof window === 'undefined') return empty
  try {
    const stored = parse(JSON.parse(window.localStorage.getItem(key) ?? 'null'))
    if (stored.status === 'preview' && stored.expiresAt && new Date(stored.expiresAt).getTime() <= now) {
      window.localStorage.setItem(key, JSON.stringify(empty))
      return empty
    }
    return stored
  } catch {
    return empty
  }
}

export function startMembershipPreview(plan: Exclude<MembershipPlan, 'free'>, now = Date.now()): MembershipState {
  const startedAt = new Date(now).toISOString()
  const expiresAt = new Date(now + previewDays * 24 * 60 * 60 * 1000).toISOString()
  const state: MembershipState = { plan, status: 'preview', startedAt, expiresAt }
  if (typeof window !== 'undefined') window.localStorage.setItem(key, JSON.stringify(state))
  return state
}

export function membershipPlanName(lang: 'ja' | 'ko' | 'zh' | 'en', plan: MembershipPlan) {
  if (plan === 'free') return { ja: '無料', ko: '무료', zh: '免费', en: 'Free' }[lang]
  if (plan === 'plus') return { ja: 'Night Plus', ko: 'Night Plus', zh: 'Night Plus', en: 'Night Plus' }[lang]
  return { ja: 'Between Us', ko: 'Between Us', zh: 'Between Us', en: 'Between Us' }[lang]
}

export function membershipStatusLabel(lang: 'ja' | 'ko' | 'zh' | 'en', state: MembershipState) {
  if (state.status === 'preview') return { ja: '7日間プレビュー中', ko: '7일 프리뷰 이용 중', zh: '7 晚体验中', en: 'Seven-night preview' }[lang]
  return { ja: '無料で利用中', ko: '무료 이용 중', zh: '免费体验中', en: 'Free experience' }[lang]
}

export function daysRemaining(state: MembershipState, now = Date.now()) {
  if (!state.expiresAt || state.status !== 'preview') return 0
  return Math.max(0, Math.ceil((new Date(state.expiresAt).getTime() - now) / (24 * 60 * 60 * 1000)))
}

export function canUseVoiceLetter(state: MembershipState, savedLetterCount: number) {
  return state.plan !== 'free' || savedLetterCount < 1
}

export function canSaveDeepMemory(state: MembershipState, savedMemoryCount: number) {
  return state.plan !== 'free' || savedMemoryCount < 3
}

export function membershipFeatureLabels(lang: 'ja' | 'ko' | 'zh' | 'en') {
  return lang === 'ja'
    ? ['声の手紙', '深い記憶', '夜の儀式']
    : lang === 'ko'
      ? ['목소리 편지', '깊은 기억', '밤의 루틴']
      : lang === 'en'
        ? ['Voice letters', 'Deeper memory', 'Nightly ritual']
        : ['专属语音信', '深层记忆', '夜间仪式']
}
