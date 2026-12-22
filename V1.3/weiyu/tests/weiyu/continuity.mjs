import assert from 'node:assert/strict'
import test from 'node:test'
import { closeness, conversationFacts, meet, recall, remembered, trackingEnabled, suggestsMemory } from '../../src/bond.ts'
import { personalReaction } from '../../src/reactions.ts'
import { voiceMood, cloudVoiceText, playbackTrim } from '../../src/voice-delivery.ts'
import { auditionText, auditionMoods } from '../../src/voice-audition.ts'

const store = new Map()
globalThis.localStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
}

test('relationship progression counts distinct days and an accepted return', () => {
  const key = 'weiyu.bond.ko.nagi'
  assert.equal(trackingEnabled(key), false)
  localStorage.setItem(key + '.on', '1')
  assert.equal(trackingEnabled(key), true)
  let bond = meet(key, 'visit', 0, '2026-12-19')
  assert.equal(closeness(bond), 0)
  bond = meet(key, 'visit', 0, '2026-12-19')
  assert.equal(bond.days.length, 1)
  bond = meet(key, 'visit', 0, '2026-12-20')
  assert.equal(closeness(bond), 1)
  meet(key, 'moment', 0, '2026-12-21')
  bond = meet(key, 'return', 0, '2026-12-22')
  assert.equal(closeness(bond), 2)
  assert.equal(trackingEnabled('weiyu.bond.ko.ren'), false)
})

test('saved, updated, paused and isolated memory produce grounded recall', () => {
  const entry = { id: 'example', date: '2026-12-22', kind: 'fact', text: '제 고양이 이름은 모카예요.' }
  const query = '제 고양이 이름 기억나요?'
  assert.match(remembered('ko', query, conversationFacts([entry], [], query), 'nagi'), /모카/)
  const updated = { ...entry, text: '제 고양이 이름은 라떼예요.' }
  assert.match(remembered('ko', query, conversationFacts([updated], [], query), 'nagi'), /라떼/)
  assert.deepEqual(recall([{ ...entry, muted: true }], query), [])
  assert.equal(remembered('ko', query, [], 'ren'), '그건 잘 기억이 안 나요. 짐작으로 말하긴 싫어요.')
})

test('a positive everyday turn can produce a concrete and differentiated fallback', () => {
  for (const [lang, user, noun] of [
    ['ja', 'でも帰り道に好きなパンを買えたよ。', 'パン'],
    ['ko', '그런데 퇴근길에 좋아하는 빵을 샀어요.', '빵'],
  ]) {
    const results = ['nagi', 'ren', 'yul', 'seo'].map((id) => personalReaction(lang, id, user, noun))
    assert.equal(new Set(results).size, 4)
    for (const result of results) assert.ok(result.includes(noun), result)
    assert.equal(personalReaction(lang, 'nagi', user, 'unmentioned'), '')
  }
})
test('durable details invite explicit consent without treating questions as facts', () => {
  assert.equal(suggestsMemory('제 고양이 이름은 모카예요.'), true)
  assert.equal(suggestsMemory('猫の名前はモカです。'), true)
  assert.equal(suggestsMemory('我喜欢听爵士乐。'), true)
  assert.equal(suggestsMemory('우리 고양이 이름이 뭐였지?'), false)
  assert.equal(suggestsMemory('오늘 피곤해요.'), false)
})
import { loadConversation, saveConversation, clearConversation } from '../../src/continuation.ts'
test('conversation checkpoint is explicit, bounded, isolated and removable', () => {
  const history = Array.from({ length: 16 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `line ${i}` }))
  assert.equal(loadConversation('ja', 'ren'), null)
  assert.equal(saveConversation('ja', 'ren', history.slice(0, 5)), null)
  assert.equal(saveConversation('ja', 'ren', history).lines.length, 12)
  assert.equal(loadConversation('ja', 'ren').lines[0].content, 'line 4')
  assert.equal(loadConversation('ko', 'ren'), null)
  assert.equal(loadConversation('ja', 'nagi'), null)
  clearConversation('ja', 'ren')
  assert.equal(loadConversation('ja', 'ren'), null)
})


test('voice delivery uses private user context for the scene and prioritizes distress', () => {
  for (const [user, reply] of [
    ['今日は本当につらい。', 'うん、ここにいるよ。'],
    ['너무 속상해요!', '괜찮아요. 천천히 얘기해요.'],
    ['今天真的好难过！', '嗯，我在。'],
  ]) assert.equal(voiceMood(reply,user),'comfort')
  for (const [user, reply] of [
    ['嬉しい！', 'おめでとう！'], ['해냈어요!', '축하해요!'], ['我好开心！', '太棒了！'],
  ]) assert.equal(voiceMood(reply,user),'joy')
  for (const bedtime of ['おやすみ。','잘 자요.','晚安。']) assert.equal(voiceMood(bedtime),'night')
  assert.equal(voiceMood('今夜も、ここにいるよ。'),'everyday')
  assert.equal(voiceMood('晚安。','我好难过，想哭。'),'comfort')
})


test('all four locales have distinct auditions for each of four characters and moods', () => {
  for (const lang of ['ja','ko','zh','en']) {
    for (const mood of auditionMoods) {
      const samples = ['nagi','ren','yul','seo'].map(person => auditionText(lang,person,mood))
      assert.ok(samples.every(Boolean))
      assert.equal(new Set(samples).size,4)
    }
  }
  assert.equal(cloudVoiceText('今日も、今夜も。','ja','seo'),'きょうも、こんやも。')
  assert.equal(cloudVoiceText('今日も、今夜も。','ja','nagi'),'今日も、今夜も。')
  assert.equal(cloudVoiceText('今天也辛苦了','zh','seo'),'今天也辛苦了')
  assert.ok(playbackTrim('zh','yul','joy') < playbackTrim('zh','yul','comfort'))
  assert.equal(playbackTrim('ko','nagi','joy'),1)
})


test('English recall selects the requested memory and ignores muted details', () => {
  const cat = { id: 'cat', date: '2026-12-22', kind: 'fact', text: "My cat's name is Miso and she naps all day." }
  const dog = { ...cat, id: 'dog', text: "My dog's name is Pepper." }
  const query = 'Do you remember my cat’s name?'
  assert.equal(suggestsMemory(cat.text), true)
  assert.equal(suggestsMemory(query), false)
  assert.deepEqual(recall([dog, cat], query), [cat.text])
  assert.equal(remembered('en', query, conversationFacts([dog, cat], [], query), 'nagi'), 'Miso, right?')
  assert.deepEqual(recall([dog, { ...cat, muted: true }], query), [])
})

test('English speech selects comfort and celebration from the current message', () => {
  assert.equal(voiceMood('Take your time.', 'I’m really overwhelmed.'), 'comfort')
  assert.equal(voiceMood('That’s brilliant!', 'I passed my exam!'), 'joy')
  assert.equal(voiceMood('Sleep well.'), 'night')
})
