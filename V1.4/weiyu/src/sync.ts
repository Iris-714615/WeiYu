import { readAccount, readDeviceId } from './account'
import { exportProductData, trackProductEvent } from './product-data'

export type SyncSnapshot = {
  schema: 1
  accountId: string
  deviceId: string
  exportedAt: string
  checksum: string
  data: Record<string, unknown>
}

const syncKey = 'weiyu.sync.v1'

async function digest(value: string) {
  if (typeof crypto === 'undefined' || !crypto.subtle) return value.length.toString(16)
  const bytes = new TextEncoder().encode(value)
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash)).map((part) => part.toString(16).padStart(2, '0')).join('')
}

export async function createSyncSnapshot(): Promise<SyncSnapshot> {
  const account = readAccount()
  const raw = exportProductData()
  const parsed = JSON.parse(raw) as { data?: Record<string, unknown> }
  const data = parsed.data ?? {}
  const checksum = await digest(JSON.stringify(data))
  const snapshot: SyncSnapshot = {
    schema: 1,
    accountId: account?.id ?? 'guest',
    deviceId: readDeviceId(),
    exportedAt: new Date().toISOString(),
    checksum,
    data,
  }
  window.localStorage.setItem(syncKey, JSON.stringify({ ...snapshot, savedAt: Date.now() }))
  trackProductEvent('sync_snapshot_created', { keys: Object.keys(data).length })
  return snapshot
}

export async function validateSyncSnapshot(value: unknown) {
  if (!value || typeof value !== 'object') return { ok: false, reason: 'invalid' as const }
  const snapshot = value as Partial<SyncSnapshot>
  if (snapshot.schema !== 1 || !snapshot.data || typeof snapshot.data !== 'object' || typeof snapshot.checksum !== 'string') return { ok: false, reason: 'unsupported' as const }
  const checksum = await digest(JSON.stringify(snapshot.data))
  if (checksum !== snapshot.checksum) return { ok: false, reason: 'checksum' as const }
  return { ok: true, snapshot: snapshot as SyncSnapshot }
}

export async function restoreSyncSnapshot(value: unknown) {
  const result = await validateSyncSnapshot(value)
  if (!result.ok) return result
  if (!result.ok || !result.snapshot) return { ok: false as const, reason: 'invalid' as const }
  const entries = Object.entries(result.snapshot.data)
  for (const [key, data] of entries) {
    if (key.startsWith('weiyu.')) window.localStorage.setItem(key, JSON.stringify(data))
  }
  window.localStorage.setItem(syncKey, JSON.stringify({ ...result.snapshot, restoredAt: Date.now(), restoredOnDevice: readDeviceId() }))
  trackProductEvent('sync_snapshot_restored', { keys: entries.length })
  window.dispatchEvent(new Event('weiyu:sync-restored'))
  return { ok: true as const, snapshot: result.snapshot }
}

export function readLastSyncSnapshot() {
  if (typeof window === 'undefined') return null
  try {
    const value = JSON.parse(window.localStorage.getItem(syncKey) ?? 'null')
    return value && typeof value.checksum === 'string' ? value as SyncSnapshot & { savedAt?: number; restoredAt?: number } : null
  } catch {
    return null
  }
}
