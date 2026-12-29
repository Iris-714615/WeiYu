import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { Volume2, RefreshCw } from 'lucide-react'
import type { Lang } from './words'
import type { Person } from './cast'

type Availability = Record<Lang, Person[]>
const empty: Availability = { ja: [], ko: [], zh: [], en: [] }
const VoiceContext = createContext({
  available: empty,
  online: false,
  checking: true,
  configured: false,
  refresh: () => {},
})

export function VoiceProvider({ children }: { children: ReactNode }) {
  const [available, setAvailable] = useState<Availability>(empty)
  const [online, setOnline] = useState(false)
  const [checking, setChecking] = useState(true)
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision((previous) => previous + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    setChecking(true)
    fetch('/api/voice/capabilities', { cache: revision ? 'reload' : 'default', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]) })
      .then(async (r) => {
        if (!r.ok) throw Error('voice service')
        const data = await r.json()
        if (!controller.signal.aborted) {
          setAvailable({ ...empty, ...data.voices })
          setOnline(data.online === true)
        }
      })
      .catch(() => { if (!controller.signal.aborted) { setOnline(false); setAvailable(empty) } })
      .finally(() => { if (!controller.signal.aborted) setChecking(false) })
    return () => controller.abort()
  }, [revision])
  return <VoiceContext.Provider value={{ available, online, checking, configured: online, refresh }}>{children}</VoiceContext.Provider>
}

const copy = {
  ja: { title: '声の設定', cloud: '音声', offline: '音声サービスに接続できません', ready: '利用できる声', waiting: '確認中…', unavailable: '音声の準備中です', check: '再確認', error: '音声を再生できませんでした。もう一度お試しください。', privacy: '読み上げには音声サービスを利用します。再生した文章と声・読み方の設定が送信されます。' },
  ko: { title: '목소리 설정', cloud: '음성', offline: '음성 서비스에 연결할 수 없어요', ready: '사용 가능한 목소리', waiting: '확인 중…', unavailable: '목소리를 준비 중이에요', check: '다시 확인', error: '음성을 재생하지 못했어요. 다시 시도해 주세요.', privacy: '음성을 재생하면 낭독할 문장과 목소리·말투 설정이 음성 서비스로 전송돼요.' },
  en: { title: 'Voice settings', cloud: 'Voice', offline: 'Couldn’t connect to the voice service', ready: 'Available voices', waiting: 'Checking…', unavailable: 'This voice is currently unavailable', check: 'Check again', error: 'Couldn’t play the audio. Try again in a moment.', privacy: 'When you play a voice, the text, selected voice, and delivery settings are sent to the voice service.' },
  zh: { title: '声音设置', cloud: '语音', offline: '语音服务暂未连接', ready: '可用角色声线', waiting: '检查中…', unavailable: '角色声线暂不可用', check: '重新检查', error: '语音播放失败，请稍后重试。', privacy: '播放语音时，朗读文本及角色、语气设置将发送至语音服务。' },
}
export function useVoiceProvider(lang: Lang) {
  const { available, checking, online, refresh } = useContext(VoiceContext)
  return { available, checking, online, refresh, label: '', unavailable: copy[lang].unavailable, error: online ? copy[lang].error : copy[lang].offline }
}

export function VoiceSettings({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const { available, online, checking, refresh } = useContext(VoiceContext)
  const count = available[lang].length
  return (
    <details className="voiceSettings">
      <summary><Volume2 size={16} /> {t.title} <span>{t.cloud}</span></summary>
      <p>{checking ? t.waiting : online ? (count ? `${t.ready} ${count}/4` : t.unavailable) : t.offline}</p>
      <p>{t.privacy}</p>
      <button type="button" className="voiceToggle" disabled={checking} onClick={refresh}><RefreshCw size={14} />{t.check}</button>
    </details>
  )
}
