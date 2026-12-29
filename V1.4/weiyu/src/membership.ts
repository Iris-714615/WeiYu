import { resolveEntitlements } from './entitlements'
export type MembershipPlan = 'free' | 'plus' | 'premium'
export type MembershipStatus = 'free' | 'preview' | 'paused' | 'expired' | 'active'

export type MembershipState = {
  plan: MembershipPlan
  status: MembershipStatus
  startedAt: string | null
  expiresAt: string | null
  source?: 'local' | 'commerce'
}

const key = 'weiyu.membership.v1'
const serverKeyPrefix = 'weiyu.membership.server.v1.'
const currentAccountKey = 'weiyu.membership.account-id.v1'
const legacyAccountId = '__legacy__'
function serverKey(accountId: string) { return accountId === legacyAccountId ? 'weiyu.membership.server.v1' : serverKeyPrefix + accountId }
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
    const accountId = localStorage.getItem(currentAccountKey)
    const server = accountId
      ? JSON.parse(localStorage.getItem(serverKey(accountId)) ?? 'null') as Partial<MembershipState> | null
      : null
    if (server?.status === 'active' && server.source === 'commerce' && (server.plan === 'plus' || server.plan === 'premium')) {
      return { plan: server.plan, status: 'active', startedAt: null, expiresAt: null, source: 'commerce' }
    }
    const state = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!state || !['plus', 'premium'].includes(state.plan) || !['preview', 'paused'].includes(state.status)) return empty
    const start = Date.parse(state.startedAt)
    const end = Date.parse(state.expiresAt)
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > now || end <= start || end - start > duration) return empty
    return { plan: state.plan, startedAt: state.startedAt, expiresAt: state.expiresAt, status: end <= now ? 'expired' : state.status, source: 'local' }
  } catch { return empty }
}

/** Refresh the client-side entitlement cache from the signed-in Commerce session. */
export async function refreshMembershipFromCommerce(): Promise<MembershipState> {
  if (typeof window === 'undefined') return empty
  try {
    const response = await fetch('/api/commerce/session', { credentials: 'same-origin', cache: 'no-store' })
    const payload = await response.json().catch(() => null) as { signedIn?: boolean; accountId?: string; planTier?: string } | null
    const previousAccountId = localStorage.getItem(currentAccountKey)
    if (!response.ok || payload?.signedIn !== true) {
      if (previousAccountId) localStorage.removeItem(serverKey(previousAccountId))
      localStorage.removeItem(currentAccountKey)
      return readMembership()
    }
    const accountId = typeof payload.accountId === 'string' && payload.accountId ? payload.accountId : legacyAccountId
    if (previousAccountId && previousAccountId !== accountId) localStorage.removeItem(serverKey(previousAccountId))
    localStorage.setItem(currentAccountKey, accountId)
    const tier = (payload.planTier ?? '').toLowerCase()
    const plan = tier.includes('between-us') || tier.includes('premium') ? 'premium' : tier.includes('night-plus') || tier.includes('plus') ? 'plus' : null
    if (!plan) {
      localStorage.removeItem(serverKey(accountId))
      localStorage.removeItem(key)
      return empty
    }
    const next: MembershipState = { plan, status: 'active', startedAt: null, expiresAt: null, source: 'commerce' }
    localStorage.setItem(serverKey(accountId), JSON.stringify(next))
    return next
  } catch {
    return readMembership()
  }
}

export function startMembershipPreview(plan: Exclude<MembershipPlan, 'free'>, now = Date.now()): MembershipState {
  const current = readMembership(now)
  if (current.status === 'expired' || current.status === 'active' || (plan !== 'plus' && plan !== 'premium')) return current
  const next: MembershipState = {
    plan, status: 'preview', startedAt: current.startedAt ?? new Date(now).toISOString(),
    expiresAt: current.expiresAt ?? new Date(now + duration).toISOString(), source: 'local',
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
