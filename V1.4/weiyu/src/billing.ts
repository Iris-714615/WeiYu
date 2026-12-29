import type { MembershipPlan } from './membership'
import type { Lang } from './words'

// A saved preference never grants benefits or represents a transaction.
type CheckoutIntent = { id: string; plan: Exclude<MembershipPlan, 'free'>; lang: Lang; createdAt: string; status: 'ready' }
const key = 'weiyu.checkout-intent.v1'
export function readCheckoutIntent(): CheckoutIntent | null {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    return value?.status === 'ready' && typeof value.id === 'string' && ['plus','premium'].includes(value.plan)
      && ['ja','ko','zh','en'].includes(value.lang) && Number.isFinite(Date.parse(value.createdAt)) ? value : null
  } catch { return null }
}

export function createCheckoutIntent(plan: MembershipPlan, lang: Lang) {
  if (plan !== 'plus' && plan !== 'premium') return null
  const existing = readCheckoutIntent()
  if (existing?.plan === plan) return existing
  const intent: CheckoutIntent = { id: crypto.randomUUID(), plan, lang, createdAt: new Date().toISOString(), status: 'ready' }
  localStorage.setItem(key, JSON.stringify(intent))
  return intent
}

export function forgetCheckoutIntent() {
  localStorage.removeItem(key)
  localStorage.removeItem('weiyu.plan.intent')
}
