import { useCallback, useEffect, useState, useRef, type CSSProperties } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Moon,
  BookHeart,
  Send,
  Bookmark,
  Headphones,
  Heart,
  Lightbulb,
  X,
  Globe,
  UsersRound,
  ArrowRight,
  House,
} from 'lucide-react'
import { ids, labels, persona, color, voices, moments, type Person } from './cast'
import { words, reply, type Lang, type Line } from './words'
import { buildReturnOpener } from './return-opener'
import { availableMemories, buildRecallBundle, inferMemoryLanguage } from './memory-recall'
import { buildConversationArc } from './conversation-arc'
import { letterLanguage, migrateVoiceLetters } from './voice-letters'
import './room.css'
import { copy, today, record, type Entry } from './album'
import {
  bondPhaseText,
  preferences,
  trackingEnabled,
  recall,
  remembered,
  matches,
  suggestsMemory,
  cleanMemoryText,
  readBond,
  meet,
  markMilestone,
  milestoneNextText,
  milestoneProgress,
  closeness,
  bondText,
  memoryKey,
  migrateRelationship,
  preferenceKey,
  relationshipKey,
  relationshipPromptKey,
  relationshipPromptDismissed,
  clearRelationshipPrompt,
} from './bond'
import { Voice, Dictate } from './voice'
import { voiceMood, type VoiceMood } from './voice-delivery'
import { auditionMoods, auditionCopy, auditionText } from './voice-audition'
import { VoiceProvider, VoiceSettings } from './voice-settings'
import { Home, homeText, type HomeAction } from './Home'
import { checkInReply, checkInText, clearCheckIn, makeCheckIn, promiseKey, readCheckIn, type CheckIn } from './check-in'
import { Trial } from './Trial'
import { loadConversation, saveConversation, clearConversation, readConversationAutoSave, setConversationAutoSave, conversationText, scenarios, type Conversation } from './continuation'
import { dailyMoodLabel, normalizedDailyMood, readLatestDailyCheckinForPerson, trackProductEvent } from './product-data'
import { cue, greeting, boundary, boundaryReply } from './dialogue'
import { BookOpen, Mail, RefreshCw, BookmarkPlus } from 'lucide-react'
import { resolveEntitlements } from './entitlements'
import { canSaveDeepMemory, canUseVoiceLetter, readMembership } from './membership'

