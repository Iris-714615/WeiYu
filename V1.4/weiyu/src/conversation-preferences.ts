import type { Person } from './cast'

export type ConversationPace = 'quiet' | 'balanced' | 'active'
export type Initiative = 'listen' | 'balanced' | 'lead'
export type ConversationPreferences = { pace: ConversationPace; initiative: Initiative; allowCheckins: boolean }

const key = (person: Person) => `weiyu.conversation-preferences.${person}.v1`
const defaults: ConversationPreferences = { pace: 'balanced', initiative: 'balanced', allowCheckins: true }

export function readConversationPreferences(person: Person): ConversationPreferences {
  if (typeof window === 'undefined') return defaults
  try {
    const value = JSON.parse(window.localStorage.getItem(key(person)) ?? 'null')
    if (!value) return defaults
    return { pace: value.pace === 'quiet' || value.pace === 'active' ? value.pace : 'balanced', initiative: value.initiative === 'listen' || value.initiative === 'lead' ? value.initiative : 'balanced', allowCheckins: value.allowCheckins !== false }
  } catch { return defaults }
}

export function saveConversationPreferences(person: Person, preferences: ConversationPreferences) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(key(person), JSON.stringify(preferences))
}

export function preferencePrompt(preferences: ConversationPreferences, lang: 'ja' | 'ko' | 'zh' | 'en') {
  const labels = {
    en: { quiet: 'Keep replies compact and leave room.', balanced: 'Keep a natural two-way rhythm.', active: 'Bring a little more momentum.', listen: 'Listen first and avoid leading questions.', balancedI: 'Offer one small opening when it fits.', lead: 'Take gentle initiative with a concrete next step.' },
    ja: { quiet: '短く返し、余白を残す。', balanced: '自然な往復のテンポにする。', active: '少しだけ会話を前に進める。', listen: 'まず聞き、誘導する質問を避ける。', balancedI: '合うときだけ小さな入口を出す。', lead: '具体的な次の一歩を穏やかに提案する。' },
    ko: { quiet: '짧게 답하고 여백을 남겨요.', balanced: '자연스럽게 주고받아요.', active: '대화에 조금 더 힘을 줘요.', listen: '먼저 듣고 이끄는 질문은 줄여요.', balancedI: '맞을 때만 작은 실마리를 건네요.', lead: '구체적인 다음 한 걸음을 부드럽게 제안해요.' },
    zh: { quiet: '回复短一点，留出余白。', balanced: '保持自然的来回节奏。', active: '更主动一点把话题往前带。', listen: '先听，不连续引导提问。', balancedI: '合适时给一个小入口。', lead: '温和地带出一个具体的下一步。' },
  }[lang]
  return `${labels[preferences.pace]} ${labels[preferences.initiative === 'balanced' ? 'balancedI' : preferences.initiative]}`
}
