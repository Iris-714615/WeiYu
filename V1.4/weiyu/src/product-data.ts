import type { Lang } from './words'
import { ids, type Person } from './cast'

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

const supportedLanguages: Lang[] = ['ja', 'ko', 'zh', 'en']

const profileKey = 'weiyu.profile.v1'
const eventKey = 'weiyu.product-events.v1'
const dailyKey = 'weiyu.daily-history.v1'

export type DailyMoodId = 'tired' | 'soft' | 'good'

export type DailyCheckin = {
  date: string
  lang: Lang
  person: Person
  mood: string
  moodId?: DailyMoodId
}

const dailyMoodLabels: Record<Lang, Record<DailyMoodId, string>> = {
  ja: { tired: '少し疲れた', soft: '安心したい', good: 'うれしいことがあった' },
  ko: { tired: '조금 지쳤어요', soft: '안심하고 싶어요', good: '좋은 일이 있었어요' },
  zh: { tired: '有点累', soft: '想被安稳地接住', good: '发生了一件小好事' },
  en: { tired: 'A little tired', soft: 'I need softness', good: 'Something good happened' },
}

export function dailyMoodLabel(lang: Lang, moodId: DailyMoodId) {
  return dailyMoodLabels[lang][moodId]
}

export function dailyMoodId(lang: Lang, mood: string): DailyMoodId | null {
  const normalized = mood.trim()
  for (const id of ['tired', 'soft', 'good'] as DailyMoodId[]) {
    if (dailyMoodLabels[lang][id] === normalized) return id
  }
  return null
}

export function normalizedDailyMood(entry: DailyCheckin): DailyMoodId | null {
  return entry.moodId ?? dailyMoodId(entry.lang, entry.mood)
}

export function readOnboardingProfile(): OnboardingProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const value = JSON.parse(window.localStorage.getItem(profileKey) ?? 'null')
    if (value?.completed !== true || value.adultConfirmed !== true) return null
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

const privateEventKey = /(text|content|message|prompt|reply|email|phone|token|secret|key|audio|transcript|memory|letter)/i

function safeEventProps(detail: Record<string, string | number | boolean>) {
  return Object.fromEntries(Object.entries(detail).filter(([key, value]) => {
    if (privateEventKey.test(key)) return false
    if (typeof value === 'string') return value.length <= 80
    return typeof value === 'number' || typeof value === 'boolean'
  }))
}

export function trackProductEvent(event: string, detail: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined') return
  const safeEvent = /^[a-z][a-z0-9_.-]{1,63}$/.test(event) ? event : 'unknown'
  const safeDetail = safeEventProps(detail)
  try {
    const current = JSON.parse(window.localStorage.getItem(eventKey) ?? '[]')
    const events = Array.isArray(current) ? current : []
    events.push({ event: safeEvent, detail: safeDetail, at: new Date().toISOString() })
    window.localStorage.setItem(eventKey, JSON.stringify(events.slice(-200)))
  } catch {
    // Product analytics must never block the experience.
  }
  void fetch('/api/events/track', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ event: safeEvent, props: safeDetail }),
    keepalive: true,
  }).catch(() => undefined)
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

export function readDailyCheckins(): DailyCheckin[] {
  if (typeof window === 'undefined') return []
  try {
    const value = JSON.parse(window.localStorage.getItem(dailyKey) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((entry): entry is DailyCheckin =>
      entry && typeof entry.date === 'string' && supportedLanguages.includes(entry.lang) && ids.includes(entry.person) && typeof entry.mood === 'string' && (entry.moodId === undefined || entry.moodId === 'tired' || entry.moodId === 'soft' || entry.moodId === 'good'),
    )
  } catch {
    return []
  }
}

export function readLatestDailyCheckin(lang: Lang, person?: Person) {
  const entries = readDailyCheckins().filter((entry) => entry.lang === lang && (!person || entry.person === person))
  return [...entries].sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
}

export function readLatestDailyCheckinForPerson(person: Person) {
  const entries = readDailyCheckins().filter((entry) => entry.person === person)
  return [...entries].sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
}

export function saveDailyCheckin(entry: DailyCheckin) {
  if (typeof window === 'undefined') return
  // A daily ritual belongs to the companion and calendar day, even if the user changes UI language.
  // Replacing the existing row keeps streaks and the next-day prompt from double counting one return.
  const entries = readDailyCheckins().filter((item) => !(item.date === entry.date && item.person === entry.person))
  window.localStorage.setItem(dailyKey, JSON.stringify([...entries, entry].slice(-120)))
}

export function dailyStreak(entries: DailyCheckin[], now = new Date()) {
  const dates = new Set(entries.map((entry) => entry.date))
  const cursor = new Date(now)
  const today = cursor.toLocaleDateString('sv-SE')
  if (!dates.has(today)) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (dates.has(cursor.toLocaleDateString('sv-SE'))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function productEventCount(event: string) {
  return readProductEvents().filter((entry) => entry?.event === event).length
}
export function exportProductData() {
  if (typeof window === 'undefined') return '{}'
  const data: Record<string, unknown> = {}
  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index)
    if (!key?.startsWith('weiyu.')) continue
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
  keys.forEach((key) => { window.localStorage.removeItem(key) })
}
