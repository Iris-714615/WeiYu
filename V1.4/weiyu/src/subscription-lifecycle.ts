import { pauseMembershipPreview, readMembership, startMembershipPreview, type MembershipPlan } from './membership'
import { trackProductEvent } from './product-data'
import type { Lang } from './words'

export function changePreview(action: MembershipPlan | 'resume', lang: Lang, now = Date.now()) {
  const current = readMembership(now)
  if (current.status === 'expired') return current
  if (action === 'resume' && current.status !== 'paused') return current
  const target = action === 'resume' ? current.plan : action
  const next = target === 'free' ? pauseMembershipPreview(now) : startMembershipPreview(target, now)
  if (current.status !== next.status || current.plan !== next.plan) {
    trackProductEvent('membership_preview_changed', { from: current.status, to: next.status, plan: next.plan, language: lang })
  }
  return next
}
