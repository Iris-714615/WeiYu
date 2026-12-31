import { test } from 'node:test'
import assert from 'node:assert/strict'
import { availableMemories, buildRecallBundle, inferMemoryLanguage } from '../../src/memory-recall.ts'
import { meet, normalizeBond, markMilestone, relationshipPromptKey, relationshipPromptDismissed, clearRelationshipPrompt } from '../../src/bond.ts'
import { buildRelationshipTimeline } from '../../src/relationship-events.ts'
import { saveConversationPreferences, readConversationPreferences } from '../../src/conversation-preferences.ts'
import { evaluateLanguage } from '../../src/language-quality.ts'
import { isRepetitive } from '../../src/reply-quality.ts'
import { personalReaction, feeling, fallback, finishedWork, mixedFinishedWork, smallCareReaction } from '../../src/reactions.ts'
import { readMembership, refreshMembershipFromCommerce } from '../../src/membership.ts'
import { accountSyncEnabled, deleteAccountSync, setAccountSyncEnabled, syncAccountSnapshot } from '../../src/account-sync.ts'
import { clearProductData, dailyMoodLabel, dailyMoodId, dailyStreak, normalizedDailyMood, readDailyCheckins, saveDailyCheckin } from '../../src/product-data.ts'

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
test('legacy memory language is inferred before cross-language display', () => {
  assert.equal(inferMemoryLanguage('내 고양이 이름은 밀크예요.'), 'ko')
  assert.equal(inferMemoryLanguage('会議で何も言えなかった。'), 'ja')
  assert.equal(inferMemoryLanguage('I love coffee'), 'en')
  assert.equal(inferMemoryLanguage('我住在南京'), 'zh')
})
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
  const withDaily = buildRelationshipTimeline('ko', 'ren', legacy, [], { ritual: '우리의 루틴' }, [{ date: '2026-12-30', lang: 'ja', person: 'ren', mood: '少し疲れた', moodId: 'tired' }])
  assert.equal(withDaily[0].detail, '조금 지쳤어요')
})
test('emotion detection keeps celebration-without-recognition in unseen', () => {
  assert.equal(feeling('新しい仕事が決まった。でも、誰にも喜んでもらえなかった。'), 'unseen')
  assert.equal(feeling('새 일을 해냈는데 아무도 기뻐해 주지 않았어요.'), 'unseen')
  assert.equal(feeling('I got the job, but nobody was happy for me.'), 'unseen')
  assert.equal(feeling('今日は小さな鉢を作った。うれしいけど、誰にも見せられなかった。'), 'unseen')
  assert.equal(feeling('오늘 작은 화분을 만들었는데 아무에게도 보여주지 못했어요.'), 'unseen')
  assert.equal(feeling('I made a small planter, but I couldn’t show anyone.'), 'unseen')
  assert.equal(feeling('我做了一个小花盆，却没能给任何人看。'), 'unseen')
})
test('Korean quality rejects awkward machine-like connective phrases', () => {
  assert.ok(evaluateLanguage('ko', '오, 뭔가 기대됐나 봐요. 들으면 듣고 싶어요.').flags.includes('awkward-korean'))
  assert.ok(evaluateLanguage('ko', '어떤 좋은 일인데, 들어보고 싶어요 해요.').flags.includes('awkward-korean'))
  assert.ok(evaluateLanguage('ko', '여기 있으면 편하게 말해 해요.').flags.includes('awkward-korean'))
  assert.ok(evaluateLanguage('ko', '그 마음 잘 이해가 돼요. 오늘은 조용히 쉬어요.').flags.includes('awkward-korean'))
  assert.ok(evaluateLanguage('ko', '길에서 고양이를 만나다니, 산책이 한 번 더 가치해진 하루였겠어요.').flags.includes('awkward-korean'))
  assert.ok(evaluateLanguage('ko', '딸기잼 쿠키를 고른 순간이 오늘 제일 편한 고리였을 것 같아요.').flags.includes('awkward-korean'))
  assert.deepEqual(evaluateLanguage('ko', '좋네요. 저도 그런 순간이 좋아요.').flags, [])
})
test('Japanese quality rejects common Chinese leakage while keeping ordinary kanji', () => {
  assert.ok(evaluateLanguage('ja', '静かな店里で、少し休もう。').flags.includes('non-japanese'))
  assert.ok(evaluateLanguage('ja', '容子よく見えないけど、聞かせてよ。').flags.includes('awkward-japanese'))
  assert.ok(evaluateLanguage('ja', '結果だけ切り取られるの見え方、理不尽だ。').flags.includes('awkward-japanese'))
  assert.ok(evaluateLanguage('ja', '何から話したいか、投げてくれたら跟着する。').flags.includes('non-japanese'))
  assert.ok(evaluateLanguage('ja', 'ちなんだり、遠回しな言い方だったり。うん、いいよ。').flags.includes('awkward-japanese'))
  assert.deepEqual(evaluateLanguage('ja', '静かな店で、少し休もう。').flags, [])
})
test('localized conversation checks preserve natural words and catch repetitions', () => {
  assert.deepEqual(evaluateLanguage('ja', 'それ、心配だったね。').flags, [])
  assert.ok(evaluateLanguage('ko', '공감합니다.').flags.includes('translationese'))
  assert.ok(isRepetitive([{role: 'assistant',content: '少し休もう。'}], '少し休もう！'))
})

