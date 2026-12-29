import type { Entry } from './album'

export type MemoryLayer = 'fact' | 'preference' | 'emotion' | 'ritual'
export type LayeredMemory = Entry & { layer: MemoryLayer; confidence: 'high' | 'medium' }
export type MemoryConflict = { phrase: string; entries: LayeredMemory[] }

const preferenceHints = /喜欢|不喜欢|偏好|最爱|讨厌|prefer|like|love|hate|좋아|싫어|好き|嫌い/i
const emotionHints = /今天|现在|最近|感觉|心情|累|开心|难过|today|feel|mood|tired|happy|sad|오늘|기분|疲れ|気分/i
const ritualHints = /约定|每天|明天|下次|一起|promise|tomorrow|every day|next time|약속|내일|毎日|次/i

export function classifyMemory(entry: Entry): LayeredMemory {
  const layer: MemoryLayer = entry.kind === 'letter' ? 'emotion' : ritualHints.test(entry.text) ? 'ritual' : preferenceHints.test(entry.text) ? 'preference' : emotionHints.test(entry.text) ? 'emotion' : 'fact'
  return { ...entry, layer, confidence: entry.text.length > 8 ? 'high' : 'medium' }
}

export function layerMemories(entries: Entry[]) {
  return entries.filter((entry) => !entry.muted && entry.kind === 'fact').map(classifyMemory)
}

// Only compare explicit single-valued facts or opposite preferences about the same thing.
function subject(raw: string) {
  const text = raw.normalize('NFKC').toLowerCase().replace(/[。.!！]+$/, '').trim()
  const fields = [
    ['cat', /^(?:うちの|私の|我家|我的|우리 |내 |my )?(?:猫の名前は|猫叫|猫的名字是|고양이 이름은\s*|cat(?:'s name is| is called)\s+)(.+)$/],
    ['dog', /^(?:うちの|私の|我家|我的|우리 |내 |my )?(?:犬の名前は|狗叫|狗的名字是|강아지 이름은\s*|dog(?:'s name is| is called)\s+)(.+)$/],
    ['name', /^(?:私の名前は|我的名字是|我叫|제 이름은\s*|내 이름은\s*|my name is\s+)(.+)$/],
    ['city', /^(?:我住在|i live in\s+|(?:私は)?)([^、,。]{1,24})(?:に住んでいます|に住んでる|에 살아요)$/],
    ['city', /^(?:我住在|i live in\s+)([^、,。]{1,24})$/],
  ] as const
  for (const [key, pattern] of fields) {
    const value = pattern.exec(text)?.[1]?.replace(/(?:です|이에요|예요)$/, '').trim()
    if (value) return { key, value }
  }
  const prefix = /^(?:我)?(不喜欢|喜欢|讨厌|i like |i love |i hate |i don['’]t like )(.+)$/.exec(text)
  const suffix = /^(?:私は|저는 |나는 )?(.+?)(?:が|は|을\s*|를\s*|이\s*|가\s*)(好きじゃない|好き|嫌い|좋아해요|싫어해요|싫어요|좋아요)(?:です)?$/.exec(text)
  const topic = (prefix?.[2] ?? suffix?.[1])?.trim()
  if (!topic) return null
  return { key: `taste-${topic}`, value: /不喜欢|讨厌|hate|don['’]t|じゃない|嫌い|싫/.test(prefix?.[1] ?? suffix?.[2] ?? '') ? 'no' : 'yes' }
}

// Call with exactly one companion's album.
export function detectMemoryConflicts(entries: Entry[]): MemoryConflict[] {
  const groups = new Map<string, { values: Set<string>; entries: LayeredMemory[] }>()
  for (const entry of layerMemories(entries)) {
    const field = subject(entry.text)
    if (!field) continue
    const group = groups.get(field.key) ?? { values: new Set<string>(), entries: [] as LayeredMemory[] }
    group.values.add(field.value)
    group.entries.push(entry)
    groups.set(field.key, group)
  }
  return [...groups].filter(([, group]) => group.values.size > 1).map(([phrase, group]) => ({ phrase, entries: group.entries }))
}

export function layerLabel(layer: MemoryLayer, lang: 'ja' | 'ko' | 'zh' | 'en') {
  const labels = {
    fact: { ja: '事実', ko: '사실', zh: '事实', en: 'Fact' },
    preference: { ja: '好み', ko: '취향', zh: '偏好', en: 'Preference' },
    emotion: { ja: '気持ち', ko: '감정', zh: '情绪', en: 'Feeling' },
    ritual: { ja: '約束', ko: '약속', zh: '约定', en: 'Ritual' },
  }
  return labels[layer][lang]
}
