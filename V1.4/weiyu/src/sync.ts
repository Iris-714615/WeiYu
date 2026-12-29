import { ids } from './cast'
import { memoryKey, preferenceKey, relationshipKey, migrateRelationship } from './bond'
import { promiseKey } from './check-in'
import { trackProductEvent } from './product-data'

const languages = ['ja', 'ko', 'zh', 'en']
export const maxBackupBytes = 10 * 1024 * 1024
export type SyncSnapshot = { schema: 2; exportedAt: string; checksum: string; data: Record<string, string> }
export type SyncSummary = {
  exportedAt: string
  records: number
  conversations: number
  memories: number
  relationships: number
  languages: string[]
  people: string[]
}
export function summarizeSyncSnapshot(snapshot: SyncSnapshot): SyncSummary {
  const keys = Object.keys(snapshot.data)
  const people = [...new Set(keys.map((key) => key.match(/^weiyu\.relationship\.([a-z]+)(?:\.|$)/)?.[1]).filter(Boolean) as string[])]
  const conversations = keys.filter((key) => key.startsWith('weiyu.conversation.')).length
  const memories = keys.filter((key) => key.endsWith('.memories')).reduce((total, key) => {
    try {
      const value = JSON.parse(snapshot.data[key])
      return total + (Array.isArray(value) ? value.length : 0)
    } catch { return total }
  }, 0)
  const languages = [...new Set(keys.map((key) => key.match(/^weiyu\.conversation\.([a-z]+)\./)?.[1]).filter(Boolean) as string[])]
  return { exportedAt: snapshot.exportedAt, records: keys.length, conversations, memories, relationships: people.length, languages, people }
}
const portable = new Set(['weiyu.person', 'weiyu.language', 'weiyu.lang', 'weiyu.profile.v1', 'weiyu.daily-history.v1'])
for (const id of ids) {
  const relationship = relationshipKey(id)
  for (const key of [relationship, memoryKey(id), preferenceKey(id), `${relationship}.on`, `${relationship}.off`,
    `weiyu.promise.${id}`, `weiyu.conversation-preferences.${id}.v1`, ...languages.map(lang => `weiyu.conversation.${lang}.${id}`)]) portable.add(key)
}

async function digest(data: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}

function valid(key: string, raw: string) {
  if (key === 'weiyu.person') return ids.some(id => id === raw)
  if (key === 'weiyu.language' || key === 'weiyu.lang') return languages.includes(raw)
  if (/\.(on|off)$/.test(key)) return raw === '1'
  const value = JSON.parse(raw)
  if (!value || typeof value !== 'object') return false
  if (key.endsWith('.memories')) return Array.isArray(value) && value.every(item =>
    typeof item?.text === 'string' && typeof item.id === 'string' && typeof item.date === 'string' && ['fact', 'letter'].includes(item.kind)
    && (item.lang === undefined || languages.includes(item.lang)) && (item.muted === undefined || typeof item.muted === 'boolean'))
  if (key === 'weiyu.daily-history.v1') return Array.isArray(value) && value.every(item =>
    typeof item?.date === 'string' && typeof item.mood === 'string' && ids.includes(item.person) && languages.includes(item.lang))
  if (key === 'weiyu.profile.v1') return ids.includes(value.person) && languages.includes(value.language) && typeof value.displayName === 'string'
    && ['quiet', 'clarity', 'morning', 'spark'].includes(value.need) && value.adultConfirmed === true && value.completed === true
  if (key.startsWith('weiyu.promise.')) return typeof value.text === 'string' && Number.isFinite(value.due)
  if (key.startsWith('weiyu.conversation.')) return Number.isFinite(value.savedAt) && Array.isArray(value.lines)
    && value.lines.every((line: { content: string; role: string }) => typeof line?.content === 'string' && ['user', 'assistant'].includes(line.role))
  if (key.endsWith('.preferences')) return typeof value.name === 'string' && typeof value.friend === 'boolean' && typeof value.quiet === 'boolean'
  if (key.startsWith('weiyu.conversation-preferences.')) return ['quiet', 'balanced', 'active'].includes(value.pace) && ['listen', 'balanced', 'lead'].includes(value.initiative)
  return Array.isArray(value.days) && value.days.every((day: unknown) => typeof day === 'string')
}

export async function createSyncSnapshot(): Promise<SyncSnapshot> {
  for (const id of ids) {
    migrateRelationship(id)
    promiseKey('ja', id)
  }
  const data: Record<string, string> = {}
  for (const key of portable) {
    const raw = localStorage.getItem(key)
    if (raw === null) continue
    if (!valid(key, raw)) throw Error('invalid local record')
    data[key] = raw
  }
  const snapshot = { schema: 2 as const, exportedAt: new Date().toISOString(), checksum: await digest(data), data }
  if (new Blob([JSON.stringify(snapshot)]).size > maxBackupBytes) throw Error('backup too large')
  return snapshot
}

export async function validateSyncSnapshot(input: unknown): Promise<SyncSnapshot | null> {
  try {
    if (!input || typeof input !== 'object') return null
    const { schema, data, checksum, exportedAt } = input as Record<string, unknown>
    if ((schema !== 1 && schema !== 2) || !data || typeof data !== 'object' || Array.isArray(data)) return null
    if (typeof exportedAt !== 'string' || !Number.isFinite(Date.parse(exportedAt))) return null
    if (new Blob([JSON.stringify(input)]).size > maxBackupBytes || await digest(data) !== checksum) return null
    const records: Record<string, string> = {}
    for (const [key, value] of Object.entries(data)) {
      if (!portable.has(key)) {
        if (schema === 1 && key.startsWith('weiyu.')) continue
        return null
      }
      const raw = schema === 1 && typeof value !== 'string' ? JSON.stringify(value) : value
      if (typeof raw !== 'string' || !valid(key, raw)) return null
      records[key] = raw
    }
    if (!Object.keys(records).length) return null
    return { schema: 2, exportedAt, data: records, checksum: await digest(records) }
  } catch { return null }
}

export async function restoreSyncSnapshot(input: unknown) {
  const snapshot = await validateSyncSnapshot(input)
  if (!snapshot) return false
  const before = new Map<string, string | null>()
  try {
    for (const [key, raw] of Object.entries(snapshot.data)) {
      const old = localStorage.getItem(key)
      localStorage.setItem(key, raw)
      before.set(key, old)
    }
  } catch {
    for (const [key, old] of [...before].reverse()) {
      if (old === null) localStorage.removeItem(key)
      else localStorage.setItem(key, old)
    }
    return false
  }
  trackProductEvent('sync_snapshot_restored', { keys: before.size })
  return true
}