import { createSyncSnapshot, validateSyncSnapshot, restoreSyncSnapshot } from '../../src/sync.ts'
import { canTryVoice, fetchVoiceWithRetry, recordVoiceFailure, voiceFailureMessage } from '../../src/voice-resilience.ts'
import { migrateVoiceLetters, letterLanguage } from '../../src/voice-letters.ts'
import { createVoiceDeliveryPlan } from '../../src/voice-delivery-plan.ts'
import { memoryKey } from '../../src/bond.ts'
import { readConversationAutoSave, setConversationAutoSave } from '../../src/continuation.ts'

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
test('commerce membership refresh unlocks paid limits without trusting local preview fields', async () => {
  data.clear()
  const previousFetch = globalThis.fetch
  globalThis.fetch = async () => Response.json({ signedIn: true, planTier: 'weiyu.between-us.monthly' })
  try {
    const membership = await refreshMembershipFromCommerce()
    assert.equal(membership.status, 'active')
    assert.equal(membership.plan, 'premium')
    assert.deepEqual(readMembership(), membership)
  } finally {
    globalThis.fetch = async () => Response.json({ signedIn: false })
    await refreshMembershipFromCommerce()
    globalThis.fetch = previousFetch
  }
})
test('commerce membership cache is isolated when the active account changes', async () => {
  data.clear()
  const previousFetch = globalThis.fetch
  let account = 'account-a'
  globalThis.fetch = async () => Response.json({ signedIn: true, accountId: account, planTier: account === 'account-a' ? 'weiyu.between-us.monthly' : 'free' })
  try {
    assert.equal((await refreshMembershipFromCommerce()).plan, 'premium')
    account = 'account-b'
    assert.equal((await refreshMembershipFromCommerce()).status, 'free')
    assert.equal(readMembership().status, 'free')
  } finally {
    globalThis.fetch = previousFetch
  }
})

test('sync summary counts records without exposing message content', async () => {
  const { summarizeSyncSnapshot } = await import('../../src/sync.ts')
  const summary = summarizeSyncSnapshot({ schema: 2, exportedAt: '2026-12-29T00:00:00.000Z', checksum: 'x', data: {
    'weiyu.person': 'nagi',
    'weiyu.conversation.ja.nagi': JSON.stringify({ savedAt: 1, lines: [] }),
    'weiyu.conversation.ko.ren': JSON.stringify({ savedAt: 2, lines: [] }),
    'weiyu.relationship.nagi.memories': JSON.stringify([{ id: 'm', text: 'private', date: '2026-12-29', kind: 'fact' }]),
  } })
  assert.deepEqual(summary, { exportedAt: '2026-12-29T00:00:00.000Z', records: 4, conversations: 2, memories: 1, relationships: 1, languages: ['ja', 'ko'], people: ['nagi'] })
})

