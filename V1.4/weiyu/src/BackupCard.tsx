import { useEffect, useState } from 'react'
import { Cloud, Download, Upload } from 'lucide-react'
import { createSyncSnapshot, maxBackupBytes, restoreSyncSnapshot, summarizeSyncSnapshot, validateSyncSnapshot, type SyncSnapshot, type SyncSummary } from './sync'
import { accountSyncEnabled, deleteAccountSync, inspectAccountSyncConflict, readAccountSync, restoreAccountSync, setAccountSyncEnabled, uploadAccountSync, type AccountSyncConflict } from './account-sync'
import { trackProductEvent } from './product-data'
import type { Lang } from './words'

const copy = {
  ja: { title: 'バックアップと引っ越し', detail: '保存した会話や思い出を含むファイルです。大切に保管してください。', download: '保存する', upload: 'ファイルを選ぶ', preview: '件の記録を確認しました。同じ項目はこの端末の記録と置き換わります。', restore: '復元する', cancel: 'やめる', error: 'ファイルと空き容量を確認して、もう一度お試しください。', empty: '保存する記録がありません。', cloud: { title: 'アカウント同期', detail: 'ログイン中のアカウントに保存して、別の端末から続けられます。', upload: 'アカウントに保存', restore: 'アカウントから復元', auto: 'このアカウントに自動保存する', autoDetail: 'オンにすると、画面を戻した時と数分ごとに新しい記録を保存します。', delete: 'アカウントから保存データを削除', deleteConfirm: 'このアカウントに保存した未語の記録を削除します。続けますか？', deleted: 'アカウントの保存データを削除しました。', uploadDone: '自動保存をオンにしました。', empty: 'アカウントに保存された記録はありません。', done: 'アカウントに保存しました。', restored: 'アカウントから復元しました。', unavailable: 'ログインするとアカウント同期を使えます。', login: 'ログインして同期を開く', conflict: 'この端末と別の端末で保存内容が変わっています。残す方を選んでください。', keepLocal: 'この端末を残す', keepRemote: 'アカウント版を使う', updated: '更新', local: 'この端末', remote: 'アカウント' } },
  ko: { title: '백업과 기기 변경', detail: '저장한 대화와 기억이 들어 있는 파일이에요. 안전하게 보관해 주세요.', download: '백업 저장', upload: '파일 선택', preview: '개 항목을 확인했어요. 이 기기의 같은 항목은 백업 내용으로 바뀌어요.', restore: '복원하기', cancel: '취소', error: '파일과 저장 공간을 확인한 후 다시 시도해 주세요.', empty: '저장할 기록이 없어요.', cloud: { title: '계정 동기화', detail: '로그인한 계정에 저장하고 다른 기기에서 이어서 사용할 수 있어요.', upload: '계정에 저장', restore: '계정에서 복원', auto: '이 계정에 자동 저장하기', autoDetail: '켜면 화면에 돌아왔을 때와 몇 분마다 새 기록을 저장해요.', delete: '계정에서 저장 데이터 삭제', deleteConfirm: '이 계정에 저장한 WeiYu 기록을 삭제할까요?', deleted: '계정 저장 데이터를 삭제했어요.', uploadDone: '자동 저장을 켰어요.', empty: '계정에 저장된 기록이 없어요.', done: '계정에 저장했어요.', restored: '계정에서 복원했어요.', unavailable: '로그인하면 계정 동기화를 사용할 수 있어요.', login: '로그인하고 동기화 열기', conflict: '이 기기와 다른 기기의 저장 내용이 달라졌어요. 남길 쪽을 선택해 주세요.', keepLocal: '이 기기 내용 유지', keepRemote: '계정 내용 사용', updated: '업데이트', local: '이 기기', remote: '계정' } },
  zh: { title: '备份与换机', detail: '文件含已保存的对话和回忆，请妥善保管。', download: '下载备份', upload: '选择备份', preview: ' 项记录已校验。恢复将替换本机同名记录。', restore: '确认恢复', cancel: '取消', error: '请检查文件内容和剩余存储空间后重试。', empty: '还没有可以备份的记录。', cloud: { title: '账户同步', detail: '登录账户后保存，换设备也能继续使用。', upload: '保存到账户', restore: '从账户恢复', auto: '自动保存到这个账户', autoDetail: '打开后，回到页面和每隔几分钟会保存新的对话、回忆与关系记录。', delete: '删除账户里的保存数据', deleteConfirm: '要删除保存在这个账户里的未语记录吗？删除后可以重新同步。', deleted: '账户里的保存数据已删除。', uploadDone: '已打开自动保存。', empty: '账户里还没有保存的记录。', done: '已经保存到账户。', restored: '已经从账户恢复。', unavailable: '登录后可以使用账户同步。', login: '登录并开启同步', conflict: '本机和其他设备的保存内容不同，请选择要保留的版本。', keepLocal: '保留本机版本', keepRemote: '使用账户版本', updated: '更新于', local: '本机', remote: '账户' } },
  en: { title: 'Backup and transfer', detail: 'Your file includes saved conversations and memories. Keep it private.', download: 'Download backup', upload: 'Choose backup', preview: ' records verified. Matching records on this device will be replaced.', restore: 'Restore', cancel: 'Cancel', error: 'Check the file and available space, then try again.', empty: 'There are no records to back up yet.', cloud: { title: 'Account sync', detail: 'Save to your signed-in account and continue on another device.', upload: 'Save to account', restore: 'Restore from account', auto: 'Save new memories to this account automatically', autoDetail: 'When enabled, new records are saved when you return and every few minutes.', delete: 'Delete saved data from this account', deleteConfirm: 'Delete WeiYu records saved to this account?', deleted: 'Saved account data was deleted.', uploadDone: 'Automatic saving is on.', empty: 'There is no saved account snapshot yet.', done: 'Saved to your account.', restored: 'Restored from your account.', unavailable: 'Sign in to use account sync.', login: 'Sign in to turn on sync', conflict: 'This device and another device have different saved versions. Choose which one to keep.', keepLocal: 'Keep this device', keepRemote: 'Use account version', updated: 'Updated', local: 'This device', remote: 'Account' } },
} as const

