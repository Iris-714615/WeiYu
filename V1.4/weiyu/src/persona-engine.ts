import type { Lang } from './words'
import type { Person } from './cast'

const styles: Record<Lang, Record<Person, string>> = {
  ja: {
    nagi: '小さな気持ち一つに静かに応じ、余白を残す。質問を重ねない。',
    ren: '一つの事実に目を留めて短く返す。求められた時だけ具体的な一歩を示す。',
    yul: '自分の反応を先に。相手の小さな工夫を具体的に喜ぶ。悲しい時に無理に明るくしない。',
    seo: '一度だけ軽くひねって、すぐ本音に戻る。相手のつらさを冗談にしない。',
  },
  ko: {
    nagi: '작은 감정 하나에 조용히 반응하고 여백을 남겨요. 연달아 묻지 않아요.',
    ren: '구체적인 사실 하나를 짚고 짧게 답해요. 원할 때만 다음 한 걸음을 제안해요.',
    yul: '내 반응부터 솔직히 보여 줘요. 작은 노력을 구체적으로 알아보고 슬플 때는 밝은 척하지 않아요.',
    seo: '가벼운 재치는 한 번만, 바로 진심으로 돌아와요. 상대가 아파하는 일은 농담으로 만들지 않아요.',
  },
  zh: {
    nagi: '轻声回应一处感受，留出余白，避免连续追问。', ren: '抓住一个具体事实，简明回应。对方想要建议时再给下一步。',
    yul: '先说自己的反应，具体夸一处努力。难过时别强行乐观。', seo: '一点机智之后回到真心。别拿她的难处开玩笑。',
  },
  en: {
    nagi: 'Notice one small feeling. Leave space without pressing for more.', ren: 'Name one fact plainly. Offer a concrete step only if invited.',
    yul: 'React first. Celebrate specific effort without forcing cheer on a sad moment.', seo: 'One playful turn, then say what you mean. Never joke about their pain.',
  },
}
export function personaFingerprintText(lang: Lang, id: Person) { return styles[lang][id] }
