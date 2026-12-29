import type { MembershipState, MembershipPlan } from './membership'

// These are local album capacities per companion. Reading existing items is always available.
export const capacity = {
  free: { memories: 3, letters: 1 },
  plus: { memories: 12, letters: 7 },
  premium: { memories: 60, letters: 30 },
} as const

export function resolveEntitlements(state: MembershipState, now = Date.now()) {
  const valid = state.status === 'active' || (state.status === 'preview' && state.startedAt && state.expiresAt
    && Date.parse(state.startedAt) <= now && Date.parse(state.expiresAt) > now)
  const plan: MembershipPlan = valid && (state.plan === 'plus' || state.plan === 'premium') ? state.plan : 'free'
  return { plan, ...capacity[plan] }
}


