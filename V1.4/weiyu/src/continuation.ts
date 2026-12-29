import type { Lang, Line } from './words'
import type { Person } from './cast'

export type Conversation = { savedAt: number; lines: Line[] }
const key = (lang: Lang, id: Person) => `weiyu.conversation.${lang}.${id}`
const autoKey = (lang: Lang, id: Person) => `weiyu.conversation.auto.${lang}.${id}`

export function loadConversation(lang: Lang, id: Person): Conversation | null {
  try {
    const value = JSON.parse(localStorage.getItem(key(lang, id)) ?? 'null')
    if (!Number.isFinite(value?.savedAt) || !Array.isArray(value?.lines)) return null
    const lines = value.lines.filter((line: Line) =>
      (line?.role === 'assistant' || line?.role === 'user') && typeof line.content === 'string' && line.content.trim(),
    ).slice(-12).map((line: Line) => ({ role: line.role, content: line.content.slice(0, 450) }))
    if (!lines.some((line: Line) => line.role === 'user') || lines.at(-1)?.role !== 'assistant') return null
    return { savedAt: value.savedAt, lines }
  } catch { return null }
}

export function saveConversation(lang: Lang, id: Person, history: Line[]) {
  const lines = history.slice(-12)
  if (!lines.some((line) => line.role === 'user') || lines.at(-1)?.role !== 'assistant') return null
  const value = { savedAt: Date.now(), lines }
  localStorage.setItem(key(lang, id), JSON.stringify(value))
  return value
}

export function clearConversation(lang: Lang, id: Person) {
  localStorage.removeItem(key(lang, id))
}

export function readConversationAutoSave(lang: Lang, id: Person) {
  return localStorage.getItem(autoKey(lang, id)) === '1'
}

export function setConversationAutoSave(lang: Lang, id: Person, enabled: boolean) {
  if (enabled) localStorage.setItem(autoKey(lang, id), '1')
  else localStorage.removeItem(autoKey(lang, id))
}

export const conversationText = {
  ja: { title: '話の続きを残す', description: '最近の12通までをこの端末に保存します。次に会ったとき、続きを開けます。', auto: '会話を自動保存する', autoDetail: 'オンにすると、返信のたびに最近の12通をこの端末に保存します。', save: '今の会話を保存', saved: '保存した会話', resume: '前の話の続きから', remove: '保存した会話を削除', confirm: '保存した会話を削除しますか？', scenarios: 'こんな夜も、ふたりで', error: '保存できませんでした。' },
  ko: { title: '대화 이어 두기', description: '최근 메시지 12개까지 이 기기에 저장해요. 다음에 만날 때 이어서 열 수 있어요.', auto: '대화 자동 저장', autoDetail: '켜면 답장이 올 때마다 최근 12개 메시지를 이 기기에 저장해요.', save: '지금 대화 저장', saved: '저장한 대화', resume: '지난 대화 이어가기', remove: '저장한 대화 삭제', confirm: '저장한 대화를 삭제할까요?', scenarios: '오늘 함께하고 싶은 것', error: '저장하지 못했어요.' },
  en: { title: 'Pick this up next time', description: 'Save your last 12 messages on this device so you can pick up where you left off.', auto: 'Save this chat automatically', autoDetail: 'When enabled, the latest 12 messages are saved on this device after each reply.', save: 'Save this chat', saved: 'Saved conversation', resume: 'Resume saved chat', remove: 'Delete saved chat', confirm: 'Delete the saved conversation?', scenarios: 'What shall we do tonight?', error: 'Couldn’t save the conversation.' },
  zh: { title: '把这段话留到下次', description: '在本机保存最近最多12条消息。下次见面可以从这里继续聊。', auto: '自动保存这段对话', autoDetail: '打开后，每次收到回复都会在本机保存最近12条消息。', save: '保存当前对话', saved: '已保存的对话', resume: '接着上次聊', remove: '删除已保存对话', confirm: '删除保存的对话吗？', scenarios: '今晚想一起做什么', error: '保存失败。' },
}

export const scenarios: Record<Lang, Record<Person, string[]>> = {
  en: {
    nagi: ['Pick a song for tonight', 'Let me tell you about my day', 'Keep me company for a bit'],
    ren: ['Sort out tomorrow with me', 'Help me write a reply', 'Help me decide what can wait'],
    yul: ['Pick a flower for me', 'Celebrate a small win with me', 'Tell me something good'],
    seo: ['Give today a title', 'Pick a jazz tune for tonight', 'Tell me something that’ll make me laugh'],
  },
  ja: {
    nagi: ['眠る前に一曲選んでほしい', '今日の小さな出来事を聞いて'],
    ren: ['明日の悩みを一緒に整理したい', '今日やり遂げたことを聞いて'],
    yul: ['小さなお祝いを一緒にしたい', '今の気分に合う花を選んで'],
    seo: ['今日にちょっと変わったタイトルをつけて', '眠る前に軽い話をしよう'],
  },
  ko: {
    nagi: ['잠들기 전에 노래 한 곡 골라 줘요', '오늘의 작은 이야기를 들어 줘요'],
    ren: ['내일의 고민을 같이 정리해 줘요', '오늘 해낸 일을 들어 줘요'],
    yul: ['작은 축하를 같이 하고 싶어요', '지금 기분에 어울리는 꽃을 골라 줘요'],
    seo: ['오늘 하루에 재미있는 제목을 붙여 줘요', '잠들기 전에 가볍게 이야기해요'],
  },
  zh: {
    nagi: ['睡前帮我选一首歌', '听我讲讲今天的小事'],
    ren: ['陪我理清明天的烦恼', '听我说今天做成了什么'],
    yul: ['一起庆祝一件小事', '给现在的心情选一朵花'],
    seo: ['给今天取个有趣的标题', '睡前聊点轻松的吧'],
  },
}
