import { createSyncSnapshot, restoreSyncSnapshot, validateSyncSnapshot, type SyncSnapshot } from './sync'

export type AccountSyncRead = {
  snapshot: SyncSnapshot | null
  revision: number
  updated: number | null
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

export async function uploadAccountSync(expectedRevision = 0) {
  const snapshot = await createSyncSnapshot()
  if (!Object.keys(snapshot.data).length) throw new Error('sync_empty')
  return readJson<AccountSyncRead>(await fetch('/api/commerce/weiyu/snapshot', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ snapshot, expectedRevision }),
  }))
}

export async function restoreAccountSync(): Promise<{ snapshot: SyncSnapshot; revision: number } | null> {
  const remote = await readAccountSync()
  if (!remote?.snapshot) return null
  const snapshot = await validateSyncSnapshot(remote.snapshot)
  if (!snapshot || !await restoreSyncSnapshot(snapshot)) throw new Error('sync_invalid')
  return { snapshot, revision: remote.revision }
}
