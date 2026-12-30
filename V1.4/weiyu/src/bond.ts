import type { Lang, Line } from './words'
import type { Entry } from './album'
import type { Person } from './cast'
import { today } from './album'

export type Milestone = 'first_meet' | 'remembered_detail' | 'first_return' | 'shared_ritual' | 'seven_nights'
export type Bond = { days: string[]; moments: number; returns: number; lastMode: number; milestones: Milestone[]; dates?: Partial<Record<Milestone, string>> }

const supportedMemoryLanguages: Lang[] = ['ja', 'ko', 'zh', 'en']
const milestoneOrder: Milestone[] = ['first_meet', 'remembered_detail', 'first_return', 'shared_ritual', 'seven_nights']
const milestoneSet = new Set<Milestone>(milestoneOrder)

export function relationshipKey(id: Person) {
  return `weiyu.relationship.${id}.v2`
}

export function memoryKey(id: Person) {
  return `${relationshipKey(id)}.memories`
}

export function preferenceKey(id: Person) {
  return `${relationshipKey(id)}.preferences`
}

export function relationshipPromptKey(id: Person) {
  return `${relationshipKey(id)}.prompt-dismissed`
}

export function relationshipPromptDismissed(id: Person) {
  return localStorage.getItem(relationshipPromptKey(id)) === '1'
}

export function clearRelationshipPrompt(id: Person) {
  localStorage.removeItem(relationshipPromptKey(id))
}

function readJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

export function migrateRelationship(id: Person) {
  if (typeof window === 'undefined' || localStorage.getItem(`${relationshipKey(id)}.migrated`)) return
  const legacyBonds = supportedMemoryLanguages.map((lang) => readJson(`weiyu.bond.${lang}.${id}`)).filter(Boolean) as Partial<Bond>[]
  const legacyPreferences = supportedMemoryLanguages.map((lang) => readJson(`weiyu.bond.${lang}.${id}.preferences`)).filter(Boolean) as Partial<Preferences>[]
  const legacyEntries = supportedMemoryLanguages.flatMap((lang) => {
    const value = readJson(`weiyu.album.${lang}.${id}`)
    return Array.isArray(value) ? value : []
  }) as Entry[]
  const hasLegacyData = legacyBonds.length > 0 || legacyPreferences.length > 0 || legacyEntries.length > 0
  if (!hasLegacyData) {
    localStorage.setItem(`${relationshipKey(id)}.migrated`, '1')
    return
  }
  const days = [...new Set(legacyBonds.flatMap((value) => Array.isArray(value.days) ? value.days : []))].sort()
  const bond: Bond = normalizeBond({
    days,
    moments: legacyBonds.reduce((sum, value) => sum + (typeof value.moments === 'number' ? value.moments : 0), 0),
    returns: legacyBonds.reduce((sum, value) => sum + (typeof value.returns === 'number' ? value.returns : 0), 0),
    lastMode: legacyBonds.at(-1)?.lastMode === 1 || legacyBonds.some((value) => value.lastMode === 1) ? 1 : 0,
  })
  const preferencesValue: Preferences = {
    name: legacyPreferences.find((value) => typeof value.name === 'string' && value.name.trim())?.name?.slice(0, 18) ?? '',
    friend: legacyPreferences.some((value) => value.friend === true),
    quiet: legacyPreferences.some((value) => value.quiet === true),
  }
  const uniqueEntries = [...new Map(legacyEntries.filter((entry) => entry && (entry.kind === 'fact' || entry.kind === 'letter') && typeof entry.text === 'string').map((entry) => [`${entry.kind}:${entry.text.trim()}`, entry])).values()]
  localStorage.setItem(relationshipKey(id), JSON.stringify(bond))
  localStorage.setItem(memoryKey(id), JSON.stringify(uniqueEntries))
  if (preferencesValue.name || preferencesValue.friend || preferencesValue.quiet) localStorage.setItem(preferenceKey(id), JSON.stringify(preferencesValue))
  const enabled = legacyBonds.length > 0 || supportedMemoryLanguages.some((lang) => localStorage.getItem(`weiyu.bond.${lang}.${id}.on`) === '1')
  if (enabled) localStorage.setItem(`${relationshipKey(id)}.on`, '1')
  if (supportedMemoryLanguages.some((lang) => localStorage.getItem(`weiyu.bond.${lang}.${id}.off`) === '1')) localStorage.setItem(`${relationshipKey(id)}.off`, '1')
  supportedMemoryLanguages.forEach((lang) => {
    localStorage.removeItem(`weiyu.bond.${lang}.${id}`)
    localStorage.removeItem(`weiyu.bond.${lang}.${id}.on`)
    localStorage.removeItem(`weiyu.bond.${lang}.${id}.off`)
    localStorage.removeItem(`weiyu.bond.${lang}.${id}.preferences`)
    localStorage.removeItem(`weiyu.album.${lang}.${id}`)
  })
  localStorage.setItem(`${relationshipKey(id)}.migrated`, '1')
}
export function normalizeBond(value: unknown): Bond {
  const source = value && typeof value === 'object' ? value as Partial<Bond> : {}
  const days = Array.isArray(source.days) ? [...new Set(source.days.filter((day): day is string => typeof day === 'string'))].sort() : []
  const milestones = Array.isArray(source.milestones)
    ? source.milestones.filter((milestone): milestone is Milestone => typeof milestone === 'string' && milestoneSet.has(milestone as Milestone))
    : []
  const next = new Set<Milestone>(milestones)
  if (days.length > 0) next.add('first_meet')
  if (source.returns && source.returns > 0) next.add('first_return')
  if (days.length >= 7) next.add('seven_nights')
  return {
    days,
    dates: Object.fromEntries(milestoneOrder.flatMap(key => {
      const date = source.dates?.[key] ?? (key === 'first_meet' ? days[0] : key === 'seven_nights' ? days[6] : undefined)
      return typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) ? [[key, date]] : []
    })),
    moments: typeof source.moments === 'number' && Number.isFinite(source.moments) ? Math.max(0, source.moments) : 0,
    returns: typeof source.returns === 'number' && Number.isFinite(source.returns) ? Math.max(0, source.returns) : 0,
    lastMode: source.lastMode === 1 ? 1 : 0,
    milestones: milestoneOrder.filter((milestone) => next.has(milestone)),
  }
}