test('account sync deletion calls the account-scoped delete endpoint', async () => {
  const previousFetch = globalThis.fetch
  let method = ''
  globalThis.fetch = async (_input, init) => {
    method = init?.method ?? 'GET'
    return Response.json({ deleted: true })
  }
  try {
    await deleteAccountSync()
    assert.equal(method, 'DELETE')
  } finally {
    globalThis.fetch = previousFetch
  }
})
test('account sync is opt-in, uploads once, and blocks stale overwrite', async () => {
  data.clear()
  data.set('weiyu.person', 'ren')
  data.set('weiyu.language', 'ja')
  setAccountSyncEnabled(false)
  assert.equal(accountSyncEnabled(), false)
  assert.equal(await syncAccountSnapshot(), 'disabled')

  let remote = { snapshot: null, revision: 0, updated: null }
  const previousFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    if (url.endsWith('/api/commerce/session')) return Response.json({ signedIn: true })
    if (init?.method === 'POST') {
      const body = JSON.parse(init.body)
      remote = { snapshot: body.snapshot, revision: remote.revision + 1, updated: Date.now() }
      return Response.json(remote)
    }
    return Response.json(remote)
  }
  try {
    setAccountSyncEnabled(true)
    assert.equal(await syncAccountSnapshot(), 'uploaded')
    assert.equal(await syncAccountSnapshot(), 'unchanged')
    localStorage.removeItem('weiyu.account-sync.baseline.v1')
    assert.equal(await syncAccountSnapshot(), 'conflict')
    remote = { ...remote, revision: remote.revision + 1, snapshot: { ...remote.snapshot, checksum: 'f'.repeat(64) } }
    data.set('weiyu.person', 'seo')
    assert.equal(await syncAccountSnapshot(), 'conflict')
  } finally {
    setAccountSyncEnabled(false)
    globalThis.fetch = previousFetch
  }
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
test('voice failure messages explain retryable causes in every locale', () => {
  assert.match(voiceFailureMessage('ko', 'timeout'), /응답이 늦어지고/)
  assert.match(voiceFailureMessage('ja', 'invalid_audio'), /音声データ/)
  assert.match(voiceFailureMessage('zh', 'server'), /暂时繁忙/)
  assert.match(voiceFailureMessage('en', 'cooldown'), /several voice retries/)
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

import { canUseVoiceLetter, canSaveDeepMemory } from '../../src/membership.ts'
import { capacity, resolveEntitlements } from '../../src/entitlements.ts'
import { changePreview } from '../../src/subscription-lifecycle.ts'
import { createCheckoutIntent } from '../../src/billing.ts'
import { reply } from '../../src/words.ts'


test('conversation auto-save preference is explicit and isolated per language and companion', () => {
  setConversationAutoSave('zh', 'nagi', true)
  assert.equal(readConversationAutoSave('zh', 'nagi'), true)
  assert.equal(readConversationAutoSave('ja', 'nagi'), false)
  assert.equal(readConversationAutoSave('zh', 'ren'), false)
  setConversationAutoSave('zh', 'nagi', false)
  assert.equal(readConversationAutoSave('zh', 'nagi'), false)
})
test('changing plans, pausing and resuming share one expiry, reading never writes', () => {
  data.clear()
  const now = Date.now()
  const first = changePreview('plus','ja',now)
  const original = [...data]
  assert.deepEqual(readMembership(now), first)
  assert.deepEqual([...data], original)
  const upgrade = changePreview('premium','ja',now + 60000)
  assert.equal(upgrade.expiresAt, first.expiresAt)
  const paused = changePreview('free','ja',now + 60001)
  assert.equal(resolveEntitlements(paused, now + 60002).plan, 'free')
  assert.equal(changePreview('resume','ja',now + 61000).expiresAt, first.expiresAt)
  const end = Date.parse(first.expiresAt)
  assert.equal(changePreview('resume','ja',end).status, 'expired')
  assert.equal(changePreview('plus','ja',end + 50).status, 'expired')
  assert.equal(resolveEntitlements(upgrade, end).plan,'free')
})
test('free and paid previews enforce the exact caps shown on the plans page', () => {
  data.clear()
  for (const plan of ['free','plus','premium']) {
    const state = changePreview(plan, 'ko')
    const {letters, memories} = capacity[plan]
    assert.ok(canUseVoiceLetter(state, letters-1))
    assert.ok(canSaveDeepMemory(state, memories-1))
    assert.equal(canUseVoiceLetter(state,letters),false)
    assert.equal(canSaveDeepMemory(state,memories),false)
  }
})
test('invalid expiry and abandoned or repeated plan preferences do not grant access', () => {
  data.clear()
  data.set('weiyu.membership.v1', JSON.stringify({plan:'premium',status:'preview',expiresAt:'bogus'}))
  assert.equal(readMembership().plan,'free')
  assert.equal(createCheckoutIntent('free','ja'),null)
  const first = createCheckoutIntent('plus','ja')
  assert.equal(createCheckoutIntent('plus','ko').id, first.id)
  assert.equal(readMembership().plan,'free')
})
test('small purchases receive a concrete companion reaction instead of a generic listening fallback', () => {
  assert.match(personalReaction('ja', 'nagi', '帰りに最後の一つの塩パンを買えたよ。', '塩パン'), /塩パン/)
  assert.match(personalReaction('ko', 'yul', '퇴근길에 마지막 소금빵을 샀어요.', '소금빵'), /소금빵/)
})
test('self-care purchases keep the concrete item and each companion voice', () => {
  const message = '퇴근길에 작은 빵집에서 딸기잼 쿠키를 샀어요. 오늘은 제가 저를 조금 챙긴 느낌이에요.'
  const replies = ['nagi', 'ren', 'yul', 'seo'].map(id => smallCareReaction('ko', id, message))
  assert.deepEqual(replies.map(reply => /딸기잼 쿠키/.test(reply)), [true, true, true, true])
  assert.equal(new Set(replies).size, 4)
  assert.match(smallCareReaction('ja', 'nagi', '帰りに新しいマグカップを買って、自分を少し大事にできた気がする。'), /マグカップ/)
  assert.match(smallCareReaction('en', 'seo', 'I picked up a small cake after work and it felt like taking care of myself.'), /cake/)
})
test('the real reply path uses personal settings and repairs a mixed-language draft', async t => {
  data.clear()
  saveConversationPreferences('ren', { pace:'quiet', initiative:'listen', allowCheckins:true })
  const calls = []
  t.mock.method(globalThis,'fetch',async (_, options) => {
    const {messages} = JSON.parse(options.body)
    calls.push(messages)
    const text = calls.length === 1 ? '那种こと、あるよね。' : messages[0].content.includes('短く返し') ? '電車で読んだ手紙、まだ気になってるんだね。' : 'N'
    return Response.json({choices:[{message:{content:text}}]})
  })
  const result = await reply([{role:'user',content:'電車で読んだ手紙のことがずっと気になってる。'}], 'ja',0,'',new AbortController().signal,[],false,'ren')
  assert.match(calls[0][0].content,/短く返し/)
  assert.match(calls[0][0].content,/まず聞き/)
  assert.doesNotMatch(result,/那种/)
  assert.ok(calls.length >= 2)
})










test('relationship stage changes the model brief without exposing private check-ins', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    calls.push(JSON.parse(options.body).messages[0].content)
    return Response.json({ choices: [{ message: { content: '静かな夜だね。' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '電車で読んだ手紙のことがずっと気になってる。' }],
    'ja',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'nagi',
    2,
    '',
    undefined,
    '',
    { phase: 2, days: 8, returns: 3, moments: 4, milestones: ['first_meet', 'shared_ritual'], displayName: 'ミナ', checkInTopic: '明日の面接' },
  )
  assert.ok(result.length > 0)
  assert.match(calls[0], /関係の段階は2/)
  assert.match(calls[0], /ミナ/)
  assert.match(calls[0], /明日の面接/)
  assert.match(calls[0], /隠し情報として明かさず/)
})

test('relationship stage stays conservative on a first meeting', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    calls.push(JSON.parse(options.body).messages[0].content)
    return Response.json({ choices: [{ message: { content: 'うん、今日はここで話せるよ。' } }] })
  })
  await reply(
    [{ role: 'user', content: '今日は少し疲れた。' }],
    'ja',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'ren',
    0,
    '',
    undefined,
    '',
    { phase: 0, days: 0, returns: 0, moments: 0, milestones: [] },
  )
  assert.match(calls[0], /まだ初対面の距離/)
  assert.doesNotMatch(calls[0], /呼ばれたい名前/)
})

test('finished work and social disappointment are both acknowledged by every companion', () => {
  const cases = {
    zh: '今天第一次把陶艺杯烧好了，可是同事一句话都没说，我有点失落。',
    ja: '今日初めて陶器のカップが焼き上がったのに、同僚はひと言も返してくれなくて、少し寂しい。',
    ko: '오늘 처음 만든 도자기 컵이 다 구워졌는데 동료가 아무 말도 안 해서 조금 서운해요.',
    en: 'I finally finished making my pottery cup, but none of my coworkers said anything and I feel let down.',
  }
  for (const [lang, text] of Object.entries(cases)) {
    const lines = [mixedFinishedWork(lang, 'nagi', text), mixedFinishedWork(lang, 'ren', text), mixedFinishedWork(lang, 'yul', text), mixedFinishedWork(lang, 'seo', text)]
    assert.ok(lines.every(Boolean), lang)
    assert.equal(new Set(lines.map(line => line.line)).size, 4, lang)
    assert.ok(lines.every(line => line.line.includes(line.object)), lang)
  }
})
test('completed objects receive a grounded response instead of a generic listening acknowledgement', () => {
  assert.equal(feeling('今天第一次把陶艺杯烧好了，可是同事一句话都没说，我有点失落。'), 'disappointed')
  const reply = finishedWork('zh', 'nagi', '今天第一次把陶艺杯烧好了，可是同事一句话都没说，我有点失落。')
  assert.equal(reply?.object, '陶艺杯')
  assert.match(reply?.line ?? '', /陶艺杯/)
  assert.notEqual(reply?.line, '嗯，我在。')
})

test('isolated and left-behind feelings receive a specific companion response', () => {
  const cases = [
    ['ja', '今日は会議で何も言えなくて、自分だけ遅れている気がした。'],
    ['ko', '오늘 회의에서 아무 말도 못 해서 나만 뒤처진 것 같았어.'],
    ['ko', '퇴근할 때까지 나만 제자리인 것 같아서 말없이 걸어왔어.'],
    ['zh', '大家都在往前走，好像只有我落后了。'],
    ['en', 'Everyone seems to be moving and I feel left behind.'],
  ]
  for (const [lang, text] of cases) {
    assert.equal(feeling(text), 'isolated')
    const replies = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback(lang, id, [{ role: 'user', content: text }], ''))
    assert.equal(new Set(replies).size, 4)
    assert.ok(replies.every((reply) => reply && reply.length > 15))
  }
})

