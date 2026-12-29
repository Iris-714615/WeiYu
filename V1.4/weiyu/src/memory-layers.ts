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
  return entries.filter((entry) => !entry.muted).map(classifyMemory)
}

export function detectMemoryConflicts(entries: Entry[]): MemoryConflict[] {
  const memories = layerMemories(entries)
  const groups = new Map<string, LayeredMemory[]>()
  for (const memory of memories) {
    const words = memory.text.toLowerCase().replace(/[^\p{L}\p{N}\u4e00-\u9fff]+/gu, ' ').trim().split(/\s+/).filter(Boolean)
    const phrase = words.slice(0, 2).join(' ')
    if (phrase.length < 2) continue
    const current = groups.get(phrase) ?? []
    current.push(memory)
    groups.set(phrase, current)
  }
  return [...groups.entries()].filter(([, group]) => group.length > 1 && new Set(group.map((entry) => entry.text)).size > 1).map(([phrase, group]) => ({ phrase, entries: group.slice(0, 3) })).slice(0, 4)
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
