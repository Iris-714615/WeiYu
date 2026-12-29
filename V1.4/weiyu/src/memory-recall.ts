import { today, type Entry } from './album'
import { conversationFacts, memoryQuestion } from './bond'
import { layerMemories, detectMemoryConflicts } from './memory-layers'
import type { Lang, Line } from './words'

export function inferMemoryLanguage(text: string): Lang | undefined {
  if (/[가-힣]/.test(text)) return 'ko'
  if (/[ぁ-んァ-ヶ]/.test(text)) return 'ja'
  if (/[a-z]/i.test(text) && !/[一-鿿]/.test(text)) return 'en'
  if (/[一-鿿]/.test(text)) return 'zh'
  return undefined
}

export function availableMemories(entries: Entry[], date = today()) {
  const blocked = new Set(detectMemoryConflicts(entries).flatMap(group => group.entries.map(entry => entry.id)))
  return layerMemories(entries).filter(entry => !blocked.has(entry.id) && (entry.layer !== 'emotion' || entry.date === date))
}

export function buildRecallBundle(entries: Entry[], lines: Line[], query: string) {
  const available = availableMemories(entries)
  const excluded = new Set(entries.filter(entry => !available.some(item => item.id === entry.id)).map(entry => entry.text))
  const facts = conversationFacts(available, lines.filter(line => !excluded.has(line.content)), query)
  if (memoryQuestion(query)) return facts
  // Supply a single relevant preference or ritual, never the whole album.
  const context = available.find(entry => entry.layer === 'preference' && /好き|好み|좋아|취향|喜欢|偏好|prefer|like/i.test(query)
    || entry.layer === 'ritual' && /約束|약속|约定|promise/i.test(query))
  return [...new Set(context ? [...facts, context.text] : facts)].slice(0, 3)
}