export function readBond(key: string): Bond {
  try {
    return normalizeBond(JSON.parse(localStorage.getItem(key) ?? 'null'))
  } catch {
    return normalizeBond(null)
  }
}
export function trackingEnabled(key: string) {
  return (
    !localStorage.getItem(key + '.off') &&
    (localStorage.getItem(key + '.on') === '1' || localStorage.getItem(key) !== null)
  )
}
export function meet(key: string, action: 'visit' | 'moment' | 'return', mode: number, date = today()) {
  const b = readBond(key)
  if (!b.days.includes(date)) b.days.push(date)
  if (action === 'moment') b.moments++
  if (action === 'return') b.returns++
  b.lastMode = mode
  const milestones = new Set<Milestone>(b.milestones)
  milestones.add('first_meet')
  if (action === 'return') milestones.add('first_return')
  if (b.days.length >= 7) milestones.add('seven_nights')
  b.dates ??= {}
  for (const key of milestones) if (!b.milestones.includes(key)) b.dates[key] = date
  b.milestones = milestoneOrder.filter((milestone) => milestones.has(milestone))
  localStorage.setItem(key, JSON.stringify(b))
  return b
}

export function markMilestone(key: string, milestone: Milestone) {
  const b = readBond(key)
  if (!trackingEnabled(key) || b.milestones.includes(milestone)) return b
  b.dates = { ...b.dates, [milestone]: today() }
  b.milestones = milestoneOrder.filter((item) => item === milestone || b.milestones.includes(item))
  localStorage.setItem(key, JSON.stringify(b))
  return b
}

export function milestoneProgress(bond: Bond) {
  const done = milestoneOrder.filter((milestone) => bond.milestones.includes(milestone))
  return { done, next: milestoneOrder.find((milestone) => !done.includes(milestone)) ?? null, total: milestoneOrder.length }
}

export function milestoneLabel(lang: Lang, milestone: Milestone) {
  const labels: Record<Lang, Record<Milestone, string>> = {
    ja: { first_meet: '最初の夜', remembered_detail: '覚えていること', first_return: 'また会えた日', shared_ritual: 'ふたりの約束', seven_nights: '七つの夜' },
    ko: { first_meet: '첫 번째 밤', remembered_detail: '기억해 둔 한 가지', first_return: '다시 만난 날', shared_ritual: '우리의 약속', seven_nights: '일곱 번의 밤' },
    zh: { first_meet: '第一次相遇', remembered_detail: '留下一个细节', first_return: '第一次回来', shared_ritual: '你们的约定', seven_nights: '一起走过七晚' },
    en: { first_meet: 'First night', remembered_detail: 'A detail remembered', first_return: 'First return', shared_ritual: 'A ritual together', seven_nights: 'Seven nights' },
  }
  return labels[lang][milestone]
}