test('loneliness without a person to tell is not mistaken for a canceled plan', () => {
  assert.equal(feeling('でも、誰にも話せなくて少し寂しかった。'), 'isolated')
  assert.equal(feeling('오늘은 아무에게도 말 못 해서 외로웠어요.'), 'isolated')
})

test('model outage keeps a grounded companion reply available', async t => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline') })
  const result = await reply(
    [{ role: 'user', content: '오늘 회의에서 아무 말도 못 해서 나만 뒤처진 것 같았어.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'ren',
  )
  assert.match(result, /뒤처진|말이|다른/)
})


test('reply repairs stage-direction prose into a direct text message', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    calls.push(request.messages[0].content)
    const content = request.messages[0].content.startsWith('审查聊天回复') ? 'N' : calls.length === 1 ? 'うなずいたような静けさが一段続いて、少し客席の照明を落とした。そうなんだね。' : '今日は少し静かにいたいんだね。'
    return Response.json({ choices: [{ message: { content } }] })
  })
  const result = await reply([{ role: 'user', content: '今日は少し静かにいたい。' }], 'ja', 2, '', new AbortController().signal, [], false, 'nagi')
  assert.equal(result, '今日は少し静かにいたいんだね。')
  assert.ok(calls.length >= 2)
})

test('reply rejects third-person self references and repairs Japanese shape variants', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    return Response.json({ choices: [{ message: { content: prompt.includes('升進') ? '升進は本当におめでとう。' : '나기는 그냥 곁에 있을게요.' } }] })
  })
  const ko = await reply([{ role: 'user', content: '오늘은 아무것도 하기 싫어요.' }], 'ko', 0, '', new AbortController().signal, [], false, 'nagi')
  assert.doesNotMatch(ko, /나기는/)
  const ja = await reply([{ role: 'user', content: '升進が決まった。' }], 'ja', 0, '', new AbortController().signal, [], false, 'ren')
  assert.doesNotMatch(ja, /升進/)
})


