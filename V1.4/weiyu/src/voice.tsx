import { useRef, useState, useEffect } from 'react'
import { Volume2, Square, Mic } from 'lucide-react'
import { persona, type Person } from './cast'
import type { Lang } from './words'
import { copy, record } from './album'
import { useVoiceProvider } from './voice-settings'
import { voiceMood, cloudVoiceText, playbackTrim, type VoiceMood } from './voice-delivery'
import { createVoiceDeliveryPlan } from './voice-delivery-plan'
import { canTryVoice, fetchVoiceWithRetry, recordVoiceFailure, recordVoiceSuccess } from './voice-resilience'

const transcribing = { en: 'Transcribing…', zh: '正在听写…', ja: '文字に変換中…', ko: '음성 변환 중…' }
let silence = () => {}
export function Voice({ id, lang, text, preview = false, mood = voiceMood(text) }: { id: Person; lang: Lang; text: string; preview?: boolean; mood?: VoiceMood }) {
  const t = copy[lang]
  const { label: providerLabel, error: cloudError, checking, online } = useVoiceProvider(lang)
  const [state, set] = useState<'off' | 'preparing' | 'on' | 'error'>('off')
  const cancel = useRef(() => {})
  useEffect(() => () => cancel.current(), [id, lang, text, mood])
  const audition = { en: 'Preview voice', zh: '试听', ja: '声を聴く', ko: '목소리 듣기' }[lang]
  const label = state === 'preparing' ? t.reading : state === 'on' ? t.stop : preview ? audition : t.listen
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
    function fail() {
      if (live) {
        stop()
        set('error')
      }
    }
    silence = cancel.current = stop
    set('preparing')
    try {
      if (!canTryVoice()) throw Error('voice-circuit-open')
      const delivery = createVoiceDeliveryPlan(text, lang, id, mood)
      const r = await fetchVoiceWithRetry('/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, lang, mood, ...delivery, text: cloudVoiceText(delivery.text, lang, id) }),
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(30000)]),
      })
      const blob = await r.blob()
      if (!live) return
      audio = new Audio(URL.createObjectURL(blob))
      audio.preservesPitch = true
      audio.playbackRate = playbackTrim(lang, id, mood)
      audio.onended = stop
      audio.onerror = fail
      await audio.play()
      recordVoiceSuccess()
      if (live) {
        set('on')
        if (!preview) record(lang, id, 'listen')
      }
    } catch {
      recordVoiceFailure()
      fail()
    }
  }
  return (
    <>
      <button
        type="button"
        className="speak"
        disabled={!online || (checking && state !== 'on' && state !== 'preparing')}
        onClick={play}
        aria-label={preview ? `${persona(lang, id).name} · ${label}` : label}
      >
        {state === 'off' || state === 'error' ? <Volume2 /> : <Square />}
        {label}
        {providerLabel && <small className="voiceProviderLabel">{providerLabel}</small>}
      </button>
      {state === 'error' && (
        <small role="alert">{cloudError}</small>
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
      recorder.current?.stream.getTracks().forEach((track) => track.stop())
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
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      const current = (recorder.current = new MediaRecorder(stream))
      const chunks: Blob[] = []
      current.ondataavailable = (e) => chunks.push(e.data)
      const timeout = setTimeout(() => {
        if (current.state === 'recording') current.stop()
      }, 30000)
      current.onstop = async () => {
        clearTimeout(timeout)
        current.stream.getTracks().forEach((track) => track.stop())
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
      stream?.getTracks().forEach((track) => track.stop())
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