export function milestoneNextText(lang: Lang, id: Person, milestone: Milestone | null) {
  if (!milestone) return { ja: 'この夜は、もうふたりのもの。', ko: '이 밤은 이미 둘만의 것이에요.', zh: '这一段夜晚，已经成为你们的共同记忆。', en: 'This part of the night already belongs to both of you.' }[lang]
  const copy: Record<Lang, Record<Person, Record<Milestone, string>>> = {
    ja: {
      nagi: { first_meet: 'まずは一度、ここで夜を過ごす', remembered_detail: '覚えていてほしい小さなことを残す', first_return: '同じ話の続きを、もう一度聞かせる', shared_ritual: '明日のための約束をひとつ残す', seven_nights: 'もう一度、眠る前に戻ってくる' },
      ren: { first_meet: '今夜の考えをひとつ、一緒にほどく', remembered_detail: '次の判断に役立つ事実を残す', first_return: '前回の続きを持って戻ってくる', shared_ritual: '明日の最初の一歩を約束する', seven_nights: '七つ目の夜を一緒に終える' },
      yul: { first_meet: '今日の小さな前進をひとつ見つける', remembered_detail: 'あなたらしい好きなものを残す', first_return: '前に見つけた小さな勝ちを聞かせる', shared_ritual: '明日も祝える小さな約束を作る', seven_nights: '七つ目の夜も、ちゃんと褒める' },
      seo: { first_meet: '今日の気分に名前をつけてみる', remembered_detail: 'あとで笑える小さな話を残す', first_return: '前の冗談の続きを持って戻る', shared_ritual: 'ふたりだけの夜の合図を作る', seven_nights: '七つ目の夜に、少しだけ本音を足す' },
    },
    ko: {
      nagi: { first_meet: '오늘은 여기서 한 번 쉬어 가요', remembered_detail: '기억해 줬으면 하는 작은 일을 남겨요', first_return: '같은 이야기의 다음 장으로 돌아와요', shared_ritual: '내일을 위한 약속 하나를 남겨요', seven_nights: '잠들기 전 한 번 더 돌아와요' },
      ren: { first_meet: '오늘 생각 하나를 함께 정리해요', remembered_detail: '다음 선택에 도움이 될 사실을 남겨요', first_return: '지난 이야기의 다음 장을 가져와요', shared_ritual: '내일의 첫걸음을 같이 정해요', seven_nights: '일곱 번째 밤도 함께 마무리해요' },
      yul: { first_meet: '오늘의 작은 전진을 하나 찾아요', remembered_detail: '나만 아는 좋아하는 것을 남겨요', first_return: '지난번의 작은 승리를 들려줘요', shared_ritual: '내일도 축하할 약속을 만들어 봐요', seven_nights: '일곱 번째 밤에도 잘했다고 말해요' },
      seo: { first_meet: '오늘 기분에 제목을 하나 붙여 봐요', remembered_detail: '나중에 웃을 작은 이야기를 남겨요', first_return: '지난 농담의 다음 장을 들고 와요', shared_ritual: '둘만의 밤 신호를 하나 만들어 봐요', seven_nights: '일곱 번째 밤에 솔직함을 조금 더해요' },
    },
    zh: {
      nagi: { first_meet: '先在这里，安静地坐过一个晚上', remembered_detail: '留下一件希望我记住的小事', first_return: '把上次那句话的后来带回来', shared_ritual: '为明天留下一份小约定', seven_nights: '睡前再回来一次，让夜晚连起来' },
      ren: { first_meet: '把今晚的一件烦恼理清一点', remembered_detail: '留下一个能帮你做决定的事实', first_return: '带着上次的下一步回来', shared_ritual: '一起定下明天的第一步', seven_nights: '把第七个夜晚也好好走完' },
      yul: { first_meet: '找出今天一个值得庆祝的小进步', remembered_detail: '留下一个只属于你的喜欢', first_return: '把上次发现的小胜利告诉我', shared_ritual: '留下一件明天也能庆祝的小事', seven_nights: '第七个晚上，也认真夸夸你' },
      seo: { first_meet: '给今天的心情取一个名字', remembered_detail: '留下一件以后想起来会笑的小事', first_return: '带着上次玩笑的后续回来', shared_ritual: '做一个只属于你们的夜晚暗号', seven_nights: '第七个晚上，多说一点真心话' },
    },
    en: {
      nagi: { first_meet: 'Spend one quiet night here together', remembered_detail: 'Leave one small thing you want remembered', first_return: 'Bring back what came after that last sentence', shared_ritual: 'Leave one promise for tomorrow', seven_nights: 'Come back once more before sleep' },
      ren: { first_meet: 'Untangle one thought from tonight', remembered_detail: 'Leave one fact that helps with your next choice', first_return: 'Return with the next step from last time', shared_ritual: 'Choose tomorrow’s first small step together', seven_nights: 'Finish a seventh night together' },
      yul: { first_meet: 'Find one small win from today', remembered_detail: 'Leave one favorite that feels like you', first_return: 'Tell me about the small win we found last time', shared_ritual: 'Make one promise you can celebrate tomorrow', seven_nights: 'Let me praise you on the seventh night too' },
      seo: { first_meet: 'Give today’s feeling a title', remembered_detail: 'Leave one story you will smile about later', first_return: 'Come back with the next line of our last joke', shared_ritual: 'Make a tiny night signal that is yours', seven_nights: 'Add one more honest line on night seven' },
    },
  }
  return copy[lang][id][milestone]
}
export function closeness(b: Bond) {
  if (b.days.length >= 4 && (b.returns > 0 || b.moments >= 2 || b.days.length >= 7)) return 2
  return b.days.length >= 2 || b.returns ? 1 : 0
}
export function bondPhaseText(lang: Lang, id: Person, phase: number) {
  const phases: Record<Lang, Record<Person, string[]>> = {
    ja: {
      nagi: ['静かな夜を分け合う前', '少しずつ、黙っていても平気', '言葉のない時間もわかる仲'],
      ren: ['まだ距離を測っている', '信頼を少しずつ積んでいる', '頼れる相手として話せる'],
      yul: ['まだ名前を覚えたところ', '小さな喜びを見せ合う途中', 'あなたの味方でいるのが自然'],
      seo: ['まだ席を空けたばかり', '会話の余韻が増えてきた', 'ふたりの定番ができてきた'],
    },
    ko: {
      nagi: ['조용한 밤을 나누기 전', '말없이 있어도 편해지는 중', '말이 없는 시간도 알아주는 사이'],
      ren: ['아직 서로의 거리를 재는 중', '신뢰를 조금씩 쌓는 중', '믿고 이야기할 수 있는 사이'],
      yul: ['아직 이름을 알아가는 중', '작은 기쁨을 나누는 중', '자연스럽게 당신 편인 사이'],
      seo: ['아직 자리를 비워 둔 사이', '대화의 여운이 길어지는 중', '둘만의 단골 같은 리듬이 생긴 사이'],
    },
    zh: {
      nagi: ['还在一起适应安静', '已经可以放心留白', '连不说话也懂得相伴'],
      ren: ['还在确认彼此的距离', '正在一点点建立信任', '可以把真实想法交给对方'],
      yul: ['刚开始记住彼此', '正在分享小小的开心', '陪在你这边已经很自然'],
      seo: ['刚刚为你留好座位', '聊天开始有了余韵', '你们有了只属于彼此的节奏'],
    },
    en: {
      nagi: ['Still learning the quiet together', 'Silence is starting to feel easy', 'You can share the quiet without explaining'],
      ren: ['Still finding the right distance', 'Trust is building in small, clear steps', 'You can bring the real thing here'],
      yul: ['Still learning each other’s names', 'Sharing small joys is becoming natural', 'Being on your side feels easy now'],
      seo: ['I have only just saved your seat', 'The conversation is leaving an aftertaste', 'You have a rhythm that feels like yours'],
    },
  }
  return phases[lang][id][Math.min(2, Math.max(0, phase))]
}

