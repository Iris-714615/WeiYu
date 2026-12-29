import type { Line } from './words'
import { feeling } from './reactions'

type Mood = ReturnType<typeof feeling>

export type ConversationArcKind = 'steady' | 'lifting' | 'dropping' | 'mixed' | 'quiet_after_heavy' | 'quiet'

export type ConversationArc = {
  kind: ConversationArcKind
  current: Mood
  previous?: Mood
  userTurns: number
}

export function buildConversationArc(lines: Line[]): ConversationArc {
  const moods = lines
    .filter((line) => line.role === 'user' && line.content.trim())
    .slice(-6)
    .map((line) => feeling(line.content))
  const current = moods.at(-1) ?? 'listen'
  const previous = moods.at(-2)
  const heavy = new Set<Mood>(['tired', 'disappointed', 'isolated', 'unseen'])
  const positive = new Set<Mood>(['joy', 'crush'])
  let kind: ConversationArcKind = 'steady'
  if (current === 'listen') kind = previous && heavy.has(previous) ? 'quiet_after_heavy' : 'quiet'
  else if (previous && heavy.has(previous) && positive.has(current)) kind = 'lifting'
  else if (previous && positive.has(previous) && heavy.has(current)) kind = 'dropping'
  else if (moods.slice(-3).some((mood) => heavy.has(mood)) && moods.slice(-3).some((mood) => positive.has(mood))) kind = 'mixed'
  else if (previous && previous !== current) kind = 'mixed'
  return { kind, current, previous, userTurns: moods.length }
}
