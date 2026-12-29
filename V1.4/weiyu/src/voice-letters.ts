import { ids } from './cast'
import { memoryKey } from './bond'
import type { Entry } from './album'
import type { Lang } from './words'

export function letterLanguage(entry: Entry, fallback: Lang): Lang {
  if (entry.lang) return entry.lang
  if (/[가-힣]/.test(entry.text)) return 'ko'
  if (/[ぁ-ゖァ-ヺ]/.test(entry.text)) return 'ja'
  if (/\p{Script=Han}/u.test(entry.text)) return 'zh'
  return /[A-Za-z]/.test(entry.text) ? 'en' : fallback
}

// Prior versions saved a second copy. Only transfer language to surviving album entries.
export function migrateVoiceLetters() {
  try {
    const key = 'weiyu.voice-letters.v1'
    const legacy = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (!Array.isArray(legacy)) return
    for (const person of ids) {
      const target = memoryKey(person)
      const entries: Entry[] = JSON.parse(localStorage.getItem(target) ?? '[]')
      let changed = false
      for (const entry of entries) {
        if (entry.kind !== 'letter' || entry.lang) continue
        const saved = legacy.find(item => item?.person === person && item.id === entry.id && item.text === entry.text)
        if (['ja', 'ko', 'zh', 'en'].includes(saved?.lang)) {
          entry.lang = saved.lang
          changed = true
        }
      }
      if (changed) localStorage.setItem(target, JSON.stringify(entries))
    }
    localStorage.removeItem(key)
  } catch {
    // Retry migration on the next visit if storage is unavailable.
  }
}