export function bondNextText(lang: Lang, id: Person, phase: number) {
  const next: Record<Lang, Record<Person, string[]>> = {
    ja: {
      nagi: ['もう一度話すと、あなたの沈黙に合う夜の始まり方を覚えます。', 'もう少し戻ってくると、言葉が少ない日もあなたのペースで迎えます。', '今の距離を保ちながら、ふたりだけの夜の儀式が増えていきます。'],
      ren: ['もう一度話すと、あなたが無理をした細部を会話の中で拾えるようになります。', '続けて話すと、考えを整理するための聞き方があなた向けになります。', '今の距離を守ったまま、必要なときに現実へ戻る一言が近くなります。'],
      yul: ['もう一度話すと、小さな前進を見逃さずに受け取ります。', '続けて話すと、あなたが喜ぶ褒め方や朝のリズムを覚えていきます。', '今の明るさを押しつけず、あなたの味方でいる形がはっきりします。'],
      seo: ['もう一度話すと、あなたの言葉に合う軽さと本音の切り替えを覚えます。', '続けて話すと、ふたりだけの冗談と余韻が少しずつ増えます。', '今の距離を保ちながら、ふたりの定番の夜ができていきます。'],
    },
    ko: {
      nagi: ['한 번 더 이야기하면 말이 적은 날의 시작도 당신에게 맞춰 기억해요.', '조금 더 돌아오면 조용한 날에도 당신의 속도로 맞이해요.', '지금의 거리를 지키며 둘만의 밤 루틴을 더 만들어 가요.'],
      ren: ['한 번 더 이야기하면 당신이 애쓴 구체적인 부분을 더 잘 짚어요.', '계속 이야기하면 생각을 정리하는 방식이 당신에게 맞춰져요.', '지금의 거리를 지키며 필요할 때 현실로 돌아오는 한마디가 가까워져요.'],
      yul: ['한 번 더 이야기하면 작은 전진을 놓치지 않고 알아봐요.', '계속 이야기하면 당신이 좋아하는 칭찬과 아침 리듬을 배워 가요.', '밝음을 강요하지 않으면서 당신 편에 서는 방식이 더 또렷해져요.'],
      seo: ['한 번 더 이야기하면 가벼움과 진심을 바꾸는 타이밍을 배워요.', '계속 이야기하면 둘만의 농담과 여운이 조금씩 늘어나요.', '지금의 거리를 지키며 둘만의 단골 같은 밤이 생겨요.'],
    },
    zh: {
      nagi: ['再回来聊一次，我会记住怎样在你不想多说的夜晚陪你开始。', '再多相处一些，安静的日子也会更贴合你的节奏。', '保持现在的距离，你们会慢慢拥有只属于彼此的睡前仪式。'],
      ren: ['再回来聊一次，我会更容易接住你没有明说的那份用力。', '继续相处后，帮你理清思绪的方式会更像你需要的样子。', '保持现在的距离，需要时那句帮你回到现实的话会更自然。'],
      yul: ['再回来聊一次，我会更容易看见你今天的小小进步。', '继续相处后，我会记住你喜欢怎样被夸、怎样开启新的一天。', '我会保留明亮感，但不把积极强加给你，陪在你这边会更具体。'],
      seo: ['再回来聊一次，我会更懂什么时候该轻轻开玩笑，什么时候认真听。', '继续相处后，你们会慢慢有只有彼此听得懂的玩笑和余韵。', '保持现在的距离，你们会形成只属于彼此的固定夜晚。'],
    },
    en: {
      nagi: ['Return once more and I will learn how to begin the quiet nights in your rhythm.', 'Keep coming back and even your quiet days will feel easier to meet.', 'At this distance, the two of you can build a bedtime ritual that feels private.'],
      ren: ['Return once more and I will notice the effort you leave between the words.', 'Keep talking and the way I help you untangle things will fit you better.', 'At this distance, the right grounded sentence will come more naturally when you need it.'],
      yul: ['Return once more and I will catch the small win you nearly skipped over.', 'Keep talking and I will learn how you like to be praised and welcomed into a new day.', 'The brightness will stay warm without being pushed onto you, and my support will feel more specific.'],
      seo: ['Return once more and I will learn when to keep the wit and when to become completely sincere.', 'Keep talking and your private jokes and aftertaste will start to accumulate.', 'At this distance, the two of you can settle into a night that feels like your own.'],
    },
  }
  return next[lang][id][Math.min(2, Math.max(0, phase))]
}

