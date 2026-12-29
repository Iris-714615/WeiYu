import { useEffect, useState } from 'react'
import { Cloud, Download, Upload } from 'lucide-react'
import { createSyncSnapshot, maxBackupBytes, restoreSyncSnapshot, validateSyncSnapshot, type SyncSnapshot } from './sync'
import { accountSyncEnabled, deleteAccountSync, readAccountSync, restoreAccountSync, setAccountSyncEnabled, uploadAccountSync } from './account-sync'
import { trackProductEvent } from './product-data'
import type { Lang } from './words'

const copy = {
  ja: ['バックアップと引っ越し', '保存した会話や非表示の思い出を含むファイルです。大切に保管してください。', '保存する', 'ファイルを選ぶ', '件の記録を確認しました。同じ項目はこの端末の記録と置き換わります。', '復元する', 'やめる', 'ファイルと空き容量を確認して、もう一度お試しください。', '保存する記録がありません。'],
  ko: ['백업과 기기 변경', '저장한 대화와 숨긴 기억도 포함돼요. 파일을 안전하게 보관해 주세요.', '백업 저장', '파일 선택', '개 항목을 확인했어요. 이 기기의 같은 항목은 백업 내용으로 바뀌어요.', '복원하기', '취소', '파일과 저장 공간을 확인한 후 다시 시도해 주세요.', '저장할 기록이 없어요.'],
  zh: ['备份与换机', '文件含已保存的对话和隐藏的回忆，请妥善保管。', '下载备份', '选择备份', ' 项记录已校验。恢复将替换本机同名记录，包括对应角色的整本回忆册。', '确认恢复', '取消', '请检查文件内容和剩余存储空间后重试。', '还没有可以备份的记录。'],
  en: ['Backup and transfer', 'Your file includes saved conversations and hidden memories. Keep it private.', 'Download backup', 'Choose file', ' records verified. Matching records, including entire albums, will be replaced on this device.', 'Restore', 'Cancel', 'Check the file and available space, then try again.', 'There are no records to back up yet.'],
}

