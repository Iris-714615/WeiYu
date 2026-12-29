import type { Lang } from './words'
import type { Person } from './cast'
import type { VoiceMood } from './voice-delivery'
import { voiceProfile } from './voice-profiles'

export function createVoiceDeliveryPlan(lang: Lang, id: Person, mood: VoiceMood) {
  const profile = voiceProfile(id, lang, mood)
  const pausing = profile.pauseMs >= 250 ? '句间稍作停顿，留一点呼吸。' : profile.pauseMs < 150 ? '短句轻快连贯。' : '按意群自然停顿。'
  return { speed: Math.round((profile.speed - 1) * 100), pausing }
}