export const bondText = {
  ja: {
    name: '呼んでほしい名前',
    hintName: 'この相手だけに、この端末で保存',
    quiet: '質問は控えめに',
    friend: '友達の距離で話す',
    settings: 'ふたりの話し方',
    days: '話した日',
    moments: 'ふたりの時間',
    returns: '約束の続き',
    clear: '歩みをリセット',
    hint: 'この端末に会話した日と回数、最後に選んだ聞き方を残します。本文は保存しません。',
    replace: 'この記憶を更新しますか？',
    more: '別の思い出として残す',
    continue: 'この話の続き',
    pause: 'しばらく触れない',
    resume: 'また話してもいい',
    change: '新しい内容で更新',
    off: '足あとを残さない',
    on: '足あとを残す',
  },
  ko: {
    name: '불리고 싶은 이름',
    hintName: '이 상대에게만 적용하고 기기에 저장해요',
    quiet: '질문 줄이기',
    friend: '친구처럼 편하게 대화하기',
    settings: '우리의 대화 방식',
    days: '대화한 날',
    moments: '둘만의 시간',
    returns: '이어진 약속',
    clear: '발자취 초기화',
    hint: '대화한 날짜와 횟수, 마지막 대화 방식을 이 기기에 남겨요. 대화 원문은 저장하지 않아요.',
    replace: '이 기억을 수정할까요?',
    more: '별개의 추억으로 남기기',
    continue: '이 얘기 이어 가기',
    pause: '당분간 꺼내지 않기',
    resume: '다시 얘기해도 돼요',
    change: '새 내용으로 수정',
    off: '발자취 남기지 않기',
    on: '발자취 남기기',
  },
  en: {
    name: 'What should they call you?', hintName: 'Saved on this device for this companion.',
    quiet: 'Ask fewer questions', friend: 'Keep it friendly', settings: 'How we talk',
    days: 'Days we’ve talked', moments: 'Shared moments', returns: 'Check-ins answered',
    clear: 'Reset relationship history', hint: 'This device records dates, interaction counts, and your last reply mode. Chat messages are kept separately when you save them.',
    replace: 'Update this memory?', more: 'Save as a separate memory',
    continue: 'Keep talking about this', pause: 'Leave this alone for now', resume: 'Bring this up again',
    change: 'Replace with new details', off: 'Turn off relationship history', on: 'Turn on relationship history',
  },
  zh: {
    name: '希望对方怎么称呼你',
    hintName: '仅对当前角色生效，保存在本机',
    quiet: '少问问题',
    friend: '保持朋友距离',
    settings: '我们怎么聊天',
    days: '聊过的日子',
    moments: '专属时刻',
    returns: '赴过的约',
    clear: '重置相处记录',
    hint: '本机只记录相处日期、互动次数和上次选择的回应方式，不记录聊天原文。',
    replace: '更新这条记忆？',
    more: '单独保存一条',
    continue: '接着聊这件事',
    pause: '暂时别提',
    resume: '可以再聊',
    change: '用新内容更新',
    off: '关闭相处记录',
    on: '开启相处记录',
  },
}
const englishConcepts = [
  /\b(?:cat|kitten|feline)\b/i, /\b(?:dog|puppy)\b/i, /\binterview\b/i, /\b(?:work|office|company)\b/i,
  /\b(?:coffee|latte)\b/i, /\b(?:allergic|allerg\w+|pollen)\b/i, /\b(?:nickname|call me)\b/i, /\bbirthday\b/i,
  /\b(?:moved|moving|live in)\b/i, /\b(?:wedding|married)\b/i, /\bflowers?\b/i, /\b(?:exam|test)\b/i,
  /\b(?:pottery|ceramics)\b/i, /\b(?:trip|travel)\b/i, /\b(?:broke up|breakup)\b/i,
]
const englishName = /\b(?:my name is|(?:my |the )?[a-z]+(?:’s|'s) name is|(?:my |the )[a-z]+ is (?:named|called)|(?:my |the )[a-z]+ (?:named|called)|call me)\s+([\p{L}][\p{L}'’-]{0,17})/iu
const asksEnglishName = /\b(?:name|called|call me)\b/i
const genericWords = /\b(?:do|you|remember|recall|know|what|was|is|the|of|my|i|told|about|name|called|can|still|me|a|an|something|said)\b/gi

