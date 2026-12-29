import { createSyncSnapshot, restoreSyncSnapshot, validateSyncSnapshot, type SyncSnapshot } from './sync'

const accountSyncEnabledKey = 'weiyu.account-sync.enabled'
const accountSyncBaselinePrefix = 'weiyu.account-sync.baseline.v1.'
const accountSyncAccountKey = 'weiyu.account-sync.account-id.v1'
const legacyAccountId = '__legacy__'
const legacyBaselineKey = 'weiyu.account-sync.baseline.v1'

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
    const accountId = localStorage.getItem(accountSyncAccountKey)
    if (accountId) localStorage.removeItem(baselineKey(accountId))
    localStorage.removeItem(accountSyncAccountKey)
  }
}

function baselineKey(accountId: string) { return accountId === legacyAccountId ? 'weiyu.account-sync.baseline.v1' : accountSyncBaselinePrefix + accountId }

function readBaseline(accountId = localStorage.getItem(accountSyncAccountKey)): AccountSyncBaseline | null {
  try {
    const value = JSON.parse(accountId ? localStorage.getItem(baselineKey(accountId)) ?? 'null' : 'null') as Partial<AccountSyncBaseline> | null
    if (!value || typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision) || value.revision < 0 || typeof value.checksum !== 'string') return null
    return { revision: value.revision, checksum: value.checksum, updated: value.updated === null || Number.isFinite(value.updated) ? value.updated ?? null : null }
  } catch { return null }
}

function writeBaseline(result: AccountSyncRead, accountId = localStorage.getItem(accountSyncAccountKey)) {
  if (!result.snapshot || !accountId) return
  localStorage.setItem(baselineKey(accountId), JSON.stringify({ revision: result.revision, checksum: result.snapshot.checksum, updated: result.updated }))
}

async function readJson<T>(response: Response): Promise<T> {
  const value = await response.json().catch(() => null)
  if (!response.ok) throw new Error(typeof value?.error === 'string' ? value.error : 'sync_failed')
  return value as T
}

export async function readAccountSync(): Promise<AccountSyncRead | null> {
  const session = await readJson<{ signedIn?: boolean; accountId?: string }>(await fetch('/api/commerce/session', { credentials: 'same-origin', cache: 'no-store' }))
  const previousAccountId = localStorage.getItem(accountSyncAccountKey)
  if (session.signedIn !== true) {
    localStorage.removeItem(accountSyncAccountKey)
    return null
  }
  const accountId = typeof session.accountId === 'string' && session.accountId ? session.accountId : legacyAccountId
  if (previousAccountId && previousAccountId !== accountId) localStorage.removeItem(accountSyncAccountKey)
  localStorage.setItem(accountSyncAccountKey, accountId)
  const result = await readJson<AccountSyncRead>(await fetch('/api/commerce/weiyu/snapshot', { credentials: 'same-origin', cache: 'no-store' }))
  if (accountId !== legacyAccountId && result.snapshot?.checksum) {
    try {
      const legacy = JSON.parse(localStorage.getItem(legacyBaselineKey) ?? 'null') as Partial<AccountSyncBaseline> | null
      if (legacy?.checksum === result.snapshot.checksum && typeof legacy.revision === 'number') {
        localStorage.setItem(baselineKey(accountId), JSON.stringify({ revision: result.revision, checksum: result.snapshot.checksum, updated: result.updated }))
        localStorage.removeItem(legacyBaselineKey)
      }
    } catch { /* ignore malformed legacy state */ }
  }
  return result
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
  const accountId = localStorage.getItem(accountSyncAccountKey)
  if (accountId) localStorage.removeItem(baselineKey(accountId))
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





export type AccountSyncConflict = {
  local: SyncSnapshot
  remote: AccountSyncRead
  baseline: AccountSyncBaseline | null
}

export async function inspectAccountSyncConflict(): Promise<AccountSyncConflict | null> {
  const remote = await readAccountSync()
  if (!remote?.snapshot) return null
  const local = await createSyncSnapshot()
  const baseline = readBaseline()
  const changedRemotely = !baseline || remote.revision !== baseline.revision || remote.snapshot.checksum !== baseline.checksum
  const changedLocally = !baseline || local.checksum !== baseline.checksum
  if (!changedRemotely || !changedLocally) return null
  return { local, remote, baseline }
}