function summaryText(summary: SyncSummary, _lang: Lang, label: string) {
  const people = summary.people.length ? ` · ${summary.people.join(', ')}` : ''
  return `${label} · ${summary.records} records · ${summary.conversations} conversations · ${summary.memories} memories${people}`
}

export function BackupCard({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const [pending, setPending] = useState<SyncSnapshot | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [cloudRevision, setCloudRevision] = useState<number | null>(null)
  const [cloudReady, setCloudReady] = useState(false)
  const [autoSync, setAutoSync] = useState(() => accountSyncEnabled())
  const [conflict, setConflict] = useState<AccountSyncConflict | null>(null)

  useEffect(() => {
    let active = true
    void Promise.all([readAccountSync(), inspectAccountSyncConflict()]).then(([result, found]) => {
      if (!active || !result) return
      setCloudReady(true)
      setCloudRevision(result.revision)
      setConflict(found)
    }).catch(() => undefined)
    return () => { active = false }
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try { await action() } catch (reason) { setMessage(reason instanceof Error && reason.message === 'sync_conflict' ? t.cloud.conflict : t.error) } finally { setBusy(false) }
  }

  async function save() {
    const snapshot = await createSyncSnapshot()
    if (!Object.keys(snapshot.data).length) return setMessage(t.empty)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot)], { type: 'application/json' }))
    a.download = `weiyu-${snapshot.exportedAt.slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  async function load(file: File) {
    setPending(null)
    if (file.size > maxBackupBytes) return setMessage(t.error)
    const snapshot = await validateSyncSnapshot(JSON.parse(await file.text()))
    if (!snapshot) return setMessage(t.error)
    setPending(snapshot)
  }

  async function apply() {
    if (!pending || !await restoreSyncSnapshot(pending)) return setMessage(t.error)
    window.location.reload()
  }

  async function uploadCloud(snapshot?: SyncSnapshot, expectedRevision = cloudRevision ?? 0) {
    if (!cloudReady) return setMessage(t.cloud.unavailable)
    const result = await uploadAccountSync(expectedRevision, snapshot)
    setCloudRevision(result.revision)
    setConflict(null)
    setMessage(t.cloud.done)
  }

  async function removeCloud() {
    if (!cloudReady || !window.confirm(t.cloud.deleteConfirm)) return
    await deleteAccountSync()
    setAccountSyncEnabled(false)
    setAutoSync(false)
    setCloudRevision(null)
    setConflict(null)
    setMessage(t.cloud.deleted)
  }

  function toggleAutoSync(enabled: boolean) {
    setAccountSyncEnabled(enabled)
    setAutoSync(enabled)
    trackProductEvent('account_sync_preference_changed', { enabled })
    if (enabled) setMessage(t.cloud.uploadDone)
  }

  async function restoreCloud() {
    if (!cloudReady) return setMessage(t.cloud.unavailable)
    const result = await restoreAccountSync()
    if (!result) return setMessage(t.cloud.empty)
    setCloudRevision(result.revision)
    setConflict(null)
    setMessage(t.cloud.restored)
    window.setTimeout(() => window.location.reload(), 350)
  }

  return <article className="settings-card sync-card">
    <Download size={22} /><h2>{t.title}</h2><p>{t.detail}</p>
    <div className="settings-actions">
      <button type="button" className="button-primary" disabled={busy} onClick={() => run(save)}>{t.download}</button>
      <label className="button-quiet backup-file"><Upload size={16} />{t.upload}
        <input aria-label={t.upload} type="file" accept=".json,application/json" disabled={busy} onChange={event => { const file = event.target.files?.[0]; event.target.value = ''; if (file) void run(() => load(file)) }} />
      </label>
    </div>
    <div className="settings-actions" style={{ marginTop: '0.75rem' }}>
      <Cloud size={16} aria-hidden="true" /><span>{t.cloud.detail}</span>
      <button type="button" className="button-quiet" disabled={busy || !cloudReady} title={!cloudReady ? t.cloud.unavailable : undefined} aria-label={!cloudReady ? `${t.cloud.upload} · ${t.cloud.unavailable}` : t.cloud.upload} onClick={() => run(() => uploadCloud())}>{t.cloud.upload}</button>
      <button type="button" className="button-quiet" disabled={busy || !cloudReady} title={!cloudReady ? t.cloud.unavailable : undefined} aria-label={!cloudReady ? `${t.cloud.restore} · ${t.cloud.unavailable}` : t.cloud.restore} onClick={() => run(restoreCloud)}>{t.cloud.restore}</button>
      <button type="button" className="button-danger" disabled={busy || !cloudReady} title={!cloudReady ? t.cloud.unavailable : undefined} aria-label={!cloudReady ? `${t.cloud.delete} · ${t.cloud.unavailable}` : t.cloud.delete} onClick={() => run(removeCloud)}>{t.cloud.delete}</button>
    </div>
    <label className="choice-row" style={{ marginTop: '0.75rem' }}>
      <input type="checkbox" checked={autoSync} disabled={!cloudReady || busy} aria-label={t.cloud.auto} title={!cloudReady ? t.cloud.unavailable : undefined} onChange={event => toggleAutoSync(event.target.checked)} />
      <span><strong>{t.cloud.auto}</strong><small>{t.cloud.autoDetail}</small></span>
    </label>
    {!cloudReady && <div className="sync-signin"><p>{t.cloud.unavailable}</p><a className="button-quiet" href={`/account?lang=${lang}`}>{t.cloud.login}</a></div>}
    {conflict && <section className="sync-conflict-card" aria-live="polite">
      <strong>{t.cloud.conflict}</strong>
      <p>{summaryText(summarizeSyncSnapshot(conflict.local), lang, t.cloud.local)}</p>
      <p>{summaryText(summarizeSyncSnapshot(conflict.remote.snapshot!), lang, t.cloud.remote)} · {t.cloud.updated} {new Date(conflict.remote.updated ?? conflict.remote.snapshot!.exportedAt).toLocaleString(lang)}</p>
      <div className="settings-actions">
        <button type="button" className="button-primary" disabled={busy} onClick={() => run(() => uploadCloud(conflict.local, conflict.remote.revision))}>{t.cloud.keepLocal}</button>
        <button type="button" className="button-quiet" disabled={busy} onClick={() => run(restoreCloud)}>{t.cloud.keepRemote}</button>
      </div>
    </section>}
    {pending && <><p>{new Date(pending.exportedAt).toLocaleString(lang)} · {Object.keys(pending.data).length}{t.preview}</p><div className="settings-actions"><button type="button" className="button-primary" disabled={busy} onClick={() => run(apply)}>{t.restore}</button><button type="button" className="button-quiet" disabled={busy} onClick={() => setPending(null)}>{t.cancel}</button></div></>}
    {message && <p role="status">{message}</p>}
  </article>
}
