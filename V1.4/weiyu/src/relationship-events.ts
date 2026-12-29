import type { Person } from './cast'
import type { Entry } from './album'
import type { Lang } from './words'
import { dailyMoodLabel, normalizedDailyMood, type DailyCheckin } from './product-data'
import { milestoneLabel, type Bond } from './bond'

export type RelationshipEvent = {
  id: string
  person: Person
  kind: 'milestone' | 'memory' | 'return' | 'ritual'
  at: string
  title: string
  detail: string
}

export function buildRelationshipTimeline(lang: Lang, person: Person, bond: Bond, entries: Entry[], labels: Record<RelationshipEvent['kind'], string>, dailyCheckins: DailyCheckin[] = []) {
  const events: RelationshipEvent[] = []
  for (const milestone of bond.milestones) {
    const at = bond.dates?.[milestone]
    if (at) events.push({ id: `${person}-milestone-${milestone}`, person, kind: 'milestone', at, title: milestoneLabel(lang, milestone), detail: '' })
  }
  for (const at of bond.days.slice(1)) {
    if (!events.some(event => event.at === at)) events.push({ id: `${person}-return-${at}`, person, kind: 'return', at, title: labels.return, detail: '' })
  }
  dailyCheckins.filter((entry) => entry.person === person).forEach((entry) => {
    const moodId = normalizedDailyMood(entry)
    if (moodId) events.push({ id: `${person}-daily-${entry.date}`, person, kind: 'ritual', at: entry.date, title: labels.ritual, detail: dailyMoodLabel(lang, moodId) })
  })
  entries.filter((entry) => !entry.muted).slice(0, 6).forEach((entry) => {
    events.push({ id: `${person}-${entry.id}`, person, kind: entry.kind === 'letter' ? 'ritual' : 'memory', at: entry.date, title: entry.kind === 'letter' ? labels.ritual : labels.memory, detail: entry.text })
  })
  return events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12)
}

