import type { Person } from './cast'
import type { Entry } from './album'
import type { Bond, Milestone } from './bond'

export type RelationshipEvent = {
  id: string
  person: Person
  kind: 'milestone' | 'memory' | 'return' | 'ritual'
  at: string
  title: string
  detail: string
}

export function buildRelationshipTimeline(person: Person, bond: Bond, entries: Entry[], labels: Record<RelationshipEvent['kind'], string>) {
  const events: RelationshipEvent[] = []
  bond.days.forEach((date, index) => events.push({ id: `${person}-return-${date}`, person, kind: index === 0 ? 'return' : 'return', at: date, title: labels.return, detail: `${index + 1}` }))
  bond.milestones.forEach((milestone: Milestone, index) => events.push({ id: `${person}-milestone-${milestone}`, person, kind: milestone === 'shared_ritual' ? 'ritual' : 'milestone', at: bond.days[index] ?? bond.days.at(-1) ?? new Date().toLocaleDateString('sv-SE'), title: labels[milestone as RelationshipEvent['kind']] ?? labels.milestone, detail: milestone }))
  entries.filter((entry) => !entry.muted).slice(0, 6).forEach((entry) => events.push({ id: `${person}-${entry.id}`, person, kind: entry.kind === 'letter' ? 'ritual' : 'memory', at: entry.date, title: entry.kind === 'letter' ? labels.ritual : labels.memory, detail: entry.text }))
  return events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12)
}