export function BackupCard({ lang }: { lang: Lang }) {
  const [title, detail, download, upload, preview, restore, cancel, error, empty] = copy[lang]
  const [pending, setPending] = useState<SyncSnapshot | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [cloudRevision, setCloudRevision] = useState<number | null>(null)
  const [cloudReady, setCloudReady] = useState(false)
  const [autoSync, setAutoSync] = useState(() => accountSyncEnabled())
  const cloud = {
    ja: { title: 'アカウント同期', detail: 'ログイン中のアカウントに保存して、別の端末から続けられます。', upload: 'アカウントに保存', restore: 'アカウントから復元', auto: 'このアカウントに自動保存する', autoDetail: 'オンにすると、画面を戻した時と数分ごとに新しい記録を保存します。', delete: 'アカウントから保存データを削除', deleteConfirm: 'このアカウントに保存した未語の記録を削除します。続けますか？', deleted: 'アカウントの保存データを削除しました。', uploadDone: '自動保存をオンにしました。', titleManual: '手動で保存', empty: 'アカウントに保存された記録はありません。', done: 'アカウントに保存しました。', restored: 'アカウントから復元しました。', unavailable: 'ログインするとアカウント同期を使えます。', conflict: '別の端末で更新されています。もう一度読み込んでから保存してください。' },
    ko: { title: '계정 동기화', detail: '로그인한 계정에 저장하고 다른 기기에서 이어서 사용할 수 있어요.', upload: '계정에 저장', restore: '계정에서 복원', auto: '이 계정에 자동 저장하기', autoDetail: '켜면 화면에 돌아왔을 때와 몇 분마다 새 기록을 저장해요.', delete: '계정에서 저장 데이터 삭제', deleteConfirm: '이 계정에 저장한 未語 기록을 삭제할까요?', deleted: '계정 저장 데이터를 삭제했어요.', uploadDone: '자동 저장을 켰어요.', titleManual: '수동으로 저장', empty: '계정에 저장된 기록이 없어요.', done: '계정에 저장했어요.', restored: '계정에서 복원했어요.', unavailable: '로그인하면 계정 동기화를 사용할 수 있어요.', conflict: '다른 기기에서 변경됐어요. 다시 읽은 후 저장해 주세요.' },
    zh: { title: '账户同步', detail: '登录账户后保存，换设备也能继续使用。', upload: '保存到账户', restore: '从账户恢复', auto: '自动保存到这个账户', autoDetail: '打开后，回到页面和每隔几分钟会保存新的对话、回忆与关系记录。', delete: '删除账户里的保存数据', deleteConfirm: '要删除保存在这个账户里的未语记录吗？删除后可以重新同步。', deleted: '账户里的保存数据已删除。', uploadDone: '已打开自动保存。', titleManual: '手动保存', empty: '账户里还没有保存的记录。', done: '已经保存到账户。', restored: '已经从账户恢复。', unavailable: '登录后可以使用账户同步。', conflict: '其他设备已经更新过。请重新读取后再保存。' },
    en: { title: 'Account sync', detail: 'Save to your signed-in account and continue on another device.', upload: 'Save to account', restore: 'Restore from account', auto: 'Save new memories to this account automatically', autoDetail: 'When enabled, new records are saved when you return and every few minutes.', delete: 'Delete saved data from this account', deleteConfirm: 'Delete WeiYu records saved to this account?', deleted: 'Saved account data was deleted.', uploadDone: 'Automatic saving is on.', titleManual: 'Save manually', empty: 'There is no saved account snapshot yet.', done: 'Saved to your account.', restored: 'Restored from your account.', unavailable: 'Sign in to use account sync.', conflict: 'Another device updated this snapshot. Read it again before saving.' },
  }[lang]
  useEffect(() => {
    let active = true
    void readAccountSync().then(result => {
      if (!active || !result) return
      setCloudReady(true)
      setCloudRevision(result.revision)
    }).catch(() => undefined)
    return () => { active = false }
  }, [])
  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try { await action() } catch (reason) { setMessage(reason instanceof Error && reason.message === 'sync_conflict' ? cloud.conflict : error) } finally { setBusy(false) }
  }
  async function save() {
    const snapshot = await createSyncSnapshot()
    if (!Object.keys(snapshot.data).length) return setMessage(empty)
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot)], { type: 'application/json' }))
    a.download = `weiyu-${snapshot.exportedAt.slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  async function load(file: File) {
    setPending(null)
    if (file.size > maxBackupBytes) return setMessage(error)
    const snapshot = await validateSyncSnapshot(JSON.parse(await file.text()))
    if (!snapshot) return setMessage(error)
    setPending(snapshot)
  }
  async function apply() {
    if (!pending || !await restoreSyncSnapshot(pending)) return setMessage(error)
    window.location.reload()
  }
  async function uploadCloud() {
    if (!cloudReady) return setMessage(cloud.unavailable)
    const result = await uploadAccountSync(cloudRevision ?? 0)
    setCloudRevision(result.revision)
    setMessage(cloud.done)
  }
  async function removeCloud() {
    if (!cloudReady || !window.confirm(cloud.deleteConfirm)) return
    await deleteAccountSync()
    setAccountSyncEnabled(false)
    setAutoSync(false)
    setCloudRevision(null)
    setMessage(cloud.deleted)
  }
  function toggleAutoSync(enabled: boolean) {
    setAccountSyncEnabled(enabled)
    setAutoSync(enabled)
    trackProductEvent('account_sync_preference_changed', { enabled })
    if (enabled) setMessage(cloud.uploadDone)
  }
  async function restoreCloud() {
    if (!cloudReady) return setMessage(cloud.unavailable)
    const result = await restoreAccountSync()
    if (!result) return setMessage(cloud.empty)
    setCloudRevision(result.revision)
    setMessage(cloud.restored)
    window.setTimeout(() => window.location.reload(), 350)
  }
  return <article className="settings-card sync-card">
    <Download size={22} /><h2>{title}</h2><p>{detail}</p>
    <div className="settings-actions">
      <button type="button" className="button-primary" disabled={busy} onClick={() => run(save)}>{download}</button>
      <label className="button-quiet backup-file"><Upload size={16} />{upload}
        <input type="file" accept=".json,application/json" disabled={busy} onChange={event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) void run(() => load(file))
        }} />
      </label>
    </div>
    <div className="settings-actions" style={{ marginTop: '0.75rem' }}>
      <Cloud size={16} aria-hidden="true" />
      <span>{cloud.detail}</span>
      <button type="button" className="button-quiet" disabled={busy || !cloudReady} onClick={() => run(uploadCloud)}>{cloud.upload}</button>
      <button type="button" className="button-quiet" disabled={busy || !cloudReady} onClick={() => run(restoreCloud)}>{cloud.restore}</button>
      <button type="button" className="button-danger" disabled={busy || !cloudReady} onClick={() => run(removeCloud)}>{cloud.delete}</button>
    </div>
    <label className="choice-row" style={{ marginTop: '0.75rem' }}>
      <input type="checkbox" checked={autoSync} disabled={!cloudReady || busy} onChange={event => toggleAutoSync(event.target.checked)} />
      <span><strong>{cloud.auto}</strong><small>{cloud.autoDetail}</small></span>
    </label>
    {!cloudReady && <p>{cloud.unavailable}</p>}
    {pending && <><p>{new Date(pending.exportedAt).toLocaleString(lang)} · {Object.keys(pending.data).length}{preview}</p>
      <div className="settings-actions">
        <button type="button" className="button-primary" disabled={busy} onClick={() => run(apply)}>{restore}</button>
        <button type="button" className="button-quiet" disabled={busy} onClick={() => setPending(null)}>{cancel}</button>
      </div></>}
    {message && <p role="status">{message}</p>}
  </article>
}

