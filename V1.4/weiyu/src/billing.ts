import type { MembershipPlan } from './membership'
import type { Lang } from './words'

export type CheckoutIntent = { id: string; plan: Exclude<MembershipPlan, 'free'>; lang: Lang; createdAt: string; status: 'ready' | 'submitted' | 'cancelled' }
const key = 'weiyu.checkout-intent.v1'
export function readCheckoutIntent(): CheckoutIntent | null { if (typeof window === 'undefined') return null; try { const value = JSON.parse(localStorage.getItem(key) ?? 'null'); return value && typeof value.id === 'string' ? value as CheckoutIntent : null } catch { return null } }
export function createCheckoutIntent(plan: Exclude<MembershipPlan, 'free'>, lang: Lang) { const intent: CheckoutIntent = { id: crypto.randomUUID(), plan, lang, createdAt: new Date().toISOString(), status: 'ready' }; localStorage.setItem(key, JSON.stringify(intent)); return intent }
export function updateCheckoutIntent(status: CheckoutIntent['status']) { const current = readCheckoutIntent(); if (!current) return null; const next = { ...current, status }; localStorage.setItem(key, JSON.stringify(next)); return next }
export function checkoutLabel(lang: Lang) { return { ja: '決済準備', ko: '결제 준비', en: 'Checkout ready', zh: '支付准备' }[lang] }
