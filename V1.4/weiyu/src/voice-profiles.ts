import type { Lang } from './words'
import type { Person } from './cast'
import type { VoiceMood } from './voice-delivery'

export type VoiceProfile = { speed: number; pauseMs: number; }

const profiles: Record<Person, Record<Lang, VoiceProfile>> = {
  nagi: { ja: { speed: .9, pauseMs: 260 }, ko: { speed: .9, pauseMs: 260 }, zh: { speed: .92, pauseMs: 240 }, en: { speed: .92, pauseMs: 240 } },
  ren: { ja: { speed: .96, pauseMs: 170 }, ko: { speed: .96, pauseMs: 170 }, zh: { speed: .98, pauseMs: 160 }, en: { speed: .98, pauseMs: 160 } },
  yul: { ja: { speed: 1.04, pauseMs: 120 }, ko: { speed: 1.04, pauseMs: 120 }, zh: { speed: 1.02, pauseMs: 120 }, en: { speed: 1.02, pauseMs: 120 } },
  seo: { ja: { speed: .98, pauseMs: 150 }, ko: { speed: .98, pauseMs: 150 }, zh: { speed: 1, pauseMs: 150 }, en: { speed: 1, pauseMs: 150 } },
}

export function voiceProfile(id: Person, lang: Lang, mood: VoiceMood): VoiceProfile {
  const base = { ...profiles[id][lang] }
  if (mood === 'comfort') return { ...base, speed: Math.max(.82, base.speed - .06), pauseMs: base.pauseMs + 80 }
  if (mood === 'joy') return { ...base, speed: Math.min(1.12, base.speed + .04), pauseMs: Math.max(80, base.pauseMs - 30) }
  if (mood === 'spark') return { ...base, speed: Math.min(1.08, base.speed + (id === 'yul' ? .03 : .01)), pauseMs: Math.max(100, base.pauseMs - 12) }
  if (mood === 'night') return { ...base, speed: Math.max(.82, base.speed - .08), pauseMs: base.pauseMs + 100 }
  return base
}
