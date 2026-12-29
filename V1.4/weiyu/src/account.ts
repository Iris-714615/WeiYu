import { trackProductEvent } from './product-data'

export type AccountMode = 'guest' | 'local'
export type AccountProfile = {
  id: string
  mode: AccountMode
  displayName: string
  createdAt: string
  lastSeenAt: string
}

const accountKey = 'weiyu.account.v1'
const deviceKey = 'weiyu.device.v1'

function makeId(prefix: string) {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `${prefix}_${random}`
}

export function readAccount(): AccountProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const value = JSON.parse(window.localStorage.getItem(accountKey) ?? 'null')
    if (!value || typeof value.id !== 'string' || typeof value.displayName !== 'string') return null
    return value as AccountProfile
  } catch {
    return null
  }
}

export function ensureLocalAccount(displayName = ''): AccountProfile {
  const current = readAccount()
  const now = new Date().toISOString()
  if (current) {
    const next = { ...current, displayName: displayName || current.displayName, lastSeenAt: now }
    window.localStorage.setItem(accountKey, JSON.stringify(next))
    return next
  }
  const account: AccountProfile = { id: makeId('local'), mode: 'local', displayName, createdAt: now, lastSeenAt: now }
  window.localStorage.setItem(accountKey, JSON.stringify(account))
  trackProductEvent('account_created_local', { mode: account.mode })
  return account
}

export function readDeviceId() {
  if (typeof window === 'undefined') return 'server'
  const existing = window.localStorage.getItem(deviceKey)
  if (existing) return existing
  const id = makeId('device')
  window.localStorage.setItem(deviceKey, id)
  return id
}

export function accountLabel(account: AccountProfile | null, lang: 'ja' | 'ko' | 'zh' | 'en') {
  if (!account) return lang === 'ja' ? 'ゲスト' : lang === 'ko' ? '게스트' : lang === 'en' ? 'Guest' : '访客'
  return account.displayName || (lang === 'ja' ? 'この端末のあなた' : lang === 'ko' ? '이 기기의 나' : lang === 'en' ? 'You on this device' : '这台设备上的你')
}