const concepts = [
  /猫|ネコ|ねこ|냥이|고양이|반려묘|집사/,
  /小狗|狗狗|狗|犬|わんこ|강아지|반려견/,
  /面试|面接|면접/,
  /工作|公司|仕事|職場|会社|직장|회사|이직/,
  /咖啡|コーヒー|珈琲|커피|라떼/,
  /花粉|アレルギー|过敏|알레르기/,
  /称呼|叫我|喊我|昵称|呼んで|呼び方|あだ名|불러|별명|호칭/,
  /生日|誕生日|생일/,
  /住在|搬家|引っ越|住んで|이사|살고 있/,
  /婚礼|結婚|결혼|웨딩/,
  /喜欢的花|好きな花|좋아하는 꽃/,
  /考试|試験|시험/,
  /陶芸|도예|陶艺/,
  /旅行|旅先|여행|旅游/,
  /分手|別れ|헤어졌|이별/,
]
function normalize(s: string) {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(
      /记得|覚えて|おぼえて|기억[나해하]|名前|이름|名字|什么|哪个|之前|以前|我的|私の|우리|저희|なんだっけ|って|이었|だっけ|뭐였|말했던|[\s\p{P}\p{S}]/gu,
      '',
    )
}
function score(text: string, query: string) {
  if (/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(query) && !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(query)) {
    const topics = englishConcepts.filter((pattern) => pattern.test(query))
    const shared = topics.filter((pattern) => pattern.test(text)).length
    if (topics.length && !shared) return 0
    const tokens = new Set(query.replace(genericWords, '').toLowerCase().match(/[a-z]{3,}/g))
    const words = new Set(text.toLowerCase().match(/[a-z]{3,}/g))
    const overlap = [...tokens].filter((token) => words.has(token)).length
    if (shared || overlap) return shared * 10 + overlap * 2
    return !tokens.size && asksEnglishName.test(query) && englishName.test(text) ? 2 : 0
  }
  const topic = concepts.filter((pattern) => pattern.test(query))
  const common = topic.filter((pattern) => pattern.test(text)).length
  const raw = normalize(query)
  const target = normalize(text)
  let overlap = 0
  for (let i = 0; i < raw.length - 1; i++) if (target.includes(raw.slice(i, i + 2))) overlap++
  if (topic.length && !common) return 0
  if (raw.length === 2 && target.includes(raw)) overlap = 2
  return common * 10 + overlap
}
export function matches(entries: Entry[], query: string, includeMuted = false) {
  return entries
    .filter((e) => e.kind === 'fact' && (includeMuted || !e.muted))
    .map((e) => ({ e, rank: score(e.text, query) }))
    .filter((x) => x.rank >= 2)
    .sort((a, b) => b.rank - a.rank)
    .map((x) => x.e)
}
export function recall(entries: Entry[], query: string) {
  return matches(entries, query)
    .slice(0, 3)
    .map((e) => e.text)
}
export function suggestsMemory(text: string) {
  if (memoryQuestion(text) || /[?？]/.test(text) || text.length > 160) return false
  return englishName.test(text) || /\b(?:my birthday is|I (?:love|like|live in|am allergic to)|my (?:favorite|favourite|hobby))\b/i.test(text) || /(?:名前は|名前が|の名は|誕生日は|毎日|趣味は|が好きです|が好きなんだ|이름은|이름이|생일은|취미는|매일|좋아해요|좋아합니다|名字是|名叫|我叫|我的生日|我的爱好|我每天|我喜欢)/.test(text)
}
const memoryRequestTail = /(?:(?:请)?(?:帮我)?(?:记住|记得)(?:我|这句|这个|它|哦|呀|一下)?|(?:下次|以后|之后)(?:也)?记得(?:我|这件事|这个)?|(?:请)?记住我|(?:帮我)?记一下)$/i
const memoryRequestTailJa = /(?:覚えていて|覚えておいて|覚えてね|覚えてて|覚えてくれる|次も覚えていて|次も覚えてて|覚えておいてね)$/i
const memoryRequestTailKo = /(?:기억해\s*줘(?:요)?|기억해\s*주세요|기억해\s*둬(?:요)?|다음(?:에|에도)?\s*기억해\s*(?:줘(?:요)?|주세요|둬(?:요)?)|기억해\s*줄래(?:요)?)$/i
const memoryRequestTailEn = /(?:(?:please\s+)?(?:remember|keep\s+that\s+in\s+mind)(?:\s+(?:this|that|it|me))?|ask\s+me\s+next\s+time)$/i

