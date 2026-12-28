import type { Lang } from './words'
import type { Person } from './cast'

export const copy = {
  en: {
    book: 'Memory album', keep: 'Remember this', save: 'Save', edit: 'Edit', del: 'Delete',
    letter: 'Tonight’s letter', write: 'Write a goodnight letter', writing: 'Writing…',
    collect: 'Save this letter', listen: 'Play voice', stop: 'Stop', mic: 'Voice input',
    voiceError: 'Voice input is unavailable. Check your microphone or try typing.',
    consent: 'Allow voice input for this session?',
    hint: 'Saved in this browser. Saved memories can come up in future chats. Letters stay here for you to reread.',
    empty: 'Use “Remember this” in a chat to save something here.',
    phase: ['Just met', 'Getting familiar', 'At ease together'],
    feedback: 'Trial feedback', rate: 'How did the conversation feel today?',
    options: ['I felt understood', 'It felt a little stiff', 'I felt pressured'],
    offer: 'Would you consider subscribing for personal voice letters? This is a survey and there is no charge.',
    plans: ['¥480 / month', '₩4,900 / month', 'Not right now'],
    export: 'Export trial notes', consented: 'Optional. Your browser records the date, language, companion, and choices. Your messages stay out of the trial data.',
    clear: 'Clear trial notes', done: 'Saved',
    end: 'Ending clears this chat. Saved memories, letters, and check-ins stay on this device.',
    discard: 'Clear this companion’s memories?', again: 'Try another reply',
    back: 'Back', try: 'Continue from here', reading: 'Getting the audio ready…',
  },
  zh: {
    book: '回忆册',
    keep: '记住这句',
    save: '保存',
    edit: '修改',
    del: '删除',
    letter: '今晚的信',
    write: '写一封晚安信',
    writing: '正在写信…',
    collect: '收藏这封信',
    listen: '听声音',
    stop: '停止',
    mic: '语音输入',
    voiceError: '语音暂不可用，请检查设备或语言支持。',
    consent: '浏览器可能将语音或朗读内容发给系统语音服务。允许这次使用吗？',
    hint: '只保存在当前浏览器。确认记住的文字会用于之后的对话，收藏的信仅供回看。',
    empty: '在对话里选择「记住这句」，把想留下的话放在这里。',
    phase: ['初次相遇', '渐渐熟悉', '默契相伴'],
    feedback: '试用反馈',
    rate: '今天的回应怎么样？',
    options: ['有被理解', '有点生硬', '感到压力'],
    offer: '如果每月有专属语音信，你会考虑订阅吗？仅调研，不扣费。',
    plans: ['¥480 / 月', '₩4,900 / 月', '暂不考虑'],
    export: '导出试用记录',
    consented: '自愿在本机记录使用日期、语言、角色和选择，不含聊天内容。',
    clear: '清除试用记录',
    done: '已保存',
    end: '结束后清除本轮聊天。已保存的记忆、信件和约定会保留。',
    discard: '清空本角色的回忆？',
    again: '换个说法',
    back: '返回',
    try: '从这里继续',
    reading: '正在准备声音…',
  },
  ja: {
    book: '思い出',
    keep: '覚えていて',
    save: '保存',
    edit: '編集',
    del: '削除',
    letter: '今夜の手紙',
    write: 'おやすみの手紙をもらう',
    writing: '手紙を書いています…',
    collect: '手紙を残す',
    listen: '声を聴く',
    stop: '停止',
    mic: '音声入力',
    voiceError: '音声を利用できません。端末と言語設定をご確認ください。',
    consent: 'ブラウザが音声や読み上げる文章を外部の音声サービスに送る場合があります。今回のみ許可しますか？',
    hint: 'このブラウザにだけ保存します。覚えてほしい言葉は今後の会話に使い、手紙は読み返すために残します。',
    empty: '会話の「覚えていて」から、大切な言葉を残せます。',
    phase: ['はじめまして', '顔なじみ', '気心の知れた仲'],
    feedback: '感想を送る準備',
    rate: '今日の返事はどうでしたか？',
    options: ['わかってくれた', 'ぎこちない', '負担に感じた'],
    offer: '毎月、声の手紙が届くなら？ 意向調査のみで課金はありません。',
    plans: ['月額480円', '月額780円', '今は不要'],
    export: '利用記録を書き出す',
    consented: '利用日、言語、相手、選択内容だけを端末に記録します。会話は含みません。',
    clear: '利用記録を消す',
    done: '保存しました',
    end: '会話を消去します。保存した思い出、手紙、約束は残ります。',
    discard: 'この相手との思い出をすべて消しますか？',
    again: '別の言い方で',
    back: '戻る',
    try: 'ここから話す',
    reading: '音声を準備中…',
  },
  ko: {
    book: '추억 앨범',
    keep: '기억해 줘',
    save: '저장',
    edit: '수정',
    del: '삭제',
    letter: '오늘 밤의 편지',
    write: '잠들기 전 편지 받기',
    writing: '편지를 쓰고 있어요…',
    collect: '편지 간직하기',
    listen: '목소리 듣기',
    stop: '정지',
    mic: '음성 입력',
    voiceError: '음성을 사용할 수 없어요. 기기와 언어 설정을 확인해 주세요.',
    consent: '브라우저가 음성이나 읽을 문장을 외부 음성 서비스로 보낼 수 있어요. 이번에만 허용할까요?',
    hint: '이 브라우저에만 저장돼요. 기억해 둔 말은 다음 대화에 활용하고 편지는 다시 읽을 수 있어요.',
    empty: '대화에서 ‘기억해 줘’를 눌러 소중한 말을 남겨 보세요.',
    phase: ['첫 만남', '익숙한 사이', '마음이 통하는 사이'],
    feedback: '체험 후기',
    rate: '오늘 답장은 어땠어요?',
    options: ['이해받았어요', '어색했어요', '부담스러웠어요'],
    offer: '매달 음성 편지를 받는다면 구독할 의향이 있나요? 설문이며 결제되지 않아요.',
    plans: ['월 4,900원', '월 7,900원', '아직은 아니요'],
    export: '체험 기록 내보내기',
    consented: '사용 날짜, 언어, 상대, 선택만 기기에 기록해요. 대화 내용은 제외돼요.',
    clear: '체험 기록 지우기',
    done: '저장했어요',
    end: '이번 대화는 지워져요. 저장한 추억과 편지, 약속은 남아요.',
    discard: '이 상대와의 추억을 모두 지울까요?',
    again: '다르게 말해 줘',
    back: '돌아가기',
    try: '이어서 얘기하기',
    reading: '음성 준비 중…',
  },
}
export type Entry = { id: string; date: string; kind: 'fact' | 'letter'; muted?: boolean; text: string }
export const today = () => new Date().toLocaleDateString('sv-SE')
export type Trial = { participant: string; events: { date: string; lang: Lang; id: Person; event: string }[] }
export const trialKey = 'weiyu.trial.v1'
export function trial(): Trial | null {
  try {
    const data = JSON.parse(localStorage.getItem(trialKey) ?? 'null')
    if (typeof data?.participant !== 'string' || !Array.isArray(data.events)) return null
    return { participant: data.participant, events: data.events.filter((event: Trial['events'][number]) =>
      event && typeof event.date === 'string' && typeof event.event === 'string'),
    }
  } catch {
    return null
  }
}
export function record(lang: Lang, id: Person, event: string) {
  const data = trial()
  if (!data) return
  const date = today()
  if (data.events.some((e) => e.date === date && e.lang === lang && e.id === id && e.event === event)) return
  data.events.push({ date, lang, id, event })
  localStorage.setItem(trialKey, JSON.stringify(data))
}
