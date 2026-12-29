import { createSyncSnapshot, restoreSyncSnapshot, validateSyncSnapshot, type SyncSnapshot } from './sync'

const accountSyncEnabledKey = 'weiyu.account-sync.enabled'
const accountSyncBaselineKey = 'weiyu.account-sync.baseline.v1'

type AccountSyncBaseline = { revision: number; checksum: string; updated: number | null }

export type AccountSyncRead = {
  snapshot: SyncSnapshot | null
  revision: number
  updated: number | null
}

export function accountSyncEnabled() {
  return typeof localStorage !== 'undefined' && localStorage.getItem(accountSyncEnabledKey) === '1'
}

export function setAccountSyncEnabled(enabled: boolean) {
  if (enabled) localStorage.setItem(accountSyncEnabledKey, '1')
  else {
    localStorage.removeItem(accountSyncEnabledKey)
    localStorage.removeItem(accountSyncBaselineKey)
  }
}

function readBaseline(): AccountSyncBaseline | null {
  try {
    const value = JSON.parse(localStorage.getItem(accountSyncBaselineKey) ?? 'null') as Partial<AccountSyncBaseline> | null
    if (!value || typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision) || value.revision < 0 || typeof value.checksum !== 'string') return null
    return { revision: value.revision, checksum: value.checksum, updated: value.updated === null || Number.isFinite(value.updated) ? value.updated ?? null : null }
  } catch { return null }
}

function writeBaseline(result: AccountSyncRead) {
  if (!result.snapshot) return
  localStorage.setItem(accountSyncBaselineKey, JSON.stringify({ revision: result.revision, checksum: result.snapshot.checksum, updated: result.updated }))
}

async function readJson<T>(response: Response): Promise<T> {
  const value = await response.json().catch(() => null)
  if (!response.ok) throw new Error(typeof value?.error === 'string' ? value.error : 'sync_failed')
  return value as T
}

export async function readAccountSync(): Promise<AccountSyncRead | null> {
  const session = await readJson<{ signedIn?: boolean }>(await fetch('/api/commerce/session', { credentials: 'same-origin', cache: 'no-store' }))
  if (session.signedIn !== true) return null
  return readJson<AccountSyncRead>(await fetch('/api/commerce/weiyu/snapshot', { credentials: 'same-origin', cache: 'no-store' }))
}

export async function uploadAccountSync(expectedRevision = 0, snapshot?: SyncSnapshot) {
  const next = snapshot ?? await createSyncSnapshot()
  if (!Object.keys(next.data).length) throw new Error('sync_empty')
  const result = await readJson<AccountSyncRead>(await fetch('/api/commerce/weiyu/snapshot', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ snapshot: next, expectedRevision }),
  }))
  writeBaseline(result)
  return result
}

export async function deleteAccountSync() {
  await readJson<{ deleted: boolean }>(await fetch('/api/commerce/weiyu/snapshot', {
    method: 'DELETE',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  }))
  localStorage.removeItem(accountSyncBaselineKey)
}

export async function restoreAccountSync(): Promise<{ snapshot: SyncSnapshot; revision: number } | null> {
  const remote = await readAccountSync()
  if (!remote?.snapshot) return null
  const snapshot = await validateSyncSnapshot(remote.snapshot)
  if (!snapshot || !await restoreSyncSnapshot(snapshot)) throw new Error('sync_invalid')
  writeBaseline(remote)
  return { snapshot, revision: remote.revision }
}

/**
 * Best-effort background sync. It is opt-in and refuses to overwrite a remote
 * change that was made after this device last acknowledged a snapshot.
 */
export async function syncAccountSnapshot(): Promise<'disabled' | 'signed_out' | 'empty' | 'unchanged' | 'uploaded' | 'conflict'> {
  if (!accountSyncEnabled()) return 'disabled'
  const remote = await readAccountSync()
  if (!remote) return 'signed_out'
  const snapshot = await createSyncSnapshot()
  if (!Object.keys(snapshot.data).length) return 'empty'
  const baseline = readBaseline()
  if (baseline?.revision === remote.revision && baseline.checksum === snapshot.checksum) return 'unchanged'
  if (!baseline && remote.snapshot) return 'conflict'
  if (baseline && (remote.revision !== baseline.revision || remote.snapshot?.checksum !== baseline.checksum)) return 'conflict'
  await uploadAccountSync(remote.revision, snapshot)
  return 'uploaded'
}



