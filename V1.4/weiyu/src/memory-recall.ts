import type { Entry } from './album'
import type { Line, Lang } from './words'
import type { Person } from './cast'
import { layerMemories } from './memory-layers'

export type RecallBundle = { facts: string[]; preferences: string[]; feelings: string[]; rituals: string[] }

export function buildRecallBundle(entries: Entry[], lines: Line[], query: string, lang: Lang, person: Person): RecallBundle {
  const normalized = query.toLowerCase()
  const memories = layerMemories(entries).filter((entry) => !entry.muted)
  const relevant = memories.filter((entry) => normalized.length < 2 || entry.text.toLowerCase().split(/\s+/).some((word) => normalized.includes(word)) || normalized.includes(entry.text.slice(0, 2).toLowerCase()))
  const spoken = lines.filter((line) => line.role === 'user').slice(-6).map((line) => ({ id: `spoken-${line.content.slice(0, 8)}`, date: new Date().toLocaleDateString('sv-SE'), kind: 'fact' as const, text: line.content }))
  const pool = [...relevant, ...spoken]
  return {
    facts: pool.filter((entry) => entry.kind === 'fact').slice(0, 3).map((entry) => entry.text),
    preferences: memories.filter((entry) => entry.layer === 'preference').slice(0, 2).map((entry) => entry.text),
    feelings: memories.filter((entry) => entry.layer === 'emotion').slice(0, 2).map((entry) => entry.text),
    rituals: memories.filter((entry) => entry.layer === 'ritual').slice(0, 2).map((entry) => entry.text),
  }
}

export function recallPrompt(bundle: RecallBundle, lang: Lang, person: Person) {
  const values = [...bundle.facts, ...bundle.preferences, ...bundle.feelings, ...bundle.rituals].filter(Boolean).slice(0, 5)
  if (!values.length) return ''
  return { en: `Use only these memories for ${person}: ${values.join(' | ')}`, ja: `${person}の記憶として使ってよいのはこれだけ：${values.join('｜')}`, ko: `${person}이 사용할 수 있는 기억은 이것뿐이에요: ${values.join(' | ')}`, zh: `${person}只能使用这些已保存的记忆：${values.join('｜')}` }[lang]
}
