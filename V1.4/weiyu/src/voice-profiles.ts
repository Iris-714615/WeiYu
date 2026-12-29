import type { Lang } from './words'
import type { Person } from './cast'
import type { VoiceMood } from './voice-delivery'

export type VoiceProfile = { voiceKey: string; speed: number; pitch: number; warmth: number; pauseMs: number; emotion: string }

const profiles: Record<Person, Record<Lang, VoiceProfile>> = {
  nagi: { ja: { voiceKey: 'nagi-ja', speed: .9, pitch: -1, warmth: .8, pauseMs: 260, emotion: 'soft' }, ko: { voiceKey: 'nagi-ko', speed: .9, pitch: -1, warmth: .8, pauseMs: 260, emotion: 'calm' }, zh: { voiceKey: 'nagi-zh', speed: .92, pitch: -1, warmth: .8, pauseMs: 240, emotion: 'gentle' }, en: { voiceKey: 'nagi-en', speed: .92, pitch: -1, warmth: .8, pauseMs: 240, emotion: 'quiet' } },
  ren: { ja: { voiceKey: 'ren-ja', speed: .96, pitch: -2, warmth: .55, pauseMs: 170, emotion: 'steady' }, ko: { voiceKey: 'ren-ko', speed: .96, pitch: -2, warmth: .55, pauseMs: 170, emotion: 'measured' }, zh: { voiceKey: 'ren-zh', speed: .98, pitch: -2, warmth: .55, pauseMs: 160, emotion: 'grounded' }, en: { voiceKey: 'ren-en', speed: .98, pitch: -2, warmth: .55, pauseMs: 160, emotion: 'reserved' } },
  yul: { ja: { voiceKey: 'yul-ja', speed: 1.04, pitch: 1, warmth: .9, pauseMs: 120, emotion: 'bright' }, ko: { voiceKey: 'yul-ko', speed: 1.04, pitch: 1, warmth: .9, pauseMs: 120, emotion: 'warm' }, zh: { voiceKey: 'yul-zh', speed: 1.02, pitch: 1, warmth: .9, pauseMs: 120, emotion: 'cheerful' }, en: { voiceKey: 'yul-en', speed: 1.02, pitch: 1, warmth: .9, pauseMs: 120, emotion: 'upbeat' } },
  seo: { ja: { voiceKey: 'seo-ja', speed: .98, pitch: -0.5, warmth: .7, pauseMs: 150, emotion: 'playful' }, ko: { voiceKey: 'seo-ko', speed: .98, pitch: -0.5, warmth: .7, pauseMs: 150, emotion: 'witty' }, zh: { voiceKey: 'seo-zh', speed: 1, pitch: -0.5, warmth: .7, pauseMs: 150, emotion: 'light' }, en: { voiceKey: 'seo-en', speed: 1, pitch: -0.5, warmth: .7, pauseMs: 150, emotion: 'playful' } },
}

export function voiceProfile(id: Person, lang: Lang, mood: VoiceMood): VoiceProfile {
  const base = { ...profiles[id][lang] }
  if (mood === 'comfort') return { ...base, speed: Math.max(.82, base.speed - .06), pauseMs: base.pauseMs + 80, emotion: 'comfort' }
  if (mood === 'joy') return { ...base, speed: Math.min(1.12, base.speed + .04), pauseMs: Math.max(80, base.pauseMs - 30), emotion: 'joy' }
  if (mood === 'night') return { ...base, speed: Math.max(.82, base.speed - .08), pauseMs: base.pauseMs + 100, emotion: 'night' }
  return base
}
