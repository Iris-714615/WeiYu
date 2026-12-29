import type { MembershipState, MembershipPlan } from './membership'

export type Entitlement = 'chat_basic' | 'memory_deep' | 'voice_letter' | 'relationship_history' | 'sync'
export type EntitlementState = { plan: MembershipPlan; active: boolean; features: Entitlement[]; source: 'local-preview' | 'server-pending' }

export function resolveEntitlements(state: MembershipState): EntitlementState {
  if (state.status === 'preview' && state.plan !== 'free') return { plan: state.plan, active: true, source: 'local-preview', features: ['chat_basic', 'memory_deep', 'voice_letter', 'relationship_history', 'sync'] }
  return { plan: 'free', active: true, source: 'local-preview', features: ['chat_basic', 'relationship_history'] }
}

export function entitlementCopy(lang: 'ja' | 'ko' | 'zh' | 'en', state: EntitlementState) {
  const labels = { ja: '無料体験の権限を確認済み', ko: '무료 프리뷰 권한 확인됨', en: 'Preview entitlements checked', zh: '已检查预览权益' }
  return `${labels[lang]} · ${state.features.length}`
}
