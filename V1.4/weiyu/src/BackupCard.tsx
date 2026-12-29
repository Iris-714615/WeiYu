import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { createSyncSnapshot, maxBackupBytes, restoreSyncSnapshot, validateSyncSnapshot, type SyncSnapshot } from './sync'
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
  async function run(action: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try { await action() } catch { setMessage(error) } finally { setBusy(false) }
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
    {pending && <><p>{new Date(pending.exportedAt).toLocaleString(lang)} · {Object.keys(pending.data).length}{preview}</p>
      <div className="settings-actions">
        <button type="button" className="button-primary" disabled={busy} onClick={() => run(apply)}>{restore}</button>
        <button type="button" className="button-quiet" disabled={busy} onClick={() => setPending(null)}>{cancel}</button>
      </div></>}
    {message && <p role="status">{message}</p>}
  </article>
}