function roomHref(path: string, lang: Lang) {
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}lang=${lang}`
}

const voiceNotes: Record<Lang, Record<Person, string>> = {
  en: { nagi: 'Soft and unhurried', ren: 'Low, steady, and clear', yul: 'Bright and youthful', seo: 'Warm and relaxed, with a hint of a smile' },
  zh: { nagi: '温润轻柔，舒缓留白', ren: '沉稳低缓，利落克制', yul: '清透明快，年轻有朝气', seo: '醇厚松弛，语尾带笑意' },
  ja: { nagi: 'やわらかく、ゆっくり', ren: '低めで落ち着いた声', yul: '明るく軽やか', seo: '低めで、語尾に遊び心' },
  ko: {
    nagi: '부드럽고 느긋한 목소리',
    ren: '낮고 차분한 목소리',
    yul: '밝고 경쾌한 목소리',
    seo: '낮은 음색에 장난기 어린 억양',
  },
}

export function Room({ view, person, initialLang }: { person?: Person; view?: 'characters' | 'chat' | 'home'; initialLang?: Lang }) {
  return <VoiceProvider><RoomContent person={person} view={view} initialLang={initialLang} /></VoiceProvider>
}

function RoomContent({ view, person, initialLang }: { person?: Person; view?: 'characters' | 'chat' | 'home'; initialLang?: Lang }) {
  const navigate = useNavigate({ from: '/' })
  const [lang, setLang] = useState<Lang>('ja')
  const [selected, setSelected] = useState<Person>('nagi')
  const [hasChosen, setHasChosen] = useState(false)
  const [auditionMood, setAuditionMood] = useState<VoiceMood>('comfort')
  const [activation, setActivation] = useState<{ id: Person; lang: Lang; action: HomeAction } | null>(null)
  const choosing = view === 'characters' || !hasChosen
  const home = hasChosen && !choosing && view !== 'chat'
  const exploring = choosing || home
  const profile = persona(lang, selected)
  const ui = labels[lang]
  const theme = {
    '--base-portrait': 'url(/' + selected + '.png)',
    '--reaction': 'url(/' + selected + '-mood.png)',
    '--peach': color[selected],
  } as CSSProperties
  useEffect(() => {
    migrateVoiceLetters()
    localStorage.removeItem('weiyu.sync.v1')
    const saved = localStorage.getItem('weiyu.language') || localStorage.getItem('weiyu.lang')
    const preferred = saved || navigator.language.slice(0, 2)
    const nextLang = initialLang ?? (preferred === 'zh' || preferred === 'ko' || preferred === 'en' ? preferred : 'ja')
    setLang(nextLang)
    if (initialLang) {
      localStorage.setItem('weiyu.language', initialLang)
      localStorage.setItem('weiyu.lang', initialLang)
    }
    if (person) localStorage.setItem('weiyu.person', person)
    const last = person ?? ids.find((id) => id === localStorage.getItem('weiyu.person'))
    if (last) {
      setHasChosen(true)
      setSelected(last)
    }
  }, [initialLang, person])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `未語 WeiYu · ${choosing ? ui.choose : home ? homeText[lang].title : profile.name}`
  }, [lang, choosing, home, ui.choose, profile.name])
  function choose(id: Person, action: HomeAction = 'chat') {
    setActivation({ id, lang, action })
    localStorage.setItem('weiyu.person', id)
    setHasChosen(true)
    setSelected(id)
    void navigate({ to: '/', search: { view: 'chat', person: id, lang }, replace: true })
  }
  const languageMenu = (
    <label>
      <Globe size={16} />
      <select
        aria-label="Language"
        value={lang}
        onChange={(e) => {
          const next = e.target.value as Lang
          localStorage.setItem('weiyu.language', next)
          localStorage.setItem('weiyu.lang', next)
          const url = new URL(window.location.href)
          url.searchParams.set('lang', next)
          window.history.replaceState(window.history.state, '', url.pathname + '?' + url.searchParams.toString() + url.hash)
          setLang(next)
        }}
      >
        <option value="ja">日本語</option>
        <option value="ko">한국어</option>
        <option value="zh">中文</option>
        <option value="en">English</option>
      </select>
    </label>
  )
  return (
    <main className={'night ' + selected + (exploring ? ' choosing' : '')} style={theme}>
      <aside hidden={exploring}>
        <div className="brand">
          <Moon size={25} />
          未語 <small>WeiYu</small>
        </div>
        <div className="profile">
          <h1>{profile.name}</h1>
          <span>
            {profile.bio} · {profile.style}
          </span>
        </div>
      </aside>
      <section className="chatRoom" hidden={exploring}>
        <header>
          <button type="button" className="homeLink" aria-label={homeText[lang].home} onClick={() => void navigate({ to: '/', search: { view: 'home', lang } })}><House /></button>
          <span className="avatar" />
          <div>
            <strong>{profile.name}</strong>
            <small>{words[lang].tag}</small>
          </div>
          <button
            type="button"
            className="switcher"
            onClick={() => void navigate({ to: '/', search: { view: 'characters', lang } })}
          >
            <UsersRound />
            {ui.switch}
          </button>
          {!choosing && languageMenu}
        </header>
        {(['ja', 'ko', 'zh', 'en'] as const).map((locale) =>
          ids.map((id) => (
            <Chat
              key={id + locale}
              lang={locale}
              id={id}
              active={locale === lang && selected === id && !exploring}
              activation={activation?.id === id && activation.lang === locale ? activation : null}
            />
          )),
        )}
      </section>
      {home && <Home lang={lang} selected={selected} open={choose} choose={() => void navigate({ to: '/', search: { view: 'characters', lang } })} languageMenu={languageMenu} />}
      {choosing && (
        <section className="gallery" aria-labelledby="pick">
          <div className="galleryTop">
            <Moon /> 未語 <em>WeiYu</em>
            {languageMenu}
            {hasChosen && (
              <button type="button" className="returnChat" onClick={() => void navigate({ to: '/', search: { view: 'home', lang } })}>
                {homeText[lang].home}
              </button>
            )}
          </div>
          <h1 id="pick">{ui.choose}</h1>
          <fieldset className="auditionScenes" aria-label={auditionCopy[lang].label}>
            {auditionMoods.map((mood) => <button key={mood} type="button" aria-pressed={mood === auditionMood} onClick={() => setAuditionMood(mood)}>{auditionCopy[lang][mood]}</button>)}
          </fieldset>
          <div className="personGrid">
            {ids.map((id) => {
              const p = persona(lang, id)
              const action = id === selected && hasChosen ? ui.resume : ui.newChat
              const sample = auditionText(lang, id, auditionMood)
              return (
                <article key={id} className="person" style={{ '--tint': color[id] } as CSSProperties}>
                  <img src={'/' + id + '.png'} alt="" />
                  <div className="caption">
                    <strong>{p.name}</strong>
                    <span>{p.style}</span>
                  </div>
                  <small>{p.bio}</small>
                  <p>{sample}</p>
                  <small className="voiceNote">{voiceNotes[lang][id]}</small>
                  <div className="personActions">
                    <Voice id={id} lang={lang} text={sample} mood={auditionMood} preview />
                    <button
                      type="button"
                      className="enter"
                      data-person={id}
                      aria-label={`${p.name} · ${action}`}
                      onClick={() => choose(id)}
                    >
                      {action}
                      <ArrowRight />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
          <VoiceSettings lang={lang} />
          <small>{words[lang].local}</small>
        </section>
      )}
    </main>
  )
}
function onboardingMode(id: Person) {
  if (typeof window === 'undefined') return 0
  try {
    const profile = JSON.parse(window.localStorage.getItem('weiyu.profile.v1') ?? 'null')
    if (profile?.person !== id) return 0
    return ({ quiet: 0, clarity: 2, morning: 1, spark: 1 } as Record<string, number>)[profile.need] ?? 0
  } catch {
    return 0
  }
}

const messageKeys = new WeakMap<Line, number>()
let nextMessageKey = 0
function messageKey(line: Line) {
  const key = messageKeys.get(line) ?? ++nextMessageKey
  messageKeys.set(line, key)
  return key
}

function Chat({ lang, id, active, activation }: { lang: Lang; id: Person; active: boolean; activation: { action: HomeAction } | null }) {
  const t = { ...words[lang], ...persona(lang, id) }
  const [title, opening, direction] = moments[lang][id]
  const key = promiseKey(lang, id)
  const [lines, setLines] = useState<Line[]>([])
  const [savedConversation, setSavedConversation] = useState<Conversation | null>(null)
  const [autoSaveConversation, setAutoSaveConversation] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const ct = conversationText[lang]
  useEffect(() => {
    if (!active) return
    const refresh = () => {
      setSavedConversation(loadConversation(lang, id))
      setAutoSaveConversation(readConversationAutoSave(lang, id))
    }
    refresh()
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [active, lang, id])
  const preferredMode = onboardingMode(id)
  const [mode, setMode] = useState(preferredMode)
  const [text, setText] = useState('')
  const [note, setNote] = useState<CheckIn | null>(null)
  const [due, setDue] = useState(false)
  const [noteError, setNoteError] = useState(false)
  const checkIn = checkInText[lang]
  const [topic, setTopic] = useState('')
  const handledActivation = useRef<typeof activation>(null)
  const [panel, setPanel] = useState<
    'note' | 'end' | 'due' | 'preview' | 'book' | 'fact' | 'letter' | 'membership' | 'trial' | ''
  >('')
  const a = copy[lang]
  const [limited, setLimited] = useState<'fact' | 'letter'>('fact')
  const [plan, setPlan] = useState(() => readMembership())
  const limits = resolveEntitlements(plan)
  const cap = limited === 'fact' ? limits.memories : limits.letters
  const feature = limited === 'fact' ? a.keep : a.letter
  const membershipCopy = {
    ja: { title: '保存枠がいっぱいです', body: `「${feature}」は相手ごとに${cap}件まで。思い出を整理するか、プランを変更できます。`, action: 'プランを確認', later: '戻る', retry: 'もう一度試す' },
    ko: { title: '보관함이 가득 찼어요', body: `‘${feature}’은 상대별로 ${cap}개까지 저장할 수 있어요. 기억을 정리하거나 플랜을 바꿔 보세요.`, action: '플랜 보기', later: '돌아가기', retry: '다시 시도' },
    en: { title: 'Your album is full', body: `“${feature}” has a limit of ${cap} per companion. Make space in your album or switch plans.`, action: 'Compare plans', later: 'Back', retry: 'Try again' },
    zh: { title: '这本回忆册的保存额度已用完', body: `每位角色可以保存 ${cap} 条「${feature}」。你可以整理回忆册，或切换方案。`, action: '比较方案', later: '返回', retry: '再试一次' },
  }[lang]
  useEffect(() => {
    if (!active || panel !== 'membership') return
    const refresh = () => setPlan(readMembership())
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [active, panel])

  const albumKey = memoryKey(id)
  const [entries, setEntries] = useState<Entry[]>([])
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState('')
  const [letter, setLetter] = useState('')
  const [writing, setWriting] = useState(false)
  const [letterError, setLetterError] = useState(false)
  const bondKey = relationshipKey(id)
  const [bond, setBond] = useState({ days: [] as string[], moments: 0, returns: 0, lastMode: 0, milestones: [] as import('./bond').Milestone[] })
  const [tracking, setTracking] = useState(false)
  const [trackingPromptDismissed, setTrackingPromptDismissed] = useState(false)
  const prefKey = preferenceKey(id)
  const [prefs, setPrefs] = useState({ name: '', quiet: false, friend: false })
  const [friendOnly, setFriendOnly] = useState(false)
  const [quiet, setQuiet] = useState(false)
  const [suppressRecall, setSuppressRecall] = useState(false)
  function changePrefs(next: typeof prefs) {
    if (next.name || next.friend || next.quiet) localStorage.setItem(prefKey, JSON.stringify(next))
    else localStorage.removeItem(prefKey)
    if (next.friend && mode === 1) setMode(0)
    setPrefs(next)
  }
  const [since, setSince] = useState(0)
  const phase = tracking ? closeness(bond) : 0
  const nextMilestone = milestoneProgress(bond).next
  const bt = bondText[lang]
  const relationshipContext = {
    phase,
    days: bond.days.length,
    returns: bond.returns,
    moments: bond.moments,
    milestones: bond.milestones,
    displayName: prefs.name.trim() || undefined,
    checkInTopic: note?.text,
  }
  const dailyCheckin = readLatestDailyCheckinForPerson(id)
  const dailyMoodId = dailyCheckin && (Date.now() - new Date(dailyCheckin.date + 'T00:00:00').getTime()) <= 36 * 60 * 60 * 1000 ? normalizedDailyMood(dailyCheckin) : null
  const dailyMood = dailyMoodId ? dailyMoodLabel(lang, dailyMoodId) : ''
  const dailyGreeting = dailyMood
    ? {
        en: `I kept your “${dailyMood}” close. We can take tonight at that pace.`,
        ja: `「${dailyMood}」の気分、そっと受け取ってるよ。今夜はその速さでいよう。`,
        ko: `“${dailyMood}”라는 마음, 조용히 받아 두었어요. 오늘은 그 속도로 함께해요.`,
        zh: `你留下的“${dailyMood}”，我先替你放在这里。今晚就按这个速度来。`,
      }[lang]
    : ''
  const normalizedDraft = panel === 'fact' ? cleanMemoryText(draft) : draft
  const similar = !editing && panel === 'fact' ? matches(entries, normalizedDraft, true)[0] : undefined
  function encounter(action: 'visit' | 'moment' | 'return', preferred = mode, date = today()) {
    if (!trackingEnabled(bondKey)) return
    let next = meet(bondKey, action, preferred, date)
    if (action === 'return') next = markMilestone(bondKey, 'first_return')
    setBond(next)
  }
  const forgetContext = useCallback(() => {
    clearConversation(lang, id)
    setSavedConversation(null)
    request.current?.abort()
    setPending(false)
    setFailed(false)
    setSince(lines.length)
    setWriting(false)
    setLetterError(false)
    setPanel((old) => (old === 'letter' ? '' : old))
    setLetter('')
  }, [lang, id, lines.length])
  const welcome = phase ? { en: 'Good to see you again.', zh: '又见面了。', ja: 'おかえり。', ko: '다시 왔네요.' }[lang]
    : id === 'nagi' ? { en: 'Come sit with me.', zh: '来坐一会儿吧。', ja: 'ここ、座っていく？', ko: '잠깐 앉았다 갈래요?' }[lang] : t.heading
  const lastUser =
    lines
      .slice(since)
      .reverse()
      .find((line) => line.role === 'user')?.content ?? ''
  const happy = /开心|成功|好消息|高兴|通过了|合格|嬉し|うれし|やった|기뻐|좋은 일|해냈|합격|\b(?:good news|so happy|thrilled|I did it|I passed|got the job|I won)\b/i.test(lastUser)
  const concerned = /难过|没赶上|累|压力|哭|不安|疲れ|つらい|悲し|힘들|지쳤|걱정|슬퍼|\b(?:sad|tired|overwhelmed|worried|scared|crying|exhausted|lonely)\b/i.test(lastUser)
  const alternate = id === 'seo' || id === 'yul' ? concerned : happy && !concerned
  const thread = availableMemories(entries)[0]
  function continueThread(entry: Entry) {
    setEnded(false)
    setFailed(false)
    setPanel('')
    setSuppressRecall(false)
    const prompt = {
      ja: [
        '前に話してくれた「{topic}」。そこから、ゆっくり聞くよ。',
        '「{topic}」の続きだな。聞いてる。',
        'あ、あの話だね！「{topic}」、続きも聞きたいな。',
        '「{topic}」。今日はその先からだね。',
      ],
      ko: [
        '전에 들려준 “{topic}”, 천천히 들을게요.',
        '“{topic}” 얘기군요. 듣고 있어요.',
        '아, “{topic}”! 그 뒷얘기도 듣고 싶어요.',
        '“{topic}”, 오늘은 그다음 이야기네요.',
      ],
      en: [
        'You mentioned “{topic}” before. I’m here if you want to pick it up.',
        'Back to “{topic}.” I’m listening.',
        'Oh, “{topic}”! I’d love to hear what happened next.',
        '“{topic}.” Let’s pick up that story.',
      ],
      zh: [
        '之前说的「{topic}」，我慢慢听。',
        '「{topic}」的后续，我听着。',
        '啊，「{topic}」！我也想听听后来怎样了。',
        '「{topic}」，今天从这里接着讲。',
      ],
    }[lang][ids.indexOf(id)]
    const content = entry.lang && entry.lang !== lang
      ? ({ en: 'There is a thread from before. We can pick it up whenever you want.', ja: '前に残してくれた話、続きを聞かせて。', ko: '전에 남겨 둔 이야기, 괜찮다면 이어서 들려줘요.', zh: '之前留下的话，如果愿意，我们可以接着说。' }[lang])
      : prompt.replace('{topic}', () => entry.text)
    setLines([...lines, { role: 'assistant', content }])
  }
  const loadEntries = useCallback((): Entry[] => {
    try {
      const saved = JSON.parse(localStorage.getItem(albumKey) ?? '[]')
      if (!Array.isArray(saved)) return []
      const entries = saved
        .filter((entry: Entry) => (entry.kind === 'fact' || entry.kind === 'letter') && typeof entry.text === 'string')
        .map((entry: Entry) => {
          const text = entry.kind === 'fact' ? cleanMemoryText(entry.text) : entry.text.trim()
          const lang = entry.lang ?? inferMemoryLanguage(text)
          return text === entry.text && lang === entry.lang ? entry : { ...entry, text, ...(lang ? { lang } : {}) }
        })
      if (JSON.stringify(entries) !== JSON.stringify(saved)) localStorage.setItem(albumKey, JSON.stringify(entries))
      return entries
    } catch {
      return []
    }
  }, [albumKey])
  function update(next: Entry[]) {
    localStorage.setItem(albumKey, JSON.stringify(next))
    setEntries(next)
  }
  function storeEntry(kind: Entry['kind'], value: string, replace = editing) {
    const cleanedValue = kind === 'fact' ? cleanMemoryText(value) : value.trim()
    const all = loadEntries()
    if (replace) forgetContext()
    const original = all.find((e) => e.id === replace)
    const duplicate = all.find((e) => e.kind === kind && e.text === cleanedValue)
    if (duplicate && !replace) {
      setPanel('book')
      return
    }
    if (replace && !original) {
      setPanel('book')
      return
    }
    const membership = readMembership()
    const count = all.filter(item => item.kind === kind).length
    if (!replace && !(kind === 'fact' ? canSaveDeepMemory(membership, count) : canUseVoiceLetter(membership, count))) {
      setLimited(kind)
      setPlan(membership)
      trackProductEvent('membership_gate_seen', { feature: kind === 'fact' ? 'deep_memory' : 'voice_letter', language: lang, person: id })
      setPanel('membership')
      return
    }
    const entry = {
      muted: original?.muted,
      id: replace || crypto.randomUUID(),
      date: today(),
      kind,
      lang,
      text: cleanedValue,
    }
    update([entry, ...all.filter((e) => e.id !== entry.id && !(e.kind === kind && e.text === entry.text))])
    if (kind === 'fact') setBond(markMilestone(bondKey, 'remembered_detail'))
    setEditing('')
    setDraft('')
    record(lang, id, kind)
    trackProductEvent(kind === 'fact' ? 'memory_saved' : 'letter_saved', { language: lang, person: id })
    setPanel('book')
  }
  async function writeLetter() {
    const all = loadEntries()
    if (!canUseVoiceLetter(readMembership(), all.filter((entry) => entry.kind === 'letter').length)) {
      setLimited('letter')
      setPlan(readMembership())
      trackProductEvent('membership_gate_seen', { feature: 'voice_letter', language: lang, person: id })
      setPanel('membership')
      return
    }
    setPanel('letter')
    setWriting(true)
    setLetter('')
    setEditing('')
    setLetterError(false)
    const controller = new AbortController()
    request.current = controller
    try {
      const facts = suppressRecall ? [] : recall(availableMemories(loadEntries()), lastUser)
      const source = lines
        .slice(since)
        .filter((l) => l.role === 'user')
        .slice(-4)
        .map((l) => l.content)
      const quote = remembered(lang, lastUser, facts, id)
      const closing = {
        en: [
          'The record’s run its course. Sleep well.',
          'That’s enough for today. Leave a little room for tomorrow. Goodnight.',
          'One daisy for the bedside. Sweet dreams.',
          'The last note’s faded. The quiet’s yours now. Goodnight.',
        ],
        zh: [
          '唱片转完了，今晚也该让心安静下来。晚安。',
          '今天就到这里。留一点空白给明天，晚安。',
          '送你一朵小雏菊，愿你一夜好梦。晚安。',
          '最后一个音落下了，接下来是属于你的安静。晚安。',
        ],
        ja: [
          'レコードも一周したね。今夜はゆっくり、おやすみ。',
          '続きは明日の余白に。おやすみ。',
          'デイジーを一輪、いい夢のお守りに。おやすみ。',
          '最後の一音のあとは、静かな夜を。おやすみ。',
        ],
        ko: [
          '레코드가 한 바퀴 돌았네요. 편히 자요.',
          '남은 건 내일의 여백에 두고 잘 자요.',
          '좋은 꿈을 빌며 데이지 한 송이를 보낼게요. 잘 자요.',
          '마지막 음이 잦아들었어요. 이제 편히 자요.',
        ],
      }[lang][ids.indexOf(id)]
      const fragment = lastUser.length > 85 ? lastUser.slice(0, 85) + '…' : lastUser
      const start =
        quote ||
        {
          en: 'You told me something tonight.\n“' + fragment + '”',
          zh: '今晚，你说「' + fragment + '」',
          ja: '今夜、聞かせてくれた言葉。\n「' + fragment + '」',
          ko: '오늘 밤 들려준 말이에요.\n“' + fragment + '”',
        }[lang]
      const fallback = {
        en: 'I hope tomorrow starts a little easier for you.',
        zh: '愿你明早醒来，心里比今晚轻一点。',
        ja: '明日の朝は、少しでも心が軽くなっていますように。',
        ko: '내일 아침엔 마음이 조금 더 가벼워지길 바라요.',
      }[lang]
      const wish = quote
        ? ''
        : await reply(
            [{ role: 'user', content: source.join('\n').slice(-440) }],
            lang,
            mode,
            voices[id],
            AbortSignal.any([controller.signal, AbortSignal.timeout(30000)]),
            [],
            true,
            id,
            phase,
            '',
            undefined,
            '',
            { ...relationshipContext, arc: buildConversationArc(lines) },
          )
      const first = wish.split(/[。！？!?.\n]/)[0].trim()
      const valid = { en: /^(?:I hope|May)\s+.{6,120}$/i, zh: /^愿.{4,48}$/, ja: /ように$/, ko: /바라요$/ }[lang].test(first)
      const result = [start, quote ? '' : valid ? first + (lang === 'ko' || lang === 'en' ? '.' : '。') : fallback, closing]
        .filter(Boolean)
        .join('\n\n')
      if (!controller.signal.aborted) setLetter(result)
    } catch {
      if (!controller.signal.aborted) setLetterError(true)
    } finally {
      if (request.current === controller) setWriting(false)
    }
  }
  function closePanel() {
    if (writing) {
      request.current?.abort()
      setWriting(false)
    }
    setPanel('')
  }
  const [ended, setEnded] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const request = useRef<AbortController | null>(null)
  const feed = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => {
    if (!active) return
    migrateRelationship(id)
    function sync(restoreMode: boolean) {
      const enabled = trackingEnabled(bondKey)
      const saved = readBond(bondKey)
      const settings = preferences(prefKey)
      setPrefs(settings)
      setBond(saved)
      if (restoreMode) {
        const hasHistory = saved.days.length > 0 || saved.moments > 0 || saved.returns > 0
        const restoredMode = hasHistory ? saved.lastMode : preferredMode
        setMode(enabled && !quiet && !((settings.friend || friendOnly) && restoredMode === 1) ? restoredMode : preferredMode)
      }
      else if (settings.friend) setMode((current) => current === 1 ? 0 : current)
      setTracking(enabled)
      setTrackingPromptDismissed(relationshipPromptDismissed(id))
    }
    if (!lines.length) sync(true)
    function changed(event: StorageEvent) {
      if (!event.key || [bondKey, prefKey, bondKey + '.on', bondKey + '.off'].includes(event.key)) sync(!lines.length)
      if (!event.key || event.key === albumKey) {
        const current = loadEntries()
        setEntries(current)
        let old: Entry[] = []
        try {
          const previous = JSON.parse(event.oldValue ?? '[]')
          if (Array.isArray(previous)) old = previous.filter((entry): entry is Entry => !!entry && typeof entry.id === 'string')
        } catch {
          // An unreadable prior album cannot safely supply conversation context.
          forgetContext()
        }
        if (
          !event.key ||
          old.some((e) => !current.some((n) => e.id === n.id && e.text === n.text && !!e.muted === !!n.muted))
        ) {
          forgetContext()
          setEditing('')
          setDraft('')
          setPanel((old) => (old === 'fact' ? 'book' : old))
        }
      }
    }
    window.addEventListener('storage', changed)
    return () => window.removeEventListener('storage', changed)
  }, [active, id, albumKey, prefKey, forgetContext, loadEntries, bondKey, lines.length, friendOnly, quiet, preferredMode])
  useEffect(() => {
    if (!active) return
    function refresh() {
      setEntries(loadEntries())
      const saved = readCheckIn(key)
      const ready = !!saved && saved.due <= Date.now()
      setNote(saved)
      setDue(ready)
      setPanel((old) => ((!ready && old === 'due') || (!saved && old === 'preview') ? '' : old))
    }
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    const timer = setInterval(refresh, 60000)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [key, active, loadEntries])
  useEffect(() => {
    if (!active || !activation || handledActivation.current === activation) return
    handledActivation.current = activation
    if (activation.action === 'chat') {
      const saved = loadConversation(lang, id)
      if (!lines.length && saved) {
        setLines(saved.lines)
        setSince(0)
        setSuppressRecall(false)
      }
      return
    }
    if (activation.action === 'note') {
      const saved = readCheckIn(key)
      setNote(saved)
      setNoteError(false)
      setTopic(saved?.text ?? '')
      setPanel(saved && saved.due <= Date.now() ? 'due' : 'note')
    } else setPanel(activation.action)
  }, [active, activation, key, id, lang, lines.length])
  useEffect(() => {
    if (panel && active) dialog.current?.showModal()
    else dialog.current?.close()
  }, [panel, active])
  useEffect(() => {
    if (active && (lines.length || pending || failed) && feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [lines, pending, failed, active])
  function edit(value?: string) {
    const saved = readCheckIn(key)
    setNote(saved)
    setNoteError(false)
    setTopic((value ?? saved?.text ?? '').slice(0, 80))
    setPanel(value === undefined && saved && saved.due <= Date.now() ? 'due' : 'note')
  }
  function save() {
    if (!topic.trim()) return
    const saved = makeCheckIn(topic)
    try {
      localStorage.setItem(key, JSON.stringify(saved))
    } catch {
      setNoteError(true)
      return
    }
    setNote(saved)
    setDue(false)
    setBond(markMilestone(bondKey, 'shared_ritual'))
    record(lang, id, 'promise')
    setPanel('')
  }
  function resolveCheckIn(dueOnly: boolean) {
    const resolved = !!note && clearCheckIn(key, note, dueOnly)
    const current = readCheckIn(key)
    setNote(current)
    setDue(!!current && current.due <= Date.now())
    setPanel('')
    return resolved
  }
  async function send(value: string, retry = false, previous = lines) {
    if (pending || !value.trim() || (retry && previous.length <= since)) return
    const sentOn = today()
    const history: Line[] = retry ? previous : [...previous, { role: 'user', content: value.trim() }]
    if (!retry) {
      trackProductEvent('message', { language: lang, person: id })
      if (!lines.some((line) => line.role === 'user')) trackProductEvent('chat_started', { language: lang, person: id })
      record(lang, id, 'message')
      if (lines.some((line) => line.role === 'user') && lines.at(-1)?.role === 'assistant')
        record(lang, id, 'second')
    }
    setLines(history)
    if (!retry) setText('')
    setFailed(false)
    setPending(true)
    const controller = new AbortController()
    request.current = controller
    try {
      const danger =
        /自殺|死にたい|消えたい|自傷|죽고\s*싶|자살|자해|想死|自杀|自残|不想活|\b(?:kill myself|end my life|hurt myself|want to die|don['’]t want to live)\b/i.test(value)
      const context = history.slice(since)
      const limit = boundary(value)
      if (limit === 'topic') {
        clearConversation(lang, id)
        setSavedConversation(null)
        setSince(history.length + 1)
        setSuppressRecall(true)
      }
      if (limit === 'friend') {
        setFriendOnly(true)
        setMode(0)
      }
      if (limit === 'quiet') {
        setQuiet(true)
        setMode(0)
      }
      const facts = buildRecallBundle(suppressRecall ? [] : loadEntries(), context.slice(0, -1), value)
      const settings = { ...prefs, friend: prefs.friend || friendOnly, quiet: prefs.quiet || quiet }
      const name = prefs.name.trim()
      const callMe =
        name && /私の呼び方|なんて呼んでくれる|何て呼ぶ|내 별명|뭐라고 부를|怎么称呼我|你叫我什么|\bwhat (?:do|would|should) you call me\b/i.test(value)
          ? { en: 'I call you ' + name + '.', ja: name + '、だよね。', ko: name + '! 그렇게 부를게요.', zh: '我叫你' + name + '呀。' }[lang]
          : ''
      const content = danger
        ? t.crisis
        : boundaryReply(lang, id, value) ||
          callMe ||
          cue(lang, id, context) ||
          remembered(lang, value, facts, id) ||
          (await reply(
            context,
            lang,
            mode,
            history.length === 2 && history[0].content === opening ? direction : '',
            AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]),
            facts,
            false,
            id,
            phase,
            retry && lines.at(-1)?.role === 'assistant' ? lines.at(-1)?.content : '',
            settings,
            dailyMood,
            { ...relationshipContext, arc: buildConversationArc(context) },
          ))
      if (!controller.signal.aborted) {
        const nextLines: Line[] = [...history, { role: 'assistant', content }]
        setLines(nextLines)
        if (!retry && autoSaveConversation) {
          try {
            const saved = saveConversation(lang, id, nextLines.slice(since))
            if (saved) setSavedConversation(saved)
            setSaveError(false)
          } catch {
            setSaveError(true)
          }
        }
        if (!retry && !danger && tracking)
          encounter(
            history.length === 2 && history[0].content === opening ? 'moment' : 'visit',
            limit === 'friend' || limit === 'quiet' ? 0 : mode,
            sentOn,
          )
        record(lang, id, 'reply')
        trackProductEvent('assistant_reply', { language: lang, person: id })
      }
    } catch {
      if (!controller.signal.aborted) {
        setLines(history)
        setFailed(true)
      }
    } finally {
      if (!controller.signal.aborted) setPending(false)
    }
  }
  function reset() {
    request.current?.abort()
    setLines([])
    setText('')
    setPending(false)
    setFailed(false)
    setPanel('')
    setSince(0)
    setQuiet(false)
    setFriendOnly(false)
    setSuppressRecall(false)
    setLetter('')
    setDraft('')
    setTopic('')
  }
  const threadMatchesLanguage = thread && (!thread.lang || thread.lang === lang)
  const returnPrompt = !suppressRecall && thread
    ? threadMatchesLanguage
      ? buildReturnOpener(lang, id, thread.text)
      : ({ en: 'There is a thread from before. We can pick it up whenever you want.', ja: '前に残してくれた話、続きを聞かせて。', ko: '전에 남겨 둔 이야기, 괜찮다면 이어서 들려줘요.', zh: '之前留下的话，如果愿意，我们可以接着说。' }[lang])
    : ''
  const returnCopy = {
    en: 'Next time, we can start from this exact feeling.',
    ja: '次に会ったら、この気持ちの続きから始めよう。',
    ko: '다음에 만나면 이 마음에서 이어서 시작해요.',
    zh: '下次回来，我们可以从这份心情接着说。',
  }[lang]
  const phaseCopy = tracking ? `${bondPhaseText(lang, id, phase)} · ${bond.days.length} ${bt.days}` : bt.off
  if (!active) return null
  return (
    <>
      <div className="actions" data-expression={alternate ? 'alternate' : 'base'}>
        <button type="button" onClick={() => setPanel('book')}>
          <BookOpen />
          {a.book}
          {entries.length > 0 && <i />}
        </button>
        <button type="button" onClick={() => edit()} data-due={due || undefined}>
          <BookHeart />
          {due ? checkIn.due : note ? checkIn.upcoming : t.note}
        </button>
        <button type="button" onClick={() => { trackProductEvent('chat_completed', { language: lang, person: id, messages: lines.length }); setPanel('end') }}>
          <Moon />
          {t.end}
        </button>
      </div>
      {quiet && <div className="listenStatus" role="status">{checkIn.quiet}</div>}
      {tracking && <div className="relationship-strip" role="status">
        <strong>{bondPhaseText(lang, id, phase)}</strong>
        <small>{bond.days.length} {bt.days} · {bond.moments} {bt.moments} · {bond.returns} {bt.returns}</small>
      </div>}
      <div className="feed" ref={feed} aria-live="polite">
        {ended ? (
          <div className="hello">
            <Moon />
            <h2>{t.done}</h2>
            <button type="button" onClick={() => setEnded(false)}>{t.again}</button>
          </div>
        ) : !lines.length ? (
          <div className="hello">
            <h2>
              {prefs.name.trim() && prefs.name.trim() + (lang === 'ko' || lang === 'en' ? ', ' : '、')}
              {welcome}
            </h2>
            <p>
              {prefs.quiet
                ? { en: 'I’m listening. Take your time.', ja: '今日は、ゆっくり聞くよ。', ko: '오늘은 천천히 들을게요.', zh: '今天我慢慢听。' }[
                    lang
                  ]
                : dailyGreeting || returnPrompt || (phase
                  ? greeting(lang, id, phase)
                  : t.intro)}
            </p>
            {(entries.length > 0 || tracking) && (
              <button type="button" className="returning" onClick={() => setPanel('book')}>
                <BookHeart />
                {tracking && `${bondPhaseText(lang, id, phase)} · `}{a.book} {entries.filter(entry => !entry.muted).length}
              </button>
            )}
            <p className="relationship-next-step">{milestoneNextText(lang, id, nextMilestone)}</p>
            {thread && !suppressRecall && (
              <button type="button" className="thread" onClick={() => continueThread(thread)}>
                <BookHeart />
                {bt.continue} · {thread.date}
                <ArrowRight />
              </button>
            )}
            {savedConversation && <button type="button" className="thread" onClick={() => {
              setLines(savedConversation.lines)
              setSince(0)
              setSuppressRecall(false)
            }}><BookHeart />{ct.resume}<ArrowRight /></button>}
            <button type="button" className="moment" onClick={() => setLines([{ role: 'assistant', content: opening }])}>
              <Moon />
              {title}
              <ArrowRight />
            </button>
            <div className="scenarioIdeas"><small>{ct.scenarios}</small><div className="ideas">
              {scenarios[lang][id].map((text) => <button type="button" key={text} onClick={() => send(text)}>{text}</button>)}
            </div></div>
            <div className="ideas">
              {t.ideas.map((s) => (
                <button type="button" key={s} onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          lines.map((line, i) => (
            <div key={messageKey(line)} className={line.role}>
              {line.role === 'assistant' && <span className="avatar" />}
              <div>
                <p>{line.content}</p>
                {line.role === 'user' && i >= since && i === lines.length - 2 &&
                  !pending && lines.at(-1)?.role === 'assistant' && lines.at(-1)?.content !== t.crisis &&
                  !quiet && !boundary(line.content) && (
                    <div className="messageFollowUp">
                      {suggestsMemory(line.content) && !entries.some((entry) => entry.kind === 'fact' && entry.text === line.content.trim()) && (
                        <button type="button" className="memorySuggestion" onClick={() => {
                          setDraft(line.content.slice(0, 160))
                          setEditing('')
                          setPanel('fact')
                        }}><BookmarkPlus size={14} />{a.keep}</button>
                      )}
                      {!note && <button type="button" className="memorySuggestion" onClick={() => edit(line.content)}><Bookmark size={14} />{t.pin}</button>}
                    </div>
                  )}
                <details key={i === lines.length - 1 ? 'latest' : 'older'} open={i === lines.length - 1}>
                  <summary aria-label={{ en: 'Message actions', ja: 'メッセージの操作', ko: '메시지 메뉴', zh: '消息操作' }[lang]}>
                    ···
                  </summary>
                  {line.role === 'user' ? (
                    <div className="tools">
                      <button type="button"
                        className="pin"
                        onClick={() => {
                          setDraft(line.content.slice(0, 160))
                          setEditing('')
                          setPanel('fact')
                        }}
                      >
                        <BookmarkPlus />
                        {a.keep}
                      </button>
                      <button type="button" className="pin" onClick={() => edit(line.content)}>
                        <Bookmark />
                        {t.pin}
                      </button>
                    </div>
                  ) : (
                    (!pending || i !== lines.length - 1) && (
                      <div className="tools">
                        <Voice id={id} lang={lang} text={line.content} mood={voiceMood(line.content, lines[i - 1]?.role === 'user' ? lines[i - 1].content : '')} />
                        {i === lines.length - 1 &&
                          i > since &&
                          !boundary(lines[i - 1]?.content ?? '') &&
                          !cue(lang, id, lines.slice(since, i)) &&
                          lines[i - 1]?.role === 'user' &&
                          line.content !== t.crisis &&
                          !remembered(lang, lines[i - 1].content, []) && (
                            <button type="button"
                              className="pin"
                              onClick={() => send(lines[i - 1].content, true, lines.slice(0, i))}
                            >
                              <RefreshCw />
                              {a.again}
                            </button>
                          )}
                      </div>
                    )
                  )}
                </details>
              </div>
            </div>
          ))
        )}
        {!pending && !tracking && !trackingPromptDismissed && lines.filter((line) => line.role === 'user').length >= 2 && (
          <aside className="relationship-optin">
            <strong>{lang === 'ja' ? 'ふたりの時間を残す？' : lang === 'ko' ? '우리의 시간을 남겨 둘까요?' : lang === 'en' ? 'Keep the thread between you?' : '要不要把这段关系留下来？'}</strong>
            <p>{lang === 'ja' ? '相手ごとに、会った日・会話の回数・節目だけを保存します。本文は保存しません。' : lang === 'ko' ? '상대별로 만난 날, 대화 횟수와 관계의 장면만 저장해요. 대화 원문은 저장하지 않아요.' : lang === 'en' ? 'We save the nights you returned, conversation count, and shared milestones per companion. Chat text stays out of this record.' : '只按角色记录回来过的日期、互动次数和关系节点，不保存聊天原文。'}</p>
            <div>
              <button type="button" onClick={() => {
                localStorage.setItem(bondKey + '.on', '1')
                localStorage.removeItem(bondKey + '.off')
                clearRelationshipPrompt(id)
                setTracking(true)
                encounter('visit', mode)
                setTrackingPromptDismissed(true)
              }}>{lang === 'ja' ? '残す' : lang === 'ko' ? '남길게요' : lang === 'en' ? 'Keep our progress' : '开启相处记录'}</button>
              <button type="button" className="quiet" onClick={() => {
                localStorage.setItem(relationshipPromptKey(id), '1')
                setTrackingPromptDismissed(true)
              }}>{lang === 'ja' ? '今はしない' : lang === 'ko' ? '지금은 괜찮아요' : lang === 'en' ? 'Maybe later' : '暂时不用'}</button>
            </div>
          </aside>
        )}
        {pending && (
          <small>
            {t.name} · {labels[lang].typing}
          </small>
        )}
        {failed && (
          <button type="button" onClick={() => send(lines[lines.length - 1].content, true)}>
            {t.error} {t.retry}
          </button>
        )}
      </div>
      {!ended && (
        <footer>
          <div className="modes">
            {t.modes.map((s, i) => {
              const Icon = [Headphones, Heart, Lightbulb][i]
              return (
                <button type="button"
                  key={s}
                  disabled={i === 1 && (prefs.friend || friendOnly)}
                  aria-pressed={mode === i}
                  onClick={() => { setMode(i); if (i !== 0) setQuiet(false) }}
                >
                  <Icon />
                  {s}
                </button>
              )
            })}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(text)
            }}
          >
            <textarea
              rows={2}
              maxLength={450}
              placeholder={t.placeholder}
              aria-label={t.placeholder}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  send(text)
                }
              }}
            />
            <Dictate lang={lang} append={(s) => setText((old) => (old + s).slice(0, 450))} />
            <button type="submit" aria-label={t.send} disabled={!text.trim() || pending}>
              <Send />
            </button>
          </form>
          <small>
            {lines.slice(since).some((line) => line.role === 'user') && lines.at(-1)?.role === 'assistant' && !pending && !failed && <><button type="button" className="feedback" onClick={() => setPanel('book')}>{ct.title}</button> ·{' '}</>}
            {t.local} ·{' '}
            <button type="button" className="feedback" onClick={() => setPanel('trial')}>
              {a.feedback}
            </button>
          </small>
        </footer>
      )}
      <dialog ref={dialog} onCancel={closePanel}>
        <button type="button" className="close" aria-label={t.close} onClick={closePanel}>
          <X />
        </button>
        <h3>
          {
            {
              end: t.end,
              preview: t.preview,
              note: t.note,
              due: t.note,
              book: a.book,
              fact: a.keep,
              letter: a.letter,
              membership: membershipCopy.title,
              trial: a.feedback,
              '': '',
            }[panel]
          }
        </h3>
        {panel === 'trial' && <Trial id={id} lang={lang} />}
        {panel === 'fact' && (
          <>
            <small>{a.hint}</small>
            <textarea
              className="fact"
              aria-label={a.keep}
              maxLength={160}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            {normalizedDraft && normalizedDraft !== draft.trim() && (
              <article className="memory-preview">
                <small>{{ en: 'Saved as', ja: '保存される内容', ko: '저장될 내용', zh: '将保存为' }[lang]}</small>
                <p>{normalizedDraft}</p>
                <button type="button" onClick={() => setDraft(normalizedDraft)}>{{ en: 'Use this version', ja: 'この内容にする', ko: '이 내용으로 저장', zh: '使用这个版本' }[lang]}</button>
              </article>
            )}
            {similar && (
              <article>
                <small>{bt.replace}</small>
                <p>{similar.text}</p>
                <button type="button" className="main" onClick={() => storeEntry('fact', draft, similar.id)}>
                  {bt.change}
                </button>
              </article>
            )}
            <button type="button"
              className={similar ? '' : 'main'}
              disabled={!normalizedDraft}
              onClick={() => storeEntry('fact', normalizedDraft)}
            >
              {similar ? bt.more : a.save}
            </button>
          </>
        )}
        {panel === 'book' && (
          <>
            <VoiceSettings lang={lang} />
            <p>
              {t.name}{tracking && ` · ${bondPhaseText(lang, id, phase)}`}
            </p>
            <details className="bond conversationArchive" open={!!savedConversation}>
              <summary>{ct.title}</summary>
              <small>{ct.description}</small>
              <label className="conversation-auto-save">
                <input type="checkbox" checked={autoSaveConversation} onChange={(event) => {
                  setConversationAutoSave(lang, id, event.target.checked)
                  setAutoSaveConversation(event.target.checked)
                }} />
                <span><strong>{ct.auto}</strong><small>{ct.autoDetail}</small></span>
              </label>
              {savedConversation && <article><small>{ct.saved} · {new Date(savedConversation.savedAt).toLocaleDateString(lang === 'zh' ? 'zh-CN' : lang)}</small><p>{savedConversation.lines.filter((line) => line.role === 'user').at(-1)?.content}</p>
              <button type="button" onClick={() => { if (window.confirm(ct.confirm)) { clearConversation(lang, id); setSavedConversation(null) } }}>{ct.remove}</button></article>}
              <button type="button" disabled={pending || failed || !lines.slice(since).some((line) => line.role === 'user') || lines.at(-1)?.role !== 'assistant'} onClick={() => {
                try { setSavedConversation(saveConversation(lang, id, lines.slice(since))); trackProductEvent('conversation_saved', { language: lang, person: id }); setSaveError(false) }
                catch { setSaveError(true) }
              }}><BookmarkPlus />{ct.save}</button>
              {saveError && <small role="alert">{ct.error}</small>}
            </details>
            <details className="bond preferences">
              <summary>{bt.settings}</summary>
              <small>{bt.hintName}</small>
              <label>
                {bt.name}
                <input
                  maxLength={18}
                  value={prefs.name}
                  onChange={(e) => changePrefs({ ...prefs, name: e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={prefs.friend}
                  onChange={(e) => changePrefs({ ...prefs, friend: e.target.checked })}
                />
                {bt.friend}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={prefs.quiet}
                  onChange={(e) => changePrefs({ ...prefs, quiet: e.target.checked })}
                />
                {bt.quiet}
              </label>
            </details>
            <details className="bond" open={tracking}>
              <summary>{tracking ? bt.days + ' · ' + bond.days.length : bt.on}</summary>
              <small>
                {bt.days} {bond.days.length}　{bt.moments} {bond.moments}　{bt.returns} {bond.returns}
              </small>
              <small>{bt.hint}</small>
              <button type="button"
                onClick={() => {
                  if (tracking) {
                    localStorage.setItem(bondKey + '.off', '1')
                    setMode(0)
                  } else {
                    localStorage.setItem(bondKey + '.on', '1')
                    localStorage.removeItem(bondKey + '.off')
                  }
                  setTracking(!tracking)
                }}
              >
                {tracking ? bt.off : bt.on}
              </button>
              <button type="button"
                onClick={() => {
                  if (confirm(bt.clear + '?')) {
                    if (tracking) localStorage.setItem(bondKey + '.on', '1')
                    localStorage.removeItem(bondKey)
                    clearRelationshipPrompt(id)
                    setTrackingPromptDismissed(false)
                    setBond(readBond(bondKey))
                    setMode(0)
                  }
                }}
              >
                {bt.clear}
              </button>
            </details>
            <small>{a.hint}</small>
            <button type="button"
              className="main"
              onClick={() => {
                setDraft('')
                setEditing('')
                setPanel('fact')
              }}
            >
              <BookmarkPlus />
              {a.keep}
            </button>
            {!entries.length && <p>{a.empty}</p>}
            {entries.map((entry) => (
              <article key={entry.id}>
                <small>
                  {entry.date} · {entry.kind === 'letter' ? a.letter : a.keep}
                </small>
                <p>{entry.text}</p>
                <div className="tools">
                  {entry.kind === 'fact' ? (
                    <button type="button"
                      onClick={() => {
                        setDraft(entry.text)
                        setEditing(entry.id)
                        setPanel('fact')
                      }}
                    >
                      {a.edit}
                    </button>
                  ) : (
                    !entry.muted && <Voice uiLang={lang} lang={letterLanguage(entry, lang)} id={id} text={entry.text} mood="night" />
                  )}
                  <button type="button"
                    onClick={() => {
                      if (confirm(a.del + '?')) {
                        forgetContext()
                        update(loadEntries().filter((e) => e.id !== entry.id))
                      }
                    }}
                  >
                    {a.del}
                  </button>
                  {entry.kind === 'fact' && (
                    <button type="button"
                      onClick={() => {
                        forgetContext()
                        update(loadEntries().map((e) => (e.id === entry.id ? { ...e, muted: !e.muted } : e)))
                      }}
                    >
                      {entry.muted ? bt.resume : bt.pause}
                    </button>
                  )}
                </div>
                {entry.kind === 'fact' && !entry.muted && (
                  <button type="button" disabled={pending} onClick={() => continueThread(entry)}>
                    {bt.continue}
                  </button>
                )}
              </article>
            ))}
            {entries.length > 0 && (
              <button type="button"
                onClick={() => {
                  if (confirm(a.discard)) {
                    forgetContext()
                    update([])
                  }
                }}
              >
                {a.del} · {a.book}
              </button>
            )}
          </>
        )}
        {panel === 'letter' && (
          <>
            <article className="paper">
              <small>
                {today()} · {t.name}
              </small>
              <p>{letter || (writing ? a.writing : '')}</p>
            </article>
            {letterError ? (
              <button type="button" onClick={writeLetter}>{t.retry}</button>
            ) : (
              !writing && (
                <>
                  <Voice lang={lang} id={id} text={letter} mood="night" />
                  <button type="button" className="main" onClick={() => storeEntry('letter', letter)}>
                    {a.collect}
                  </button>
                  <button type="button"
                    onClick={() => {
                      reset()
                      setEnded(true)
                    }}
                  >
                    {t.clear}
                  </button>
                </>
              )
            )}
          </>
        )}
        {panel === 'membership' && (
          <>
            <article className="membership-gate">
              <small>{membershipCopy.title}</small>
              <p>{membershipCopy.body}</p>
            </article>
            <a className="main" href={roomHref('/plans', lang)} target="_blank" rel="noopener" onClick={() => trackProductEvent('membership_gate_opened', { language: lang, person: id })}>{membershipCopy.action}<ArrowRight /></a>
            <a href={roomHref('/memories', lang)} target="_blank" rel="noopener">{a.book}</a>
            <button type="button" onClick={() => {
              if (limited === 'fact') setPanel('fact')
              else if (letter) setPanel('letter')
              else void writeLetter()
            }}>{membershipCopy.retry}</button>
            <button type="button" onClick={closePanel}>{membershipCopy.later}</button>
          </>
        )}
        {panel === 'note' && (
          <>
            <p>{checkIn.hint}</p>
            <input
              maxLength={80}
              value={topic}
              placeholder={t.topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <button type="button" className="main" disabled={!topic.trim() || topic.trim() === note?.text} onClick={save}>
              {note ? checkIn.replace : t.save}
            </button>
            {noteError && <p role="alert">{checkIn.failed}</p>}
            {note && (
              <>
                <button type="button" onClick={() => setPanel('preview')}>{t.preview}</button>
                <button type="button" onClick={() => resolveCheckIn(false)}>{t.remove}</button>
              </>
            )}
          </>
        )}
        {panel === 'end' && (
            !lastUser ? (
              <>
                <p>{{ en: 'Tell me a little about your day first, then I can write you a letter for tonight.', ja: '今日のことを少し話してから、今夜の手紙を受け取れます。', ko: '오늘 이야기를 조금 나눈 뒤, 오늘 밤의 편지를 받을 수 있어요.', zh: '先分享一点今天的故事，再收下只属于今晚的来信。' }[lang]}</p>
                <button type="button" className="main" onClick={closePanel}>{a.try}</button>
              </>
            ) : (
              <>
                <p>{a.end}</p>
                <article className="chat-end-summary">
                  <small>{lang === 'ja' ? '今夜、残った一行' : lang === 'ko' ? '오늘 밤 남은 한 줄' : lang === 'en' ? 'One line from tonight' : '今晚留下的一句话'}</small>
                  <p>{returnPrompt || lastUser}</p>
                  <span>{returnCopy}</span>
                  <strong>{phaseCopy}</strong>
                </article>
                {lines.length > since && !lines.some((l) => l.content === t.crisis) && (
                  <button type="button" disabled={pending} onClick={writeLetter}>
                    <Mail />
                    {a.write}
                  </button>
                )}
                <button type="button"
                  className="main"
                  onClick={() => {
                    reset()
                    setEnded(true)
                  }}
                >
                  {t.clear}
                </button>
                <div className="after-chat-links">
                  <a href={roomHref('/daily', lang)}>{{ en: 'Leave one feeling for tomorrow', ja: '明日のために、今日の気持ちを残す', ko: '내일을 위해 오늘의 감정을 남기기', zh: '为明天留下一种心情' }[lang]}</a>
                  <a href={roomHref('/relationship', lang)}>{{ en: 'See how your relationship is growing', ja: 'ふたりの関係の続きを見る', ko: '우리 관계의 성장을 보기', zh: '看看你们的关系走到哪一步' }[lang]}</a>
                  {readMembership().status === 'free' && <a className="soft-link" href={roomHref('/plans', lang)}>{{ en: 'See what deeper companionship includes', ja: 'もう少し深い会員体験を見る', ko: '더 깊은 멤버십을 보기', zh: '看看更深的陪伴体验' }[lang]}</a>}
                </div>
              </>
            )
        )}
        {(panel === 'due' || panel === 'preview') && note && (
          <>
            <p>
              {panel === 'due' && (
                <>
                  「{note.text}」<br />
                </>
              )}
              {panel === 'preview' ? checkInReply(lang, id, note.text) : t.ask}
            </p>
            <button type="button"
              className="main"
              disabled={pending}
              onClick={() => {
                if (panel === 'preview') {
                  closePanel()
                  return
                }
                if (!resolveCheckIn(true)) return
                setEnded(false)
                setFailed(false)
                setLines((current) => [...current, { role: 'assistant', content: checkInReply(lang, id, note.text) }])
                record(lang, id, 'accepted')
                encounter('return')
              }}
            >
              {panel === 'preview' ? t.close : t.yes}
            </button>
            <button type="button"
              onClick={() => {
                if (panel === 'preview') setPanel('note')
                else if (resolveCheckIn(true)) record(lang, id, 'skipped')
              }}
            >
              {panel === 'preview' ? t.back : checkIn.skip}
            </button>
          </>
        )}
      </dialog>
    </>
  )
}
