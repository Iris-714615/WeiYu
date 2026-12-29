import assert from 'node:assert/strict'
import test from 'node:test'
import { cleanMemoryText, closeness, conversationFacts, meet, recall, remembered, trackingEnabled, suggestsMemory } from '../../src/bond.ts'
import { fallback, feeling, finishedWork, personalReaction } from '../../src/reactions.ts'
import { voiceMood, cloudVoiceText, playbackTrim } from '../../src/voice-delivery.ts'
import { voiceProfile } from '../../src/voice-profiles.ts'
import { auditionText, auditionMoods } from '../../src/voice-audition.ts'
import { buildConversationArc } from '../../src/conversation-arc.ts'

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
  const japaneseQuery = '昨日話したミルクのこと、覚えてる？'
  const koreanFact = { id: 'cross-language', date: '2026-12-22', kind: 'fact', text: '내 고양이 이름은 밀크예요.' }
  assert.match(remembered('ja', japaneseQuery, conversationFacts([koreanFact], [], japaneseQuery), 'nagi'), /ミルク/)
})

test('natural good-news phrases route to joy in every target language', () => {
  assert.equal(feeling('오늘 좋은 일이 있었어'), 'joy')
  assert.equal(feeling('うれしいことがあったよ'), 'joy')
  assert.equal(feeling('今天有件好事'), 'joy')
  assert.equal(feeling('Something good happened today'), 'joy')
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
  assert.equal(voiceMood('괜찮아질 거예요.', '나만 뒤처진 것 같았어.'), 'comfort')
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
  assert.equal(voiceMood('You make me nervous in a good way.', 'I think I have a crush.'), 'spark')
  assert.equal(voiceProfile('seo', 'ja', 'spark').pauseMs < voiceProfile('seo', 'ja', 'everyday').pauseMs, true)
  assert.equal(voiceProfile('nagi', 'ja', 'spark').speed > voiceProfile('nagi', 'ja', 'comfort').speed, true)
})

import { checkInReply, clearCheckIn, makeCheckIn, promiseKey, readCheckIn } from '../../src/check-in.ts'
import { guidance, listeningRequest } from '../../src/dialogue.ts'
import { subtext } from '../../src/subtext.ts'

test('check-ins migrate old keys, follow one companion across languages and resolve once at local midnight', () => {
  globalThis.window = { localStorage }
  const legacyKey = 'weiyu.promise.ja'
  const now = new Date(2026, 11, 31, 23, 45)
  const note = makeCheckIn(' 青い器 ', now)
  assert.deepEqual(note, { text: '青い器', due: new Date(2027, 0, 1).getTime() })
  localStorage.setItem(legacyKey, JSON.stringify(note))
  const key = promiseKey('ja', 'nagi')
  assert.equal(key, 'weiyu.promise.nagi')
  assert.equal(localStorage.getItem(legacyKey), null)
  assert.deepEqual(readCheckIn(key), note)
  assert.deepEqual(readCheckIn(promiseKey('ko', 'nagi')), note)
  assert.equal(readCheckIn(promiseKey('ja', 'ren')), null)
  assert.equal(clearCheckIn(key, note, true, note.due - 1), false)
  const revised = { ...note, text: '赤い器' }
  localStorage.setItem(key, JSON.stringify(revised))
  assert.equal(clearCheckIn(key, note, true, note.due), false)
  assert.equal(clearCheckIn(key, revised, true, note.due), true)
  assert.equal(clearCheckIn(key, revised, true, note.due), false)
  localStorage.setItem(key, '{')
  assert.equal(readCheckIn(key), null)
  localStorage.removeItem(key)
  delete globalThis.window
})

test('check-in wording differs for all companions in every language and keeps the chosen topic', () => {
  for (const lang of ['ja', 'ko', 'zh', 'en']) {
    const replies = ['nagi', 'ren', 'yul', 'seo'].map((id) => checkInReply(lang, id, '$& QA topic'))
    assert.equal(new Set(replies).size, 4)
    assert.ok(replies.every((value) => value.includes('$& QA topic')))
  }
})

test('quiet phrasing is treated as a low-pressure listening request', () => {
  for (const [lang, text] of [
    ['ja', '明日の面接が不安。今は静かにいたい。'],
    ['ko', '내일 면접이 걱정돼요. 지금은 조용히 있고 싶어요.'],
    ['zh', '明天面试让我焦虑，我现在只想安静一会儿。'],
    ['en', 'I am nervous about tomorrow’s interview. I just want some quiet.'],
  ]) {
    assert.equal(listeningRequest(text).requested, true, lang)
    assert.equal(guidance(lang, 'seo', 1, [{ role: 'user', content: text }], 0).effective, 0, lang)
  }
})