test('model outage keeps both worry and a small comfort in the fallback', async t => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline') })
  const result = await reply([{ role: 'user', content: '明日の面接が不安だけど、帰りにプリンを買った。' }], 'ja', 0, '', new AbortController().signal, [], false, 'ren')
  assert.match(result, /面接/)
  assert.match(result, /小さなもの|プリン/)
})

test('reply repairs a Korean value-calque around an ordinary joy', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    calls.push(prompt)
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('가치해진 같은 번역투')) return Response.json({ choices: [{ message: { content: '산책하다 고양이를 만난 날이네요. 그 장면이 조금 기뻤겠어요.' } }] })
    return Response.json({ choices: [{ message: { content: '길에서 고양이를 만나다니, 산책이 한 번 더 가치해진 하루였겠어요.' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '오늘 산책하다가 고양이를 봤어' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'seo',
  )
  assert.equal(result, '산책하다 고양이를 만난 날이네요. 그 장면이 조금 기뻤겠어요.')
  assert.ok(calls.some((prompt) => prompt.includes('가치해진 같은 번역투')))
})
test('reply does not turn an ordinary purchase into a psychological diagnosis', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    if (request.messages[0].content.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    const count = request.messages[0].content.includes('短く返し') ? 'プリンを買ったんだね。面接のことは今夜そのままでいいよ。' : 'プリンまで買ったってことは、随分不安が強い方なんだな。'
    return Response.json({ choices: [{ message: { content: count } }] })
  })
  const result = await reply([{ role: 'user', content: '明日の面接が不安だけど、帰りにプリンを買った。' }], 'ja', 2, '', new AbortController().signal, [], false, 'ren')
  assert.doesNotMatch(result, /ってことは|随分不安が強い方/)
  assert.match(result, /プリン|面接/)
})

test('reply rejects Korean purchase-based psychological inference and repairs it', async t => {
  const calls = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    calls.push(prompt)
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('가장 최근 얘기에 대한 구체적인 반응')) {
      return Response.json({ choices: [{ message: { content: '면접 걱정과 사 온 푸딩, 오늘 밤은 둘 다 그대로 둘게요.' } }] })
    }
    return Response.json({ choices: [{ message: { content: '푸딩을 샀다니, 그거 꽤 괜찮은 판단이에요.' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '내일 면접이 걱정되지만 돌아오는 길에 푸딩을 샀어요. 오늘은 조용히 있고 싶어요.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'seo',
  )
  assert.match(result, /면접|푸딩/)
  assert.doesNotMatch(result, /괜찮다는 뜻|그 정도 여유|챙길 수 있다는 건|괜찮은 판단/)
  assert.ok(calls.length >= 2)
})
test('reply rejects unsupported purchase optimism in Japanese and Korean', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('短く、余白を残す') || prompt.includes('가장 최근 얘기에 대한 구체적인 반응')) {
      return Response.json({ choices: [{ message: { content: prompt.includes('短く、余白を残す') ? '面接が不安でもプリンは買えたんだね。今夜は静かにしていよう。' : '면접 걱정 옆에 푸딩 하나를 놓은 밤이네요. 오늘은 조용히 갈게요.' } }] })
    }
    return Response.json({ choices: [{ message: { content: prompt.includes('短く、余白を残す') ? 'プリンを買えたなら、明日はうまくいくよ。' : '불안한 중에 푸딩까지 골랐다니 진짜예요. 내일 잘 될 거예요.' } }] })
  })
  const ja = await reply([{ role: 'user', content: '明日の面接が不安だけど、帰りにプリンを買った。' }], 'ja', 0, '', new AbortController().signal, [], false, 'yul')
  const ko = await reply([{ role: 'user', content: '내일 면접이 불안하지만 돌아오는 길에 푸딩을 샀어요. 오늘은 조금 조용히 있고 싶어요.' }], 'ko', 0, '', new AbortController().signal, [], false, 'yul')
  assert.doesNotMatch(ja, /うまくいく|大丈夫/)
  assert.doesNotMatch(ko, /진짜예요|잘 될 거예요/)
  assert.match(ja, /プリン|面接/)
  assert.match(ko, /푸딩|면접/)
})

