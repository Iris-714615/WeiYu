import { resolveEntitlements } from './entitlements'
export type MembershipPlan = 'free' | 'plus' | 'premium'
export type MembershipStatus = 'free' | 'preview' | 'paused' | 'expired'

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

const duration = previewDays * 86_400_000
export function readMembership(now = Date.now()): MembershipState {
  if (typeof window === 'undefined') return empty
  try {
    const state = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!state || !['plus', 'premium'].includes(state.plan) || !['preview', 'paused'].includes(state.status)) return empty
    const start = Date.parse(state.startedAt)
    const end = Date.parse(state.expiresAt)
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > now || end <= start || end - start > duration) return empty
    return { plan: state.plan, startedAt: state.startedAt, expiresAt: state.expiresAt, status: end <= now ? 'expired' : state.status }
  } catch { return empty }
}

export function startMembershipPreview(plan: Exclude<MembershipPlan, 'free'>, now = Date.now()): MembershipState {
  const current = readMembership(now)
  if (current.status === 'expired' || (plan !== 'plus' && plan !== 'premium')) return current
  const next: MembershipState = {
    plan, status: 'preview', startedAt: current.startedAt ?? new Date(now).toISOString(),
    expiresAt: current.expiresAt ?? new Date(now + duration).toISOString(),
  }
  localStorage.setItem(key, JSON.stringify(next))
  return next
}

export function pauseMembershipPreview(now = Date.now()): MembershipState {
  const current = readMembership(now)
  if (current.status !== 'preview') return current
  const next = { ...current, status: 'paused' as const }
  localStorage.setItem(key, JSON.stringify(next))
  return next
}

export function membershipPlanName(lang: 'ja' | 'ko' | 'zh' | 'en', plan: MembershipPlan) {
  if (plan === 'free') return { ja: '無料', ko: '무료', zh: '免费', en: 'Free' }[lang]
  if (plan === 'plus') return { ja: 'Night Plus', ko: 'Night Plus', zh: 'Night Plus', en: 'Night Plus' }[lang]
  return { ja: 'Between Us', ko: 'Between Us', zh: 'Between Us', en: 'Between Us' }[lang]
}

export function canUseVoiceLetter(state: MembershipState, savedLetterCount: number) {
  return savedLetterCount < resolveEntitlements(state).letters
}

export function canSaveDeepMemory(state: MembershipState, savedMemoryCount: number) {
  return savedMemoryCount < resolveEntitlements(state).memories
}
