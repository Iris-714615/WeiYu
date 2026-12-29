import type { Lang } from './words'
import type { Person } from './cast'

export function buildReturnOpener(lang: Lang, person: Person, lastUser: string, memory: string, mood: string, phase: number) {
  const source = lastUser || memory || mood
  if (!source) return ({ en: 'Leave one honest sentence for next time.', ja: '次の夜のために、正直な一文を置いていこう。', ko: '다음 밤을 위해 솔직한 한 문장을 남겨요.', zh: '为下一次回来，先留下一句真实的话。' }[lang])
  const trimmed = source.slice(0, 72)
  const prefix = {
    en: { nagi: 'We can begin with', ren: 'We can pick up', yul: 'I want to hear more about', seo: 'I saved a place for' },
    ja: { nagi: 'この続きから始めよう', ren: 'ここから拾おう', yul: 'もう少し聞かせて', seo: 'この話の席を取っておいたよ' },
    ko: { nagi: '이 마음에서 시작해요', ren: '여기서 이어 가요', yul: '조금 더 들려줘요', seo: '이 이야기의 자리를 남겨 뒀어요' },
    zh: { nagi: '我们从这份心情开始', ren: '我们从这里接着说', yul: '我还想听你多说一点', seo: '我给这段故事留了位置' },
  }[lang][person]
  return phase > 0 ? `${prefix}：“${trimmed}”` : `“${trimmed}”`
}
