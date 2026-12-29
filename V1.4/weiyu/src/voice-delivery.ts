import { feeling } from './reactions'
import type { Person } from './cast'
import type { Lang } from './words'

export type VoiceMood = 'everyday' | 'comfort' | 'joy' | 'spark' | 'night'

// Read the conversation locally. Only the resulting scene name goes to the voice service.
const distress = /つら[いく]|辛い|悲し|涙|泣[いきけ]|눈물|苦し|不安|寂し|怖い|傷つ|死にたい|消えたい|혼자라|힘들|슬프|슬펐|울었|울고|외롭|불안|무서|속상|괴로|죽고 싶|难过|委屈|伤心|失落|崩溃|孤独|害怕|焦虑|痛苦|想哭|不想活|自杀|\b(?:sad|cried|crying|hurt|overwhelmed|worried|scared|lonely|anxious|devastated|heartbroken)\b/i
const goodnight = /おやすみ|잘 자요?|晚安|睡个好觉|\b(?:good ?night|sleep well|sweet dreams)\b/i
const celebration = /おめでとう|すごいね|よくやった|축하|정말 잘했|대단해|恭喜|真棒|太棒了|\b(?:congrats|congratulations|well done|you did it|great news)\b/i
export function voiceMood(text: string, previousUser = ''): VoiceMood {
  const conversation = previousUser || text
  const mood = feeling(conversation)
  if (mood === 'tired' || mood === 'disappointed' || mood === 'isolated' || distress.test(conversation) || distress.test(text)) return 'comfort'
  if (goodnight.test(text) || goodnight.test(previousUser)) return 'night'
  if (mood === 'joy' || feeling(text) === 'joy' || celebration.test(text)) return 'joy'
  if (mood === 'crush' || feeling(text) === 'crush') return 'spark'
  return 'everyday'
}

// Multilingual Seo has occasionally misread these kanji in the Japanese test set.
// Hiragana preserves the spoken wording and the on-screen message remains intact.
export function cloudVoiceText(text: string, lang: Lang, id: Person) {
  return lang === 'ja' && id === 'seo' ? text.replace(/今日/g, 'きょう').replace(/今夜/g, 'こんや') : text
}

// Fine playback trims from the measured multilingual samples; pitch is preserved.
export function playbackTrim(lang: Lang, id: Person, mood: VoiceMood) {
  if (id === 'seo') return lang === 'ko' ? 0.91 : 0.93
  if (lang === 'zh' && id === 'yul') return mood === 'joy' ? 0.91 : 0.95
  return 1
}
