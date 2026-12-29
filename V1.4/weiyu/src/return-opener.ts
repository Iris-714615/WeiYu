import type { Lang } from './words'
import type { Person } from './cast'

export function buildReturnOpener(lang: Lang, person: Person, memory: string) {
  const trimmed = memory.length > 60 ? `${memory.slice(0, 59)}…` : memory
  const prefix = {
    en: { nagi: 'We can begin with', ren: 'We can pick up', yul: 'I want to hear more about', seo: 'I saved a place for' },
    ja: { nagi: 'まだ話したかったら聞くよ', ren: '続きがあれば一緒に考えよう', yul: 'もう少し聞かせて', seo: 'ちょっと気になってたんだ' },
    ko: { nagi: '이 마음에서 시작해요', ren: '여기서 이어 가요', yul: '조금 더 들려줘요', seo: '이 이야기의 자리를 남겨 뒀어요' },
    zh: { nagi: '我们从这份心情开始', ren: '我们从这里接着说', yul: '我还想听你多说一点', seo: '我给这段故事留了位置' },
  }[lang][person]
  if (lang === 'ja') return `「${trimmed}」のこと、${prefix}。`
  if (lang === 'ko') return `“${trimmed}” — ${prefix}.`
  if (lang === 'en') return `${prefix} “${trimmed}”`
  return `${prefix}：“${trimmed}”`
}
