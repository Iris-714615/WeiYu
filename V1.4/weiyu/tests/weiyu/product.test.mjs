import { test } from 'node:test'
import assert from 'node:assert/strict'
import { availableMemories, buildRecallBundle } from '../../src/memory-recall.ts'
import { meet, normalizeBond, markMilestone } from '../../src/bond.ts'
import { buildRelationshipTimeline } from '../../src/relationship-events.ts'
import { saveConversationPreferences, readConversationPreferences } from '../../src/conversation-preferences.ts'
import { evaluateLanguage } from '../../src/language-quality.ts'
import { isRepetitive } from '../../src/reply-quality.ts'

const data = new Map()
const storage = {
  get length() { return data.size },
  key: index => [...data.keys()][index],
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, String(value)),
  removeItem: key => data.delete(key),
}
globalThis.window = { localStorage: storage }
Object.defineProperty(globalThis, 'localStorage', { value: storage })
const note = (text, id = text) => ({ text, id, date: '2025-04-01', kind: 'fact' })
for (const [first, second] of [['猫の名前はミル', '猫の名前はソラ'], ['커피를 좋아해요', '커피를 싫어해요'], ['我住在南京', '我住在上海'], ['I love coffee', 'I hate coffee']]) {
  test(`conflicting notes stay private until resolved · ${first}`, () => {
    const pair = [note(first), note(second)]
    assert.deepEqual(availableMemories(pair), [])
    pair[0].muted = true
    assert.deepEqual(availableMemories(pair).map(entry => entry.text), [second])
  })
}
test('letters, old feelings and hidden notes stay out of recall', () => {
  const entries = [note('今日は疲れた'), { ...note('my cat is called Tilly'), muted: true }, { ...note('my cat is called Lily'), kind: 'letter' }]
  assert.deepEqual(buildRecallBundle(entries, [], 'Do you remember my cat’s name?'), [])
  assert.equal(availableMemories(entries, '2025-04-01').length, 1)
})
test('preferences have independent owners', () => {
  saveConversationPreferences('seo', { pace: 'quiet', initiative: 'listen', allowCheckins: true })
  assert.equal(readConversationPreferences('seo').initiative, 'listen')
  assert.equal(readConversationPreferences('ren').initiative, 'balanced')
})
test('milestones survive reload and do not acquire fictitious dates', () => {
  meet('test', 'visit', 0, '2026-01-02')
  meet('test', 'return', 0, '2026-01-07')
  const bond = markMilestone('test', 'shared_ritual')
  assert.equal(bond.dates.first_return, '2026-01-07')
  const legacy = normalizeBond({ days: ['2025-04-01'], milestones: ['remembered_detail'] })
  const timeline = buildRelationshipTimeline('ko', 'ren', legacy, [], {})
  assert.equal(timeline.length, 1)
  assert.match(timeline[0].title, /[가-힣]/)
})
test('localized conversation checks preserve natural words and catch repetitions', () => {
  assert.deepEqual(evaluateLanguage('ja', 'それ、心配だったね。').flags, [])
  assert.ok(evaluateLanguage('ko', '공감합니다.').flags.includes('translationese'))
  assert.ok(isRepetitive([{role: 'assistant',content: '少し休もう。'}], '少し休もう！'))
})
