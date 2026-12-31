import type { Lang } from './words'
import type { Person } from './cast'

export type LanguageQuality = { score: number; checks: string[]; flags: string[] }

export function evaluateJapanese(text: string): LanguageQuality {
  const checks: string[] = []
  const flags: string[] = []
  if (/[。！？]/.test(text)) checks.push('punctuation')
  if (!/あなた|君|ちゃん|です|ます|だよ|よね/.test(text)) checks.push('pronoun-safe')
  if (/^つまり、|^要するに、|お気持ちお察しします|お気持ちはよく分かります/.test(text)) flags.push('template-or-explanation')
  if (/容子よく|聞いてみたいよ.*よ|何だったの.*何だったの|の見え方|の感じ方|に見え方|ちなんだり|遠回しな言い方だったり/.test(text)) flags.push('awkward-japanese')
  if (text.length > 80) flags.push('too-long')
  if (!/[ぁ-ゖァ-ヺ]/.test(text) || /那种|这样|那个|这个|因为|真的很|店里|那里|这里|我的|你的|已经|没有|可以|不是|然后|跟着|但是|需要|我们|你们|[가-힣]/.test(text)) flags.push('non-japanese')
  return { score: Math.max(0, Math.min(100, 55 + checks.length * 15 - flags.length * 18)), checks, flags }
}

export function evaluateKorean(text: string): LanguageQuality {
  const checks: string[] = []
  const flags: string[] = []
  if (/[.!?。！？]/.test(text)) checks.push('punctuation')
  if (/(요|어요|아요|죠|네요|돼요|할게요)[.!?。！？]?$/u.test(text.trim())) checks.push('haeyo-ending')
  if (/당신|그 감정|공감합니다|인용/.test(text)) flags.push('translationese')
  if (/들으면 듣고 싶|기대됐나 봐|제가 다 이해해요|마음이 느껴져요|그 마음(?:을|이)? ?잘 이해가 돼요|마음이 이해돼요|들어보고 싶어요 해요|좋은 일인데.*싶어요 해요|무슨 일인지 궁금해요 해요|말해 해요|들어 줄게 해요|해도 돼 해요|기억해 둘게 해요|기억해 두고 싶어요 해요|기대라는 게 원래|소중해서인 것 같|지금 이 웃음이 진짜|손재주가 좋으시네요|가치해진|한 번 더 가치|가치가 된 하루|가치 있는 하루였|편한 고리|고리가 됐/.test(text)) flags.push('awkward-korean')
  if (text.length > 70) flags.push('too-long')
  if (!/[가-힣]/.test(text) || /[ぁ-ゖァ-ヺ]|那种|这样|那个|这个/.test(text)) flags.push('non-korean')
  return { score: Math.max(0, Math.min(100, 55 + checks.length * 15 - flags.length * 18)), checks, flags }
}

export function evaluateLanguage(lang: Lang, text: string): LanguageQuality {
  if (lang === 'ja') return evaluateJapanese(text)
  if (lang === 'ko') return evaluateKorean(text)
  return { score: text.length > 0 ? 80 : 0, checks: text ? ['non-empty'] : [], flags: [] }
}

export function languageQualityHint(lang: Lang, person: Person) {
  if (lang === 'ja') return person === 'nagi' ? '短く、余白を残す。丁寧すぎないLINE口調。' : person === 'ren' ? '短い文で、観察した一点を返す。' : person === 'yul' ? '明るさは具体的な一箇所に置く。' : '軽い機知は一度だけ、すぐ本音へ。'
  if (lang === 'ko') return person === 'nagi' ? '말을 줄이고 여백을 남겨요.' : person === 'ren' ? '짧고 정확하게 한 가지를 짚어요.' : person === 'yul' ? '구체적으로 칭찬하고 과장하지 않아요.' : '장난은 한 번만, 바로 진심으로 돌아와요.'
  return ''
}
