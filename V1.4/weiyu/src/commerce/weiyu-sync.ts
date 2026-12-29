import type { AccountContext } from './accounts.ts'
import { CommerceError, digest, now, sql, type Database } from './db.ts'

const maxSnapshotBytes = 10 * 1024 * 1024
const maxSnapshotKeys = 400

export interface WeiYuSyncSnapshot {
  schema: 2
  exportedAt: string
  checksum: string
  data: Record<string, string>
}

function parseSnapshot(value: unknown): WeiYuSyncSnapshot {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CommerceError('invalid_request')
  const item = value as Record<string, unknown>
  if (item.schema !== 2 || typeof item.exportedAt !== 'string' || !Number.isFinite(Date.parse(item.exportedAt)) ||
      typeof item.checksum !== 'string' || !/^[a-f0-9]{64}$/.test(item.checksum) ||
      !item.data || typeof item.data !== 'object' || Array.isArray(item.data)) throw new CommerceError('invalid_request')
  const data: Record<string, string> = {}
  for (const [key, raw] of Object.entries(item.data)) {
    if (!/^weiyu\.[A-Za-z0-9._-]{1,180}$/.test(key) || typeof raw !== 'string' || raw.length > maxSnapshotBytes) {
      throw new CommerceError('invalid_request')
    }
    data[key] = raw
    if (Object.keys(data).length > maxSnapshotKeys) throw new CommerceError('invalid_request')
  }
  const snapshot = { schema: 2 as const, exportedAt: item.exportedAt, checksum: item.checksum, data }
  const encoded = JSON.stringify(snapshot)
  if (new TextEncoder().encode(encoded).byteLength > maxSnapshotBytes) throw new CommerceError('body_too_large', 413)
  return snapshot
}

export async function readWeiYuSnapshot(db: Database, context: AccountContext) {
  const row = await sql(db, `SELECT revision, checksum, snapshot_json AS snapshotJson, updated
      FROM starter_weiyu_snapshots WHERE account_id = ?`, context.accountId)
    .first<{ revision: number; checksum: string; snapshotJson: string; updated: number }>()
  if (!row) return { snapshot: null, revision: 0, updated: null }
  try {
    const snapshot = parseSnapshot(JSON.parse(row.snapshotJson))
    if (snapshot.checksum !== row.checksum || await digest(JSON.stringify(snapshot.data)) !== snapshot.checksum) {
      throw new Error('checksum mismatch')
    }
    return { snapshot, revision: Number(row.revision), updated: Number(row.updated) }
  } catch {
    throw new CommerceError('commerce_retry', 503)
  }
}

export async function writeWeiYuSnapshot(db: Database, context: AccountContext, input: Record<string, unknown>) {
  const snapshot = parseSnapshot(input.snapshot)
  if (snapshot.checksum !== await digest(JSON.stringify(snapshot.data))) throw new CommerceError('invalid_request')
  const expectedRevision = input.expectedRevision === undefined ? null : Number(input.expectedRevision)
  if (expectedRevision !== null && (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0)) {
    throw new CommerceError('invalid_request')
  }
  const current = await sql(db, 'SELECT revision FROM starter_weiyu_snapshots WHERE account_id = ?', context.accountId)
    .first<{ revision: number }>()
  const currentRevision = Number(current?.revision ?? 0)
  if (expectedRevision !== null && expectedRevision !== currentRevision) throw new CommerceError('sync_conflict', 409)
  const revision = currentRevision + 1
  const updated = now()
  const result = await sql(db, `INSERT INTO starter_weiyu_snapshots(account_id, revision, checksum, snapshot_json, updated)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(account_id) DO UPDATE SET revision = excluded.revision, checksum = excluded.checksum,
        snapshot_json = excluded.snapshot_json, updated = excluded.updated
      WHERE starter_weiyu_snapshots.revision = ?`,
    context.accountId, revision, snapshot.checksum, JSON.stringify(snapshot), updated, currentRevision).run()
  if (result.meta.changes !== 1) throw new CommerceError('sync_conflict', 409)
  return { snapshot, revision, updated }
}

export async function deleteWeiYuSnapshot(db: Database, context: AccountContext) {
  await sql(db, 'DELETE FROM starter_weiyu_snapshots WHERE account_id = ?', context.accountId).run()
  return { deleted: true }
}