test('quiet Japanese replies reject purchase praise and instructions', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('直近の話に絞って')) return Response.json({ choices: [{ message: { content: '面接の不安と、帰りに買ったプリン。今夜はどちらもそのままでいいよ。' } }] })
    return Response.json({ choices: [{ message: { content: '面接が不安でも、帰りにプリンを選べたのは結構すごいよ。静かにしていたらいい。' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '明日の面接が不安だけど、帰りにプリンを買った。今日は少し静かにいたい。' }],
    'ja',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'yul',
  )
  assert.doesNotMatch(result, /結構すごい|静かにしていたらいい/)
  assert.match(result, /面接|プリン/)
})

test('quiet Korean replies reject purchase praise and tomorrow instructions', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('가장 최근 얘기에 대한 구체적인 반응')) return Response.json({ choices: [{ message: { content: '면접 걱정 옆에 푸딩 하나를 놓은 밤이네요. 오늘은 조용히 갈게요.' } }] })
    return Response.json({ choices: [{ message: { content: '면접 전에 푸딩 사 둔 거, 뭔가 잘하고 있는 거예요. 내일은 천천히 가도 괜찮아요.' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '내일 면접이 걱정되지만, 돌아오는 길에 푸딩을 샀어요. 지금은 조용히 있고 싶어요.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'nagi',
  )
  assert.doesNotMatch(result, /잘하고 있는 거예요|내일은 천천히/)
  assert.match(result, /면접|푸딩/)
})

test('quiet Korean replies reject food and rest suggestions', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('가장 최근 얘기에 대한 구체적인 반응')) return Response.json({ choices: [{ message: { content: '면접 걱정 옆에 푸딩 하나를 놓은 밤이네요. 오늘은 조용히 갈게요.' } }] })
    return Response.json({ choices: [{ message: { content: '면접 전에 푸딩부터 먹으면 조금 괜찮아질 수도 있어요. 오늘은 그냥 조용히 쉬어요.' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '내일 면접이 걱정되지만, 돌아오는 길에 푸딩을 샀어요. 지금은 조용히 있고 싶어요.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'nagi',
  )
  assert.doesNotMatch(result, /푸딩부터 먹으면|조용히 쉬어요|드세요|쉬자/)
  assert.match(result, /면접|푸딩/)
})

test('quiet Korean replies do not evaluate or instruct the user', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('가장 최근 얘기에 대한 구체적인 반응')) return Response.json({ choices: [{ message: { content: '면접 걱정 옆에 푸딩 하나를 놓은 밤이네요. 오늘은 조용히 갈게요.' } }] })
    return Response.json({ choices: [{ message: { content: '면접 전에 푸딩까지 고르셨다니, 그 마음 참 좋았어요. 오늘은 조용히 쉬면서 그 푸딩 천천히 드세요.' } }] })
  })
  const result = await reply(
    [{ role: 'user', content: '내일 면접이 불안하지만 돌아오는 길에 푸딩을 샀어요. 오늘은 조금 조용히 있고 싶어요.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'yul',
  )
  assert.doesNotMatch(result, /그 마음 참 좋았어요|천천히 드세요|편하게 쉬세요/)
  assert.match(result, /면접|푸딩/)
})

test('reply avoids observed-smile and romantic certainty claims in follow-up turns', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const request = JSON.parse(options.body)
    const prompt = request.messages[0].content
    if (prompt.startsWith('审查聊天回复')) return Response.json({ choices: [{ message: { content: 'N' } }] })
    if (prompt.includes('가장 최근 얘기에 대한 구체적인 반응')) return Response.json({ choices: [{ message: { content: '지금 온 답장만으로도 오늘은 조금 가벼워졌네요. 기대는 천천히 두어도 괜찮아요.' } }] })
    return Response.json({ choices: [{ message: { content: '기대라는 게 원래 그렇게 커져서 오는 거니까요. 지금 이 웃음이 진짜이잖아요.' } }] })
  })
  const result = await reply(
    [
      { role: 'assistant', content: '좋아하는 사람에게 답장이 왔어요.' },
      { role: 'user', content: '너무 기대하면 실망할까 봐 겁나요.' },
    ],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'seo',
  )
  assert.doesNotMatch(result, /기대라는 게 원래|지금 이 웃음이 진짜/)
  assert.match(result, /답장|기대/)
})