test('a request to listen after sharing a detail uses contextual chat instead of a fixed acknowledgement', () => {
  for (const [lang, brief, context] of [
    ['ja', '今は聞いてるだけでいい。', '青い器にひびが入ってた。今は聞いてるだけでいい。'],
    ['ko', '그냥 들어줘요.', '파란 그릇에 금이 갔어. 지금은 그냥 들어주면 돼.'],
    ['zh', '听我说就好。', '我准备送人的花蔫了。听我说就好。'],
    ['en', 'Just listen.', 'The bowl I made has a crack. Just listen.'],
  ]) {
    assert.deepEqual(listeningRequest(brief), { requested: true, standalone: true })
    assert.deepEqual(listeningRequest(context), { requested: true, standalone: false })
    const lines = [{ role: 'user', content: context }]
    assert.equal(guidance(lang, 'ren', 2, lines, 0).effective, 0)
    assert.equal(subtext(lang, 'ren', lines, 0, false), '')
    assert.equal(new Set(['nagi', 'ren', 'yul', 'seo'].map((id) => subtext(lang, id, [{role:'user',content:brief}], 0, false))).size, 4)
  }
})


test('affirmative completed work has a distinct grounded fallback without guessing the result', () => {
  for (const [lang, text, object] of [
    ['ja', '来週の陶芸展に出す青い器が焼き上がった。', '青い器'],
    ['ko', '다음 주 도예 전시회에 낼 파란 그릇이 다 구워졌어.', '파란 그릇'],
  ]) {
    const results = ['nagi', 'ren', 'yul', 'seo'].map((id) => finishedWork(lang, id, text))
    assert.ok(results.every((result) => result?.object === object && result.line.includes(object)))
    assert.equal(new Set(results.map((result) => result.line)).size, 4)
  }
  assert.equal(finishedWork('ja', 'nagi', 'この皿が完成したい'), null)
  assert.equal(finishedWork('ko', 'nagi', '접시가 다 구워졌어요?'), null)
})


test('memory saving strips action requests but keeps the user fact', () => {
  assert.equal(cleanMemoryText('내 고양이 이름은 밀크예요. 다음에 기억해 줘요.'), '내 고양이 이름은 밀크예요.')
  assert.equal(cleanMemoryText('猫の名前はミルクです。覚えておいてね'), '猫の名前はミルクです。')
  assert.equal(cleanMemoryText('我喜欢爵士乐，请记住哦。'), '我喜欢爵士乐。')
  assert.equal(cleanMemoryText('My cat is Miso, please remember this.'), 'My cat is Miso.')
})


test('unseen feeling detection catches natural Korean, Japanese, Chinese and English phrasing', () => {
  for (const [lang, text] of [
    ['ko', '오늘 하루 종일 아무도 내 마음을 알아주지 않는 것 같았어.'],
    ['ja', '今日は誰も私のことに気づいてくれない気がした。'],
    ['zh', '今天好像没有人真正懂我的心情。'],
    ['en', 'All day it felt like nobody really saw me.'],
  ]) {
    assert.equal(feeling(text), 'unseen', lang)
  }
})

test('unseen feelings receive a direct and differentiated response', () => {
  const cases = [
    ['ja', '今日は静かにしていたけど、本当は誰かに気づいてほしかった。'],
    ['ko', '그냥 조용히 있고 싶었는데 그래도 누군가 알아줬으면 했어요.'],
    ['zh', '我只是安静待着，其实希望有人注意到我。'],
    ['en', 'I wanted to stay quiet, but I also wanted someone to notice me.'],
  ]
  for (const [lang, text] of cases) {
    const replies = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback(lang, id, [{ role: 'user', content: text }], ''))
    assert.equal(new Set(replies).size, 4, lang)
    assert.ok(replies.every((reply) => reply && reply.length > 20), lang)
  }
})


test('conversation arc tracks emotional turns without inventing a new mood', () => {
  assert.equal(buildConversationArc([
    { role: 'user', content: '오늘 좋은 일이 있었어요.' },
    { role: 'assistant', content: '좋은 소식이네요.' },
    { role: 'user', content: '그런데 지금은 좀 허전해요.' },
  ]).kind, 'dropping')
  assert.equal(buildConversationArc([
    { role: 'user', content: '오늘은 너무 지쳤어요.' },
    { role: 'assistant', content: '많이 지쳤겠어요.' },
    { role: 'user', content: '오늘은 농담 말고 그냥 같이 있어 줘요.' },
  ]).kind, 'quiet_after_heavy')
  assert.equal(buildConversationArc([{ role: 'user', content: '그냥 같이 있어 줘요.' }]).kind, 'quiet')
})
