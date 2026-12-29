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

import { createSyncSnapshot, validateSyncSnapshot, restoreSyncSnapshot } from '../../src/sync.ts'
import { canTryVoice, fetchVoiceWithRetry, recordVoiceFailure } from '../../src/voice-resilience.ts'
import { migrateVoiceLetters, letterLanguage } from '../../src/voice-letters.ts'
import { createVoiceDeliveryPlan } from '../../src/voice-delivery-plan.ts'
import { memoryKey } from '../../src/bond.ts'

test('backup round trip preserves raw strings and excludes local identity, billing and prior exports', async () => {
  data.clear()
  data.set('weiyu.person', 'ren')
  data.set('weiyu.language', 'ko')
  data.set('weiyu.device.v1', 'device-only')
  data.set('weiyu.membership.v1', 'local-only')
  data.set('weiyu.sync.v1', 'old-export')
  const snapshot = await createSyncSnapshot()
  assert.deepEqual(Object.keys(snapshot.data), ['weiyu.person','weiyu.language'])
  assert.equal((await createSyncSnapshot()).checksum, snapshot.checksum)
  data.set('weiyu.person', 'seo')
  assert.equal(await restoreSyncSnapshot(snapshot), true)
  assert.equal(data.get('weiyu.person'), 'ren')
  assert.equal(data.get('weiyu.language'), 'ko')
  snapshot.data['weiyu.person'] = 'yul'
  assert.equal(await validateSyncSnapshot(snapshot), null)
})
test('restore rolls back a partial write on storage failure', async () => {
  const snapshot = await createSyncSnapshot()
  data.set('weiyu.person', 'nagi')
  const write = storage.setItem
  storage.setItem = (key, value) => {
    if (key === 'weiyu.language') throw Error('quota')
    write(key, value)
  }
  try { assert.equal(await restoreSyncSnapshot(snapshot), false) } finally { storage.setItem = write }
  assert.equal(data.get('weiyu.person'), 'nagi')
})
test('prior voice letters migrate language without restoring deleted content', () => {
  const letter = { ...note('おやすみ', 'kept'), kind: 'letter' }
  data.set(memoryKey('seo'), JSON.stringify([letter]))
  const saved = { ...letter, lang: 'ja', person: 'seo' }
  data.set('weiyu.voice-letters.v1', JSON.stringify([saved,{ ...saved, id:'deleted' }]))
  migrateVoiceLetters()
  assert.deepEqual(JSON.parse(data.get(memoryKey('seo'))), [{ ...letter, lang: 'ja' }])
  assert.equal(data.has('weiyu.voice-letters.v1'), false)
  assert.equal(letterLanguage(letter, 'en'), 'ja')
})
test('voice cooldown is scoped, bounded and not prolonged by a blocked request', () => {
  for (let i = 0; i < 3; i++) recordVoiceFailure('ko-seo', 100)
  assert.equal(canTryVoice('ko-seo', 200), false)
  assert.equal(canTryVoice('ko-ren', 200), true)
  recordVoiceFailure('ko-seo', 300)
  assert.equal(canTryVoice('ko-seo', 60100), true)
})
test('voice requests skip retry for permanent errors and stop on cancellation', async t => {
  const controller = new AbortController()
  const mock = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 400 }))
  assert.equal((await fetchVoiceWithRetry('/voice', {})).status, 400)
  assert.equal(mock.mock.callCount(), 1)
  mock.mock.mockImplementation(async () => new Response(null, {status: 503}))
  const pending = fetchVoiceWithRetry('/voice', {signal: controller.signal})
  setTimeout(() => controller.abort(), 10)
  await assert.rejects(pending, {name:'AbortError'})
  assert.equal(mock.mock.callCount(), 2)
})
test('all 16 voice profiles distinguish scenes and slower bedtime speech', () => {
  for (const lang of ['ja','ko','en','zh']) for (const id of ['nagi','ren','yul','seo']) {
    const speed = mood => createVoiceDeliveryPlan(lang,id,mood).speed
    assert.ok(speed('night') < speed('everyday') && speed('comfort') < speed('joy'))
  }
})
