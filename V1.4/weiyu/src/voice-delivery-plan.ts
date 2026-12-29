import type { Lang } from './words'
import type { Person } from './cast'
import type { VoiceMood } from './voice-delivery'
import { voiceProfile } from './voice-profiles'

export type VoiceDeliveryPlan = { voiceKey: string; speed: number; pitch: number; emotion: string; pauseAfterPunctuationMs: number; pauseAfterLineMs: number; text: string }

export function createVoiceDeliveryPlan(text: string, lang: Lang, id: Person, mood: VoiceMood): VoiceDeliveryPlan {
  const profile = voiceProfile(id, lang, mood)
  const normalized = text.replace(/[。！？!?]+/gu, (mark) => `${mark} `).replace(/\s+/g, ' ').trim()
  return { voiceKey: profile.voiceKey, speed: profile.speed, pitch: profile.pitch, emotion: profile.emotion, pauseAfterPunctuationMs: profile.pauseMs, pauseAfterLineMs: profile.pauseMs + 120, text: normalized }
}
