import type { Lang } from './words'
import type { Person } from './cast'

export type CompanionNeed = 'quiet' | 'clarity' | 'morning' | 'spark'

export type OnboardingProfile = {
  completed: boolean
  adultConfirmed: boolean
  need: CompanionNeed
  displayName: string
  language: Lang
  person: Person
  voiceEnabled: boolean
  createdAt: string
}

const profileKey = 'weiyu.profile.v1'
const eventKey = 'weiyu.product-events.v1'

export function readOnboardingProfile(): OnboardingProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const value = JSON.parse(window.localStorage.getItem(profileKey) ?? 'null')
    if (!value || value.completed !== true || value.adultConfirmed !== true) return null
    return value as OnboardingProfile
  } catch {
    return null
  }
}

export function saveOnboardingProfile(profile: OnboardingProfile) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(profileKey, JSON.stringify(profile))
  trackProductEvent('onboarding_completed', { need: profile.need, person: profile.person, language: profile.language })
}

export function trackProductEvent(event: string, detail: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined') return
  try {
    const current = JSON.parse(window.localStorage.getItem(eventKey) ?? '[]')
    const events = Array.isArray(current) ? current : []
    events.push({ event, detail, at: new Date().toISOString() })
    window.localStorage.setItem(eventKey, JSON.stringify(events.slice(-200)))
  } catch {
    // Product analytics must never block the experience.
  }
}

export function readProductEvents() {
  if (typeof window === 'undefined') return []
  try {
    const value = JSON.parse(window.localStorage.getItem(eventKey) ?? '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function exportProductData() {
  if (typeof window === 'undefined') return '{}'
  const data: Record<string, unknown> = {}
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (!key || !key.startsWith('weiyu.')) continue
    const raw = window.localStorage.getItem(key)
    try { data[key] = raw ? JSON.parse(raw) : null } catch { data[key] = raw }
  }
  return JSON.stringify({ exportedAt: new Date().toISOString(), product: 'WeiYu', data }, null, 2)
}

export function clearProductData() {
  if (typeof window === 'undefined') return
  const keys: string[] = []
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (key?.startsWith('weiyu.')) keys.push(key)
  }
  keys.forEach((key) => window.localStorage.removeItem(key))
}