test('reply rejects unsupported performed-calm observations in tired listening turns', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ choices: [{ message: { content: 'ずっと平気な顔をしていた一日だったんだね。ここでは少し力を抜いていいよ。' } }] }))
  const result = await reply(
    [{ role: 'user', content: '今日は残業のあとコーヒーを買った。疲れてるけど、少しだけ聞いてほしい。' }],
    'ja',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'nagi',
  )
  assert.doesNotMatch(result, /平気な顔|大丈夫なふり|無理して笑/)
  assert.match(result, /疲れ|聞いて|急が|ここ/)
})

test('Korean tired fallback stays grounded when the model returns role-play narration', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ choices: [{ message: { content: '하루 종일 괜찮은 척했군요. 여기서는 잠깐 힘을 빼도 돼요.' } }] }))
  const result = await reply(
    [{ role: 'user', content: '오늘 퇴근하고 커피를 샀어요. 피곤하지만 그냥 들어줘요.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'nagi',
  )
  assert.doesNotMatch(result, /괜찮은 척|아무렇지 않은 척|버텼/)
  assert.match(result, /피곤|들|서두르|여기/)
})

test('tired fallbacks keep the concrete object and separate each companion voice', () => {
  const jaLines = [{ role: 'user', content: '今日は残業のあとコンビニでコーヒーを買った。疲れてるけど、少しだけ聞いてほしい。' }]
  const jaReplies = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback('ja', id, jaLines, ''))
  assert.equal(new Set(jaReplies).size, 4)
  assert.ok(jaReplies.every((reply) => reply.includes('コーヒー')))

  const koLines = [{ role: 'user', content: '오늘 퇴근하고 커피를 샀어요. 피곤하지만 그냥 들어줘요.' }]
  const koReplies = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback('ko', id, koLines, ''))
  assert.equal(new Set(koReplies).size, 4)
  assert.ok(koReplies.every((reply) => reply.includes('커피')))
  assert.ok(koReplies.every((reply) => !reply.includes('커피을')))
})

test('joy replies keep the concrete everyday detail and companion voice', async t => {
  const lines = [{ role: 'user', content: '帰り道で子猫を見かけた。写真は撮れなかったけど、少し嬉しかった。' }]
  const fallbacks = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback('ja', id, lines, ''))
  assert.equal(new Set(fallbacks).size, 4)
  assert.ok(fallbacks.every((reply) => reply.includes('子猫')))
  assert.ok(fallbacks.every((reply) => !reply.includes('カメラ')))

  const koLines = [{ role: 'user', content: '퇴근길에 고양이를 봤어요. 사진은 못 찍었지만 조금 기뻤어요.' }]
  const koReplies = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback('ko', id, koLines, ''))
  assert.equal(new Set(koReplies).size, 4)
  assert.ok(koReplies.every((reply) => reply.includes('고양이')))
  assert.ok(koReplies.every((reply) => !reply.includes('카메라')))

  t.mock.method(globalThis, 'fetch', async () => Response.json({ choices: [{ message: { content: 'それはよかった。今日の難所を一つ越えたんだな。' } }] }))
  const result = await reply(lines, 'ja', 0, '', new AbortController().signal, [], false, 'ren')
  assert.match(result, /子猫/)
  assert.doesNotMatch(result, /難所を一つ越えた/)
})

test('Korean past-tense joy is detected as joy', () => {
  assert.equal(feeling('퇴근길에 고양이를 봤어요. 사진은 못 찍었지만 조금 기뻤어요.'), 'joy')
})

test('relationship opt-in dismissal persists per companion', () => {
  data.clear()
  localStorage.setItem(relationshipPromptKey('nagi'), '1')
  assert.equal(relationshipPromptDismissed('nagi'), true)
  assert.equal(relationshipPromptDismissed('ren'), false)
  clearRelationshipPrompt('nagi')
  assert.equal(relationshipPromptDismissed('nagi'), false)
})

test('first-stage replies do not invent a shared relationship', async t => {
  const lines = [{ role: 'user', content: '퇴근길에 고양이를 봤어요. 사진은 못 찍었지만 조금 기뻤어요.' }]
  t.mock.method(globalThis, 'fetch', async () => Response.json({ choices: [{ message: { content: '이런 작은 이야기도 우리 사이에 남겨 두고 싶어요.' } }] }))
  const result = await reply(lines, 'ko', 0, '', new AbortController().signal, [], false, 'yul', 0)
  assert.doesNotMatch(result, /우리 사이|우리만의|우리다운/)
  assert.match(result, /고양이/)
})

test('reply does not invent private voice or habit details', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ choices: [{ message: { content: '고양이 이름 부를 때 목소리 조금 달라지잖아요. 그거 알아요.' } }] }))
  const result = await reply(
    [{ role: 'user', content: '내 고양이 이름은 밀크예요. 다음에 기억해 줘요.' }],
    'ko',
    0,
    '',
    new AbortController().signal,
    [],
    false,
    'nagi',
  )
  assert.doesNotMatch(result, /목소리|달라지잖아요/)
})