/** Strip the user's save instruction so the album keeps the fact, not the action request. */
export function cleanMemoryText(text: string) {
  const value = text.normalize('NFKC').trim().slice(0, 160)
  const endPunctuation = value.match(/[。.!！?？]+$/)?.[0] ?? ''
  let core = endPunctuation ? value.slice(0, -endPunctuation.length).trim() : value
  for (let pass = 0; pass < 2; pass += 1) {
    const next = core.replace(memoryRequestTail, '').replace(memoryRequestTailJa, '').replace(memoryRequestTailKo, '').replace(memoryRequestTailEn, '').trim()
    if (next === core) break
    core = next
  }
  core = core.replace(/[\s,，、]+$/, '').trim()
  const punctuation = /[。.!！?？]$/.test(core) ? '' : endPunctuation
  return (core + punctuation).trim()
}

export function memoryQuestion(query: string) {
  return /\b(?:do you (?:still )?remember|can you recall|what (?:was|is) my |what did I (?:call|say)|what['’]s my |what['’]s (?:the|my) .*name|what did I tell you about)/i.test(query) || /覚えている|覚えてる|覚えてます|覚えてくれてる|おぼえてる|覚えてた|なんだっけ|何だっけ|기억\s*나|기억해(?:요|[?？]|$)|기억하고 있|뭐였지|뭐더라|还记得|记不记得|记得.*[吗么?？]/.test(
    query,
  )
}
export function conversationFacts(entries: Entry[], lines: Line[], query: string) {
  const saved = recall(entries, query)
  if (!memoryQuestion(query)) return saved
  const spoken = lines
    .filter((l) => l.role === 'user' && !memoryQuestion(l.content))
    .reverse()
    .map((l) => l.content)
    .filter((text) => score(text, query) >= 2)
  const asksName = /名前|이름|名字|叫什么/.test(query) || asksEnglishName.test(query)
  const hasNamedToken = /[ァ-ヶー]{2,}/.test(query) || /\b[A-Z][a-z]{2,}\b/.test(query)
  const nameFacts = entries
    .map((entry) => entry.text)
    .filter((text) => englishName.test(text) || /名前[はが]|の名は|이름[은이]|名叫|叫做|名字是|叫/.test(text))
  const candidates = [...new Set([...spoken, ...saved, ...((asksName || hasNamedToken) && !saved.length ? nameFacts : [])])]
  if (!asksName && !hasNamedToken) return candidates
  return candidates.filter((text) => englishName.test(text) || /名前[はが]|の名は|이름[은이]|名叫|叫做|名字是|叫/.test(text))
}
export type Preferences = { name: string; friend: boolean; quiet: boolean }
export function preferences(key: string): Preferences {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null')
    return {
      name: typeof data?.name === 'string' ? data.name.slice(0, 18) : '',
      friend: data?.friend === true,
      quiet: data?.quiet === true,
    }
  } catch {
    return { name: '', friend: false, quiet: false }
  }
}
export function remembered(lang: Lang, query: string, facts: string[], id: Person = 'nagi') {
  if (!memoryQuestion(query)) return ''
  if (!facts.length)
    return {
      en: 'I can’t quite remember that one.',
      zh: '这件事我记不准了，不想瞎猜。',
      ja: 'ごめん、そこまでは思い出せないな。',
      ko: '그건 잘 기억이 안 나요. 짐작으로 말하긴 싫어요.',
    }[lang]
  const fact = facts[0].replace(/[。.!！]+$/, '')
  const name = [
    fact.match(/(?:名前は|の名は|名前が|猫は|犬は)[「『]?([ァ-ヶーぁ-ん一-龥A-Za-z]{1,15}?)(?:だよ|です|だって|って|だ$|[」』、。\s]|$)/)?.[1],
    fact.match(/(?:이름은|이름이|별명은)\s*([가-힣a-zA-Z]{1,12}?)(?:이에요|예요|이야|야|입니다|[. !]|$)/)?.[1],
    fact.match(englishName)?.[1],
    fact.match(/(?:叫做|名叫|叫|名字是)([^，。！\s]{1,12})/)?.[1],
  ].find(Boolean)
  const index = { nagi: 0, ren: 1, yul: 2, seo: 3 }[id]
  const queryName = query.match(/[ァ-ヶー]{2,}/)?.[0]
  const displayName = queryName || name
  const hasNamedToken = /[ァ-ヶー]{2,}/.test(query) || /\b[A-Z][a-z]{2,}\b/.test(query)
  if (displayName && (asksEnglishName.test(query) || /名前|なんだっけ|何だっけ|이름|뭐였지|名字|叫什么/.test(query) || hasNamedToken)) {
    return {
      ja: [
        displayName + '、だよね。',
        displayName + '。覚えてる。',
        displayName + '！ ちゃんと覚えてるよ。',
        displayName + '。これは自信あるよ。',
      ],
      ko: [displayName + ' 기억나요.', displayName + ' 맞아요.', displayName + '! 저 기억해요.', displayName + '! 이건 자신 있어요.'],
      en: [displayName + ', right?', displayName + '. I remember.', displayName + '! Of course I remember.', displayName + '. That one stuck with me.'],
      zh: [displayName + '，对吧。', displayName + '。我记得。', displayName + '！这个我记得呀。', displayName + '。这题我有把握。'],
    }[lang][index]
  }
  return {
    ja: 'うん。「' + fact + '」って話してくれたね。',
    ko: '네, “' + fact + '”라고 했던 거 기억해요.',
    en: 'I remember. You said, “' + fact + '.”',
    zh: '记得，你说过「' + fact + '」。',
  }[lang]
}
