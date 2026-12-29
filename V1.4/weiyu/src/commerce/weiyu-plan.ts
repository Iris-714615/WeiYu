export type WeiYuPlanId = 'plus' | 'premium'
export type WeiYuPlanCopy = {
  name: string
  tagline: string
  highlights: string[]
}

export const WEIYU_PLAN_SKUS: Record<WeiYuPlanId, string> = {
  plus: 'weiyu.night-plus.monthly',
  premium: 'weiyu.between-us.monthly',
}

export const WEIYU_PLAN_IDS: readonly WeiYuPlanId[] = ['plus', 'premium']

const copy: Record<'ja' | 'ko' | 'zh' | 'en', Record<WeiYuPlanId, WeiYuPlanCopy>> = {
  ja: {
    plus: {
      name: 'Night Plus',
      tagline: '夜の会話を、少し深く。',
      highlights: ['思い出の保存枠を拡張', '声の手紙を毎月保存', '4人の相手と続きから話せる'],
    },
    premium: {
      name: 'Between Us',
      tagline: 'あなたと相手だけの関係を育てる。',
      highlights: ['長期記憶をたっぷり保存', '声の手紙を優先生成', '関係の節目と日々の習慣を残せる'],
    },
  },
  ko: {
    plus: {
      name: 'Night Plus',
      tagline: '밤의 대화를 조금 더 깊게.',
      highlights: ['추억 저장 공간 확장', '매달 목소리 편지 저장', '네 명의 상대와 이어서 대화'],
    },
    premium: {
      name: 'Between Us',
      tagline: '우리만의 관계를 오래 키워요.',
      highlights: ['장기 기억을 넉넉하게 저장', '목소리 편지 우선 생성', '관계의 순간과 매일의 습관 보관'],
    },
  },
  zh: {
    plus: {
      name: 'Night Plus',
      tagline: '把夜晚的对话，再靠近一点。',
      highlights: ['扩大每个角色的记忆空间', '每月保存语音信', '四个角色都能从上次继续'],
    },
    premium: {
      name: 'Between Us',
      tagline: '把你和 TA 的关系，慢慢养成。',
      highlights: ['更充足的长期记忆', '语音信优先生成', '保存关系节点与每日习惯'],
    },
  },
  en: {
    plus: {
      name: 'Night Plus',
      tagline: 'Make the night a little closer.',
      highlights: ['More memory for each companion', 'Monthly voice letters', 'Continue with all four companions'],
    },
    premium: {
      name: 'Between Us',
      tagline: 'Grow a relationship that feels like yours.',
      highlights: ['Generous long-term memory', 'Priority voice letters', 'Keep milestones and daily rituals'],
    },
  },
}

export function weiYuPlanForSku(sku: string): WeiYuPlanId | null {
  if (sku === WEIYU_PLAN_SKUS.plus) return 'plus'
  if (sku === WEIYU_PLAN_SKUS.premium) return 'premium'
  return null
}

export function weiYuPlanCopy(language: string, plan: WeiYuPlanId): WeiYuPlanCopy {
  const localized = language === 'ja' || language === 'ko' || language === 'zh' || language === 'en' ? language : 'en'
  return copy[localized][plan]
}

export function isWeiYuSku(sku: string): boolean {
  return weiYuPlanForSku(sku) !== null
}
