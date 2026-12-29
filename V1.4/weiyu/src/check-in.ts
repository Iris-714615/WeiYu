import type { Lang } from './words'
import { ids, type Person } from './cast'

export type CheckIn = { text: string; due: number }

export function promiseKey(_lang: Lang, id: Person) {
  const canonical = 'weiyu.promise.' + id
  if (typeof window === 'undefined') return canonical
  if (!localStorage.getItem(canonical)) {
    const legacyKeys = (['ja', 'ko', 'zh', 'en'] as Lang[]).map((locale) => 'weiyu.promise.' + locale + (id === 'nagi' ? '' : '.' + id))
    const legacy = legacyKeys.map((key) => ({ key, note: readCheckIn(key) })).filter((item): item is { key: string; note: CheckIn } => !!item.note).sort((a, b) => b.note.due - a.note.due)[0]
    if (legacy) {
      localStorage.setItem(canonical, JSON.stringify(legacy.note))
      legacyKeys.forEach((key) => { localStorage.removeItem(key) })
    }
  }
  return canonical
}

export function readCheckIn(key: string): CheckIn | null {
  try {
    const note = JSON.parse(localStorage.getItem(key) ?? 'null')
    return typeof note?.text === 'string' && note.text.trim() && Number.isFinite(note.due)
      ? { text: note.text, due: note.due }
      : null
  } catch {
    return null
  }
}

export function makeCheckIn(text: string, now = new Date()): CheckIn {
  const date = new Date(now)
  date.setHours(24, 0, 0, 0)
  return { text: text.trim(), due: date.getTime() }
}

export function clearCheckIn(key: string, expected: CheckIn, dueOnly = false, now = Date.now()) {
  const saved = readCheckIn(key)
  if (!saved || saved.text !== expected.text || saved.due !== expected.due || (dueOnly && saved.due > now)) return false
  localStorage.removeItem(key)
  return true
}

export const checkInText = {
  ja: { upcoming: '約束を保存済み', due: '約束の日です', replace: '約束を更新', skip: '今回の約束を取り消す', hint: '明日、ここから続けられます。話すかどうかはそのとき決められます。', failed: '約束を保存できませんでした。', quiet: '今は聞くだけ' },
  ko: { upcoming: '약속을 저장했어요', due: '약속을 확인할 시간', replace: '약속 수정', skip: '이번 약속 취소하기', hint: '내일 여기에서 이어갈 수 있어요. 계속 얘기할지는 그때 정해요.', failed: '약속을 저장하지 못했어요.', quiet: '지금은 듣기만 해요' },
  zh: { upcoming: '约定已保存', due: '约定到时间了', replace: '更新约定', skip: '取消这次约定', hint: '明天可以从这里接着聊，到时由你决定要不要开口。', failed: '暂时没能保存约定。', quiet: '这一刻只听你说' },
  en: { upcoming: 'Check-in saved', due: 'Your check-in is ready', replace: 'Update check-in', skip: 'Cancel this check-in', hint: 'Come back here tomorrow. You can decide then whether you want to talk about it.', failed: 'Couldn’t save this check-in.', quiet: 'Just listening for now' },
}

export function checkInReply(lang: Lang, id: Person, topic: string) {
  const lines = {
    ja: ['「{topic}」の続き、ゆっくり聞くよ。', '「{topic}」だったな。その後のこと、聞かせて。', 'あ、「{topic}」の話だね。あれからどうだった？', '「{topic}」の続きだね。どこからでもいいよ。'],
    ko: ['“{topic}” 얘기, 천천히 이어가요.', '“{topic}” 얘기였죠. 그 뒤로 어떻게 됐는지 들려줘요.', '아, “{topic}” 얘기네요. 그 뒤엔 어땠어요?', '“{topic}” 다음 이야기네요. 어디서부터든 좋아요.'],
    zh: ['「{topic}」的后来，我慢慢听。', '是「{topic}」那件事。说说后来吧。', '啊，是「{topic}」！后来怎么样了？', '接着聊「{topic}」吧，想从哪儿说都行。'],
    en: ['I remember you left “{topic}” for today. Take your time.', 'Right, “{topic}.” Tell me what happened next.', 'Oh, “{topic}”! How did it go?', 'Back to “{topic}.” Start wherever you like.'],
  }[lang][ids.indexOf(id)]
  return lines.replace('{topic}', () => topic)
}
