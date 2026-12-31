import type { Lang } from './words'

export type VoiceFailure = 'timeout' | 'server' | 'unavailable' | 'invalid_audio' | 'playback' | 'cooldown'

const cooldown = 60_000
const failures = new Map<string, { count: number; at: number }>()

export function canTryVoice(key: string, now = Date.now()) {
  const last = failures.get(key)
  return !last || last.count < 3 || now - last.at >= cooldown
}

export function recordVoiceFailure(key: string, now = Date.now()) {
  const last = failures.get(key)
  if (!canTryVoice(key, now)) return
  const count = last && now - last.at < cooldown ? last.count + 1 : 1
  failures.set(key, { count, at: now })
}

export function recordVoiceSuccess(key: string) {
  failures.delete(key)
}

function backoff(signal?: AbortSignal | null) {
  signal?.throwIfAborted()
  return new Promise<void>((resolve, reject) => {
    const cancel = () => {
      clearTimeout(timer)
      reject(signal?.reason)
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel)
      resolve()
    }, 450)
    signal?.addEventListener('abort', cancel, { once: true })
  })
}

export async function fetchVoiceWithRetry(input: RequestInfo | URL, init: RequestInit) {
  for (let attempt = 0; ; attempt++) {
    init.signal?.throwIfAborted()
    try {
      const response = await fetch(input, init)
      if (response.ok || attempt || ![408, 500, 502, 503, 504].includes(response.status)) return response
      await response.body?.cancel()
    } catch (error) {
      if (attempt || init.signal?.aborted || !(error instanceof TypeError)) throw error
    }
    await backoff(init.signal)
  }
}

export function voiceFailureMessage(lang: Lang, reason: VoiceFailure) {
  const messages: Record<Lang, Record<VoiceFailure, string>> = {
    ja: { timeout: '音声サービスの応答に時間がかかっています。もう一度お試しください。', server: '音声サービスが一時的に混み合っています。少し置いてもう一度お試しください。', unavailable: 'この声は今すぐ再生できません。別の声を試すか、もう一度お試しください。', invalid_audio: '音声データを受け取れませんでした。もう一度お試しください。', playback: '音声を再生できませんでした。もう一度お試しください。', cooldown: '音声の再試行が続いたため、少し待ってからお試しください。' },
    ko: { timeout: '음성 서비스 응답이 늦어지고 있어요. 다시 시도해 주세요.', server: '음성 서비스가 잠시 붐비고 있어요. 잠시 후 다시 시도해 주세요.', unavailable: '이 목소리를 지금 재생할 수 없어요. 다른 목소리나 다시 시도를 선택해 주세요.', invalid_audio: '음성 데이터를 받지 못했어요. 다시 시도해 주세요.', playback: '음성을 재생하지 못했어요. 다시 시도해 주세요.', cooldown: '음성 재시도가 이어졌어요. 잠시 후 다시 시도해 주세요.' },
    zh: { timeout: '语音服务响应较慢，请再试一次。', server: '语音服务暂时繁忙，请稍后再试。', unavailable: '这条角色声线暂时无法播放，可以换一条声线或再试一次。', invalid_audio: '没有收到有效的语音数据，请再试一次。', playback: '语音播放失败，请再试一次。', cooldown: '语音连续重试次数较多，请稍后再试。' },
    en: { timeout: 'The voice service is taking longer than usual. Try again.', server: 'The voice service is busy right now. Try again in a moment.', unavailable: 'This voice is unavailable right now. Try another voice or try again.', invalid_audio: 'The voice data was incomplete. Try again.', playback: 'The audio could not play. Try again.', cooldown: 'There have been several voice retries. Try again in a moment.' },
  }
  return messages[lang][reason]
}