test('relationship stage changes deterministic listening fallback without inventing private history', () => {
  const lines = [{ role: 'user', content: '今日は静かな夜だね。' }]
  const first = fallback('ja', 'nagi', lines, '', 0)
  const familiar = fallback('ja', 'nagi', lines, '', 1)
  assert.notEqual(first, familiar)
  assert.match(familiar, /静か|余白|ここでは/)
  assert.doesNotMatch(familiar, /昨日|前に話した|覚えてるよ/)
})

test('heart-flutter detection gives four distinct adult responses in every locale', () => {
  for (const [lang, text] of [
    ['ja', '最近、あの人のことが少し気になる。話すとドキドキする。'],
    ['ko', '요즘 그 사람이 신경 쓰여요. 얘기하면 조금 설레요.'],
    ['zh', '我好像有点心动了，和她说话会紧张。'],
    ['en', 'I think I have a crush. I get butterflies when we talk.'],
  ]) {
    assert.equal(feeling(text), 'crush', lang)
    const replies = ['nagi', 'ren', 'yul', 'seo'].map((id) => fallback(lang, id, [{ role: 'user', content: text }], ''))
    assert.equal(new Set(replies).size, 4, lang)
    assert.ok(replies.every((reply) => reply && reply.length > 18), lang)
  }
})


test('fallbacks rotate within one companion instead of repeating a single canned line', () => {
  const first = fallback('ja', 'nagi', [{ role: 'user', content: '今日は少し静かにいたい。' }], '')
  const second = fallback('ja', 'nagi', [
    { role: 'user', content: '今日は少し静かにいたい。' },
    { role: 'assistant', content: first },
    { role: 'user', content: '明日は普通に過ごしたい。' },
  ], '')
  assert.ok(first)
  assert.ok(second)
  assert.notEqual(first, second)
})

test('fallbacks preserve emotional turns when the model is unavailable', () => {
  const dropping = fallback('ja', 'seo', [
    { role: 'user', content: '今日はうれしいことがあった。' },
    { role: 'assistant', content: 'それはよかったね。' },
    { role: 'user', content: 'でも、帰ってから急に寂しくなった。' },
  ], '', 1, 'dropping')
  const lifting = fallback('ko', 'yul', [
    { role: 'user', content: '오늘은 너무 외로웠어요.' },
    { role: 'assistant', content: '많이 외로웠겠어요.' },
    { role: 'user', content: '그래도 집에 와서 작은 꽃을 샀어요.' },
  ], '', 1, 'lifting')
  assert.match(dropping, /曲|重さ|今夜|低い音/)
  assert.match(lifting, /밝|무게|기쁨|남겨/)
})

test('daily check-in replaces one companion day across interface languages', () => {
  data.clear()
  saveDailyCheckin({ date: '2026-12-30', lang: 'ja', person: 'nagi', mood: dailyMoodLabel('ja', 'soft'), moodId: 'soft' })
  saveDailyCheckin({ date: '2026-12-30', lang: 'ko', person: 'nagi', mood: dailyMoodLabel('ko', 'soft'), moodId: 'soft' })
  const entries = readDailyCheckins()
  assert.equal(entries.length, 1)
  assert.equal(entries[0].lang, 'ko')
  assert.equal(dailyStreak(entries, new Date('2026-12-30T20:00:00+09:00')), 1)
  saveDailyCheckin({ date: '2026-12-30', lang: 'ko', person: 'ren', mood: dailyMoodLabel('ko', 'tired'), moodId: 'tired' })
  assert.equal(readDailyCheckins().length, 2)
  data.clear()
})

test('clearProductData removes every WeiYu local record, including sync and voice-letter state', () => {
  data.clear()
  for (const key of [
    'weiyu.profile.v1',
    'weiyu.conversation.ja.nagi',
    'weiyu.album.ja.nagi',
    'weiyu.voice-letters.v1',
    'weiyu.account.v1',
    'weiyu.account-sync.enabled',
    'weiyu.account-sync.account-id',
    'weiyu.membership.v1',
    'weiyu.membership.server.v1.account',
    'weiyu.product-events.v1',
  ]) data.set(key, 'present')
  data.set('starter.language', 'ko')
  clearProductData()
  assert.deepEqual([...data.keys()], ['starter.language'])
  data.clear()
})

test('daily mood ids survive language changes and localize on recall', () => {
  data.clear()
  saveDailyCheckin({ date: '2026-12-30', lang: 'ja', person: 'seo', mood: dailyMoodLabel('ja', 'good'), moodId: 'good' })
  const saved = readDailyCheckins()[0]
  assert.equal(normalizedDailyMood(saved), 'good')
  assert.equal(dailyMoodId('ja', saved.mood), 'good')
  assert.equal(dailyMoodLabel('ko', normalizedDailyMood(saved)), '좋은 일이 있었어요')
  saveDailyCheckin({ date: '2026-12-31', lang: 'ja', person: 'seo', mood: '少し疲れた' })
  assert.equal(normalizedDailyMood(readDailyCheckins()[1]), 'tired')
  data.clear()
})
