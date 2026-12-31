import { useRef, useState, useEffect } from 'react'
import { Volume2, Square, Mic } from 'lucide-react'
import { persona, type Person } from './cast'
import type { Lang } from './words'
import { copy, record } from './album'
import { useVoiceProvider } from './voice-settings'
import { voiceMood, cloudVoiceText, playbackTrim, type VoiceMood } from './voice-delivery'
import { canTryVoice, fetchVoiceWithRetry, recordVoiceFailure, recordVoiceSuccess, voiceFailureMessage, type VoiceFailure } from './voice-resilience'

const transcribing = { en: 'Transcribing…', zh: '正在听写…', ja: '文字に変換中…', ko: '음성 변환 중…' }
let silence = () => {}
type VoiceProps = { id: Person; lang: Lang; uiLang?: Lang; text: string; preview?: boolean; mood?: VoiceMood }
export function Voice(props: VoiceProps) {
  const { id, lang, text, mood } = props
  return <VoicePlayer key={JSON.stringify([id, lang, text, mood])} {...props} />
}
function VoicePlayer({ id, lang, uiLang = lang, text, preview = false, mood = voiceMood(text) }: VoiceProps) {
  const t = copy[uiLang]
  const { available, label: providerLabel, error: cloudError, unavailable, checking, online, refresh } = useVoiceProvider(uiLang)
  const voiceReady = online && available[lang].includes(id)
  const [state, set] = useState<'off' | 'preparing' | 'on' | 'error'>('off')
  const [failure, setFailure] = useState<VoiceFailure | null>(null)
  const cancel = useRef(() => {})
  useEffect(() => () => cancel.current(), [])
  const audition = { en: 'Preview voice', zh: '试听', ja: '声を聴く', ko: '목소리 듣기' }[lang]
  const label = state === 'preparing' ? t.reading : state === 'on' ? t.stop : state === 'error' ? t.retry : preview ? audition : t.listen
  async function play() {
    if (state === 'on' || state === 'preparing') {
      cancel.current()
      return
    }
    silence()
    let live = true
    let audio: HTMLAudioElement | undefined
    const controller = new AbortController()
    function stop() {
      if (!live) return
      live = false
      controller.abort()
      if (audio) {
        audio.pause()
        URL.revokeObjectURL(audio.src)
      }
      set('off')
    }
    function fail(reason: VoiceFailure = 'playback') {
      if (live) {
        stop()
        setFailure(reason)
        set('error')
      }
    }
    silence = cancel.current = stop
    setFailure(null)
    set('preparing')
    const key = `${id}-${lang}`
    if (!voiceReady) {
      refresh()
      set('off')
      return
    }
    if (!canTryVoice(key)) {
      fail('cooldown')
      return
    }
    let transient = true
    let failureReason: VoiceFailure = 'playback'
    const timeoutSignal = AbortSignal.timeout(30000)
    try {
      const r = await fetchVoiceWithRetry('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, lang, mood, text: cloudVoiceText(text, lang, id) }),
        signal: AbortSignal.any([controller.signal, timeoutSignal]),
      })
      transient = r.status >= 500 || r.status === 408
      if (!r.ok) {
        failureReason = r.status === 408 || r.status === 504 ? 'timeout' : r.status >= 500 ? 'server' : 'unavailable'
        throw Error('voice unavailable')
      }
      const blob = await r.blob()
      if (!blob.type.startsWith('audio/') || blob.size <= 44) {
        failureReason = 'invalid_audio'
        throw Error('invalid audio')
      }
      if (!live) return
      audio = new Audio(URL.createObjectURL(blob))
      audio.preservesPitch = true
      audio.playbackRate = playbackTrim(lang, id, mood)
      audio.onended = stop
      audio.onerror = () => fail('playback')
      await audio.play()
      recordVoiceSuccess(key)
      if (live) {
        set('on')
        if (!preview) record(lang, id, 'listen')
      }
    } catch {
      if (live && transient && !controller.signal.aborted) recordVoiceFailure(key)
      if (live && !controller.signal.aborted) fail(timeoutSignal.aborted ? 'timeout' : failureReason)
    }
  }
  return (
    <>
      <button
        type="button"
        className="speak"
        disabled={checking && state !== 'on' && state !== 'preparing'}
        onClick={voiceReady ? play : refresh}
        aria-label={preview ? `${persona(lang, id).name} · ${voiceReady ? label : unavailable}` : (voiceReady ? label : unavailable)}
      >
        {state === 'off' || state === 'error' ? <Volume2 /> : <Square />}
        {voiceReady ? label : online ? unavailable : {ja:'再接続',ko:'다시 연결',zh:'重新连接',en:'Reconnect'}[uiLang]}
        {providerLabel && <small className="voiceProviderLabel">{providerLabel}</small>}
      </button>
      {state === 'error' && (
        <small role="alert">{failure ? voiceFailureMessage(uiLang, failure) : cloudError}</small>
      )}
    </>
  )
}
export function Dictate({ lang, append }: { lang: Lang; append: (s: string) => void }) {
  const t = copy[lang]
  const recorder = useRef<MediaRecorder | null>(null)
  const [state, set] = useState<'idle' | 'asking' | 'on' | 'decoding' | 'error'>('idle')
  const session = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      session.current?.abort()
      recorder.current?.stream.getTracks().forEach((track) => { track.stop() })
    },
    [],
  )
  async function start() {
    if (state === 'on') {
      recorder.current?.stop()
      return
    }
    silence()
    set('asking')
    const controller = new AbortController()
    session.current = controller
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (controller.signal.aborted) {
        stream.getTracks().forEach((track) => { track.stop() })
        return
      }
      const current = new MediaRecorder(stream)
      recorder.current = current
      const chunks: Blob[] = []
      current.ondataavailable = (e) => chunks.push(e.data)
      const timeout = setTimeout(() => {
        if (current.state === 'recording') current.stop()
      }, 30000)
      current.onstop = async () => {
        clearTimeout(timeout)
        current.stream.getTracks().forEach((track) => { track.stop() })
        if (controller.signal.aborted) return
        set('decoding')
        try {
          const response = await fetch('/api/transcribe/' + lang, {
            method: 'POST',
            body: new Blob(chunks),
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30000)]),
          })
          const { text } = await response.json()
          if (!text) throw Error()
          if (!controller.signal.aborted) {
            append(text)
            set('idle')
          }
        } catch {
          if (!controller.signal.aborted) set('error')
        }
      }
      current.start()
      set('on')
    } catch {
      stream?.getTracks().forEach((track) => { track.stop() })
      if (!controller.signal.aborted) set('error')
    }
  }
  return (
    <>
      <button
        type="button"
        className="mic"
        aria-pressed={state === 'on'}
        disabled={state === 'asking' || state === 'decoding'}
        aria-label={state === 'on' ? t.stop : t.mic}
        onClick={start}
      >
        {state === 'on' ? <Square /> : <Mic />}
      </button>
      {state !== 'idle' && (
        <small className="recordState" role="status">
          {state === 'error'
            ? t.voiceError
            : state === 'decoding'
              ? transcribing[lang]
              : state === 'on'
                ? t.stop + ' · 30s'
                : t.mic}
        </small>
      )}
    </>
  )
}
