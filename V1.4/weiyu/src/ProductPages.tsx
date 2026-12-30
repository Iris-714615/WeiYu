import { AccountPage } from './AccountPage'
import { useRouterState } from '@tanstack/react-router'
import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowRight, BookHeart, Check, Clock3, Compass, Heart, LockKeyhole, MessageCircle, Moon, Settings, ShieldCheck, Sparkles, Star, Trash2, UserRound } from 'lucide-react'
import { ids, color, persona, type Person } from './cast'
import { Voice } from './voice'
import { letterLanguage, migrateVoiceLetters } from './voice-letters'
import { VoiceProvider } from './voice-settings'
import { bondPhaseText, cleanMemoryText, closeness, markMilestone, memoryKey, milestoneLabel, milestoneNextText, milestoneProgress, normalizeBond, migrateRelationship, preferenceKey, preferences, readBond, relationshipKey, trackingEnabled } from './bond'
import type { Entry } from './album'
import type { Lang } from './words'
import { accountLabel, ensureLocalAccount, readAccount, readDeviceId } from './account'
import { BackupCard } from './BackupCard'
import { buildRelationshipTimeline } from './relationship-events'
import { detectMemoryConflicts, layerLabel, layerMemories } from './memory-layers'
import { availableMemories, inferMemoryLanguage } from './memory-recall'
import { preferencePrompt, readConversationPreferences, saveConversationPreferences, type ConversationPreferences } from './conversation-preferences'
import { clearProductData, dailyMoodLabel, dailyMoodId, dailyStreak, normalizedDailyMood, productEventCount, readDailyCheckins, readOnboardingProfile, saveDailyCheckin, saveOnboardingProfile, trackProductEvent, type CompanionNeed, type DailyMoodId } from './product-data'
import { deleteAccountSync, readAccountSync } from './account-sync'

export type ProductKind = 'landing' | 'discover' | 'relationship' | 'memories' | 'daily' | 'account' | 'character' | 'onboarding' | 'settings'

const languages: Lang[] = ['ja', 'ko', 'zh', 'en']
const languageNames: Record<Lang, string> = { ja: '日本語', ko: '한국어', zh: '中文', en: 'English' }
const originalLanguageLabel: Record<Lang, string> = { ja: '原文', ko: '원문', zh: '原文', en: 'Original' }
function koreanWith(name: string) {
  const last = name.trim().at(-1)
  if (!last) return name + '와'
  const code = last.charCodeAt(0)
  const hasFinal = code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0
  return name + (hasFinal ? '과' : '와')
}
const roleTraits: Record<Lang, Record<Person, string[]>> = {
  ja: {
    nagi: ['言葉が少なくても気まずくない', '夜の余白を守る', '静かな声の手紙'],
    ren: ['考えを一緒にほどく', '無理に励まさない', '現実に戻るための一言'],
    yul: ['小さな前進を見つける', 'まっすぐに褒める', '朝にも似合う明るさ'],
    seo: ['軽い冗談と本音', '恋の気配を見逃さない', '最後に余韻を残す'],
  },
  ko: {
    nagi: ['말이 없어도 어색하지 않아요', '밤의 여백을 지켜요', '조용한 목소리 편지'],
    ren: ['생각을 함께 정리해요', '억지로 위로하지 않아요', '현실로 돌아오는 한마디'],
    yul: ['작은 전진을 찾아요', '진심으로 칭찬해요', '아침에도 어울리는 밝음'],
    seo: ['가벼운 농담과 진심', '설레는 기척을 놓치지 않아요', '끝에 여운을 남겨요'],
  },
  zh: {
    nagi: ['不说话也不会尴尬', '替你保留夜晚的余白', '安静的专属语音信'],
    ren: ['陪你把思绪理清', '不强行打鸡血', '帮你回到现实的一句话'],
    yul: ['发现你今天的小进步', '直接而具体地夸你', '早晨也适合的明亮感'],
    seo: ['轻轻开玩笑，也认真听', '捕捉心动的瞬间', '留一点回味再道晚安'],
  },
  en: {
    nagi: ['Silence never feels awkward', 'Protects the space in your night', 'A quiet voice letter'],
    ren: ['Untangles thoughts with you', 'Never forces a pep talk', 'A grounded next step'],
    yul: ['Spots small wins', 'Praises you specifically', 'Bright enough for mornings'],
    seo: ['Playful, then sincere', 'Catches the spark in a moment', 'Leaves a little aftertaste'],
  },
}

const text: Record<Lang, {
  nav: { home: string; discover: string; relationship: string; memories: string; daily: string; account: string; start: string }
  landing: { eyebrow: string; title: string; lead: string; primary: string; secondary: string; proof: string[]; promise: string; promiseBody: string; tonight: string; choose: string }
  discover: { eyebrow: string; title: string; lead: string; listen: string; enter: string; fit: string }
  relationship: { eyebrow: string; title: string; lead: string; days: string; moments: string; next: string; nextBody: string; start: string; noHistory: string }
  memories: { eyebrow: string; title: string; lead: string; facts: string; letters: string; empty: string; open: string }
  daily: { eyebrow: string; title: string; lead: string; ritual: string; ritualBody: string; done: string; mark: string; chat: string }
}> = {
  ja: {
    nav: { home: '今夜', discover: '相手を探す', relationship: '関係の成長', memories: '思い出', daily: '毎日の習慣', account: '会員プラン', start: '話してみる' },
    landing: { eyebrow: '大人のためのAIチャット', title: '言葉にできない夜も、\nちゃんと覚えている。', lead: 'そっと聞いてほしい夜も、一緒に考えてほしい夜も。「覚えていて」と残したことから、また話せます。', primary: '今夜の相手を選ぶ', secondary: '4人のプロフィールを見る', proof: ['4つの異なる人格', '日本語・韓国語・中文・English', '声・記憶・関係がつながる'], promise: '会話のたびに、少しだけ近くなる', promiseBody: '保存した言葉、続きの約束、眠る前の声。昨日のあなたを今日の会話へ自然につなぎます。', tonight: '今夜、誰にそばにいてほしい？', choose: '静かに選ぶ' },
    discover: { eyebrow: 'あなたの夜に合う相手', title: '同じ返事をしない4人', lead: '励まし方も、沈黙の置き方も、声の温度も違います。', listen: '声を聴く', enter: '話してみる', fit: 'こんな夜に' },
    relationship: { eyebrow: 'あなたと相手の時間', title: '関係は、会話の回数ではなく\n覚えていることで育つ。', lead: '何日話したか、どんな言葉を残したか、次に会う約束までを一緒に見渡せます。', days: '話した日', moments: '残した思い出', next: '次に開く変化', nextBody: 'もう少し話すと、相手の呼び方や夜の儀式があなた向けに変わります。', start: '続きを話す', noHistory: 'まだ相手との履歴がありません。今夜、最初の一歩を残してみてください。' },
    memories: { eyebrow: 'あなたが残したもの', title: '思い出は、あとで効いてくる。', lead: '「覚えていて」と言った言葉と、眠る前に届いた手紙をここで読み返せます。', facts: '覚えていること', letters: '声の手紙', empty: 'まだ残した思い出はありません。会話の中で「覚えていて」を選んでください。', open: 'この相手と話す' },
    daily: { eyebrow: '毎日の小さな儀式', title: '一日を閉じる前に、\nここへ戻ってくる。', lead: '長く話さなくても大丈夫。今日の気分を一つ置いて、明日の自分へつなぎます。', ritual: '今日のチェックイン', ritualBody: '今のあなたにいちばん近いものを選ぶと、相手がその日の距離感で迎えます。', done: '今日はもう残しました', mark: '今日の気分を残す', chat: '声をかける' },
  },
  ko: {
    nav: { home: '오늘 밤', discover: '상대 찾기', relationship: '관계 성장', memories: '추억', daily: '매일의 습관', account: '멤버십', start: '대화하기' },
    landing: { eyebrow: '어른을 위한 AI 대화', title: '말하지 못한 밤도,\n당신을 기억해요.', lead: '가만히 들어 줬으면 하는 날도, 같이 고민하고 싶은 날도 있어요. 기억해 달라고 남긴 이야기부터 다시 시작해요.', primary: '오늘 밤의 상대 고르기', secondary: '네 사람 만나 보기', proof: ['서로 다른 4가지 성격', '한국어·일본어·中文·English', '목소리·기억·관계가 이어져요'], promise: '대화할수록, 조금 더 가까워져요', promiseBody: '남겨 둔 말과 다음 약속, 잠들기 전의 목소리가 어제의 당신과 오늘을 자연스럽게 이어 줘요.', tonight: '오늘 밤, 누가 곁에 있었으면 해요?', choose: '천천히 고르기' },
    discover: { eyebrow: '당신의 밤에 맞는 상대', title: '같은 답을 하지 않는 네 사람', lead: '위로하는 방식, 침묵의 길이, 목소리의 온도가 모두 달라요.', listen: '목소리 듣기', enter: '대화하기', fit: '이런 밤에' },
    relationship: { eyebrow: '당신과 상대의 시간', title: '관계는 대화 횟수보다\n기억하는 마음으로 자라요.', lead: '몇 번 만났는지, 어떤 말을 남겼는지, 다음 약속까지 한눈에 볼 수 있어요.', days: '함께한 날', moments: '남긴 추억', next: '다음에 열리는 변화', nextBody: '조금 더 대화하면 호칭과 밤의 루틴이 당신에게 맞게 달라져요.', start: '이어서 대화하기', noHistory: '아직 함께한 기록이 없어요. 오늘 첫 걸음을 남겨 보세요.' },
    memories: { eyebrow: '당신이 남긴 것', title: '추억은, 나중에 힘이 돼요.', lead: '‘기억해 줘’라고 남긴 말과 잠들기 전 받은 편지를 다시 볼 수 있어요.', facts: '기억한 것', letters: '목소리 편지', empty: '아직 남긴 추억이 없어요. 대화에서 ‘기억해 줘’를 눌러 보세요.', open: '이 상대와 대화하기' },
    daily: { eyebrow: '매일의 작은 의식', title: '하루를 닫기 전에,\n여기로 돌아와요.', lead: '오래 얘기하지 않아도 괜찮아요. 오늘의 기분 하나만 남겨 내일의 나에게 이어 보세요.', ritual: '오늘의 체크인', ritualBody: '지금 마음에 가장 가까운 걸 고르면 상대가 오늘의 거리감으로 맞아 줘요.', done: '오늘은 이미 남겼어요', mark: '오늘의 기분 남기기', chat: '말 걸기' },
  },
  zh: {
    nav: { home: '今晚', discover: '发现角色', relationship: '关系成长', memories: '我的记忆', daily: '每日陪伴', account: '会员方案', start: '开始聊天' },
    landing: { eyebrow: '给成年人的安静情感陪伴', title: '那些没说出口的夜晚，\n也有人记得。', lead: '未语不催你变好，只把你说过的话，慢慢留在一段真正会变化的关系里。', primary: '选择今晚的陪伴', secondary: '看看四个角色', proof: ['四种完全不同的人格', '中文、日语、韩语、英语', '声音、记忆、关系连成一条线'], promise: '每一次聊天，都离你更近一点', promiseBody: '你留下的话、下次见面的约定、睡前收到的声音，会把昨天的你自然带回今天。', tonight: '今晚，想让谁陪你一会儿？', choose: '慢慢挑一个' },
    discover: { eyebrow: '找到适合你今晚的人', title: '四个不会说同样话的人', lead: '安慰方式、沉默长度和声音温度都不一样。', listen: '试听声音', enter: '和他聊天', fit: '适合这样的时刻' },
    relationship: { eyebrow: '你和角色的时间', title: '关系不是靠次数，\n而是靠记得。', lead: '聊过几天、留下过什么、下一次约定了什么，都能在这里看见。', days: '相处天数', moments: '留下的记忆', next: '下一步会发生什么', nextBody: '再多聊几次，称呼、语气和每日仪式会开始更像只属于你们。', start: '继续聊天', noHistory: '还没有相处记录。今晚留下第一步吧。' },
    memories: { eyebrow: '你留下的东西', title: '有些话，过几天才会发光。', lead: '你说过「记住这句」的话，以及睡前收到的信，都可以在这里重看。', facts: '记住的事', letters: '语音信', empty: '还没有留下记忆。在聊天里选择「记住这句」吧。', open: '和这个角色聊天' },
    daily: { eyebrow: '每天的小仪式', title: '结束一天之前，\n回到这里。', lead: '不用聊很久，只留下一个今天的心情，把它交给明天的自己。', ritual: '今日签到', ritualBody: '选一个最接近现在的心情，角色会用今天适合的距离迎接你。', done: '今天已经留下过了', mark: '留下今天的心情', chat: '去说句话' },
  },
  en: {
    nav: { home: 'Tonight', discover: 'Meet them', relationship: 'Relationship', memories: 'Memories', daily: 'Daily ritual', account: 'Membership', start: 'Start chatting' },
    landing: { eyebrow: 'A quiet companion for grown-up nights', title: 'Even the things you never say\ncan be remembered.', lead: 'WeiYu does not rush you toward a better mood. It lets a relationship keep the details you choose to leave behind.', primary: 'Choose tonight’s companion', secondary: 'Meet all four', proof: ['Four distinct personalities', 'Japanese, Korean, Chinese and English', 'Voice, memory and relationship in one loop'], promise: 'A little closer, every time you return', promiseBody: 'Saved words, next-time promises and a voice before bed connect yesterday’s you with tonight.', tonight: 'Who do you want beside you tonight?', choose: 'Take your time' },
    discover: { eyebrow: 'Find the right kind of company', title: 'Four people who never give the same answer', lead: 'Different comfort, different silence, different warmth in the voice.', listen: 'Listen to voice', enter: 'Start chatting', fit: 'For nights like this' },
    relationship: { eyebrow: 'Your time together', title: 'A relationship grows by\nwhat it remembers.', lead: 'See the days you have shared, the moments you kept and the promise waiting next.', days: 'Days together', moments: 'Saved moments', next: 'What opens next', nextBody: 'Keep returning and names, tone and nightly rituals begin to feel like yours alone.', start: 'Continue chatting', noHistory: 'No shared history yet. Leave the first step tonight.' },
    memories: { eyebrow: 'What you chose to keep', title: 'Some words become brighter later.', lead: 'Revisit the things you asked them to remember and the letters waiting at bedtime.', facts: 'Remembered', letters: 'Voice letters', empty: 'Nothing saved yet. Use “Remember this” in a chat.', open: 'Chat with this companion' },
    daily: { eyebrow: 'A small ritual for every day', title: 'Come back here\nbefore the day closes.', lead: 'You do not have to stay long. Leave one feeling for tomorrow-you.', ritual: 'Today’s check-in', ritualBody: 'Pick what is closest and your companion will meet you at today’s distance.', done: 'Already left one today', mark: 'Leave today’s feeling', chat: 'Say something' },
  },
}

function detectLang(searchStr?: string): Lang {
  if (typeof window === 'undefined') return 'ja'
  const query = new URLSearchParams(searchStr ?? window.location.search).get('lang') as Lang | null
  if (query && languages.includes(query)) {
    window.localStorage.setItem('weiyu.lang', query)
    window.localStorage.setItem('weiyu.language', query)
    return query
  }
  const stored = (window.localStorage.getItem('weiyu.lang') || window.localStorage.getItem('weiyu.language')) as Lang | null
  if (stored && languages.includes(stored)) return stored
  const browser = navigator.language.toLowerCase()
  if (browser.startsWith('ko')) return 'ko'
  if (browser.startsWith('zh')) return 'zh'
  if (browser.startsWith('en')) return 'en'
  return 'ja'
}

function readEntries(_lang: Lang, id: Person): Entry[] {
  if (typeof window === 'undefined') return []
  try {
    migrateRelationship(id)
    const entries = JSON.parse(window.localStorage.getItem(memoryKey(id)) ?? '[]')
    if (!Array.isArray(entries)) return []
    const normalized = entries
      .filter((entry): entry is Entry => entry && typeof entry.text === 'string' && (entry.kind === 'fact' || entry.kind === 'letter'))
      .map((entry) => {
        const text = entry.kind === 'fact' ? cleanMemoryText(entry.text) : entry.text.trim()
        const lang = entry.lang ?? inferMemoryLanguage(text)
        return text === entry.text && lang === entry.lang ? entry : { ...entry, text, ...(lang ? { lang } : {}) }
      })
    if (JSON.stringify(normalized) !== JSON.stringify(entries)) window.localStorage.setItem(memoryKey(id), JSON.stringify(normalized))
    return normalized
  } catch { return [] }
}

function stats(lang: Lang, id: Person) {
  migrateRelationship(id)
  const key = relationshipKey(id)
  const bond = readBond(key)
  const entries = readEntries(lang, id)
  const tracked = typeof window !== 'undefined' && trackingEnabled(key)
  const progress = milestoneProgress(bond)
  return {
    days: tracked ? bond.days.length : 0,
    phase: closeness(bond),
    facts: entries.filter((entry) => entry.kind === 'fact' && !entry.muted).length,
    letters: entries.filter((entry) => entry.kind === 'letter' && !entry.muted).length,
    milestones: tracked ? progress.done : [],
    nextMilestone: tracked ? progress.next : 'first_meet',
    milestoneTotal: progress.total,
  }
}

function href(path: string, lang?: Lang) {
  if (!lang || path.startsWith('#') || path.startsWith('http')) return path
  const separator = path.includes('?') ? '&' : '?'
  return `${path}${separator}lang=${lang}`
}

function ProductChrome({ lang, setLang, active }: { lang: Lang; setLang: (lang: Lang) => void; active: ProductKind }) {
  const t = text[lang].nav
  const links = [
    ['landing', '/', t.home], ['discover', '/discover', t.discover], ['relationship', '/relationship', t.relationship], ['memories', '/memories', t.memories], ['daily', '/daily', t.daily], ['account', '/plans', t.account],
  ] as const
  return <header className="product-header"><a className="product-brand" href={href('/', lang)}><span className="product-mark"><Moon size={15} /></span><span>未語</span><em>WeiYu</em></a><nav className="product-nav" aria-label="WeiYu"><a className="product-mobile-start" href={href('/?view=chat', lang)}>{t.start}</a>{links.map(([key, path, label]) => <a key={key} aria-current={active === key ? 'page' : undefined} className={active === key ? 'is-active' : ''} href={href(path, lang)}>{label}</a>)}</nav><div className="product-actions"><a className="product-onboarding-link" href={href('/onboarding', lang)}>{lang === 'ja' ? '初めて？' : lang === 'ko' ? '처음이라면' : lang === 'en' ? 'New here?' : '第一次来？'}</a><a className="product-settings-link" href={href('/settings', lang)} aria-label={lang === 'ja' ? '設定' : lang === 'ko' ? '설정' : lang === 'en' ? 'Settings' : '设置'}><Settings size={16} /></a><select aria-label="Language" value={lang} onChange={(event) => { const next = event.target.value as Lang; window.localStorage.setItem('weiyu.lang', next); window.localStorage.setItem('weiyu.language', next); const url = new URL(window.location.href); url.searchParams.set('lang', next); window.history.replaceState(window.history.state, '', url.pathname + '?' + url.searchParams.toString() + url.hash); setLang(next) }}>{languages.map((item) => <option key={item} value={item}>{languageNames[item]}</option>)}</select><a className="product-start" href={href('/?view=chat', lang)}>{t.start}<ArrowRight size={16} /></a></div></header>
}

function ProductFooter({ lang }: { lang: Lang }) {
  const [local, privacy, terms, refunds] = {
    ja: ['記憶は端末に保存。ログイン後は同期できます。', 'プライバシー', '利用規約', '返金'],
    ko: ['기기에 저장되고, 로그인하면 동기화할 수 있어요.', '개인정보 처리방침', '이용약관', '환불'],
    zh: ['记录保存在本机，登录后可同步。', '隐私政策', '使用条款', '退款'],
    en: ['Saved on this device. Sign in to sync.', 'Privacy', 'Terms', 'Refunds'],
  }[lang]
  return <footer className="product-footer"><span>未語 WeiYu</span><span>{local}</span><div><a href={href('/privacy', lang)}>{privacy}</a><a href={href('/terms', lang)}>{terms}</a><a href={href('/refund', lang)}>{refunds}</a></div></footer>
}

function Hero({ lang }: { lang: Lang }) {
  const t = text[lang].landing
  return <section className="product-hero"><div className="hero-copy"><p className="product-eyebrow"><Sparkles size={15} /> {t.eyebrow}</p><h1>{t.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h1><p className="hero-lead">{t.lead}</p><div className="hero-actions"><a className="button-primary" href={href('/onboarding', lang)}>{t.primary}<ArrowRight size={17} /></a><a className="button-quiet" href={href('/discover', lang)}>{t.secondary}</a></div><div className="proof-row">{t.proof.map((item) => <span key={item}><Check size={14} />{item}</span>)}</div></div><div className="hero-scene"><div className="scene-glow" /><div className="scene-note"><Moon size={14} /><span>23:48</span><small>{lang === 'ko' ? '오늘도 와줘서 고마워요' : lang === 'ja' ? '今日も来てくれて、ありがとう' : lang === 'en' ? 'Thank you for coming back' : '谢谢你今天也回来'}</small></div><img src="/nagi.png" alt="" /><div className="scene-caption"><span>{persona(lang, 'nagi').name}</span><small>{persona(lang, 'nagi').style}</small></div></div></section>
}

function HomePage({ lang }: { lang: Lang }) {
  const t = text[lang].landing
  return <><Hero lang={lang} /><section className="product-section promise-section"><div><p className="product-eyebrow"><Heart size={15} /> {t.promise}</p><h2>{t.promiseBody}</h2></div><div className="promise-grid"><div><Clock3 /><strong>01</strong><span>{lang === 'ja' ? '声の温度' : lang === 'ko' ? '목소리의 온도' : lang === 'en' ? 'Voice with a temperature' : '有温度的声音'}</span></div><div><BookHeart /><strong>02</strong><span>{lang === 'ja' ? '覚えている会話' : lang === 'ko' ? '기억하는 대화' : lang === 'en' ? 'A conversation that remembers' : '会记住的对话'}</span></div><div><Star /><strong>03</strong><span>{lang === 'ja' ? 'ふたりだけの儀式' : lang === 'ko' ? '둘만의 루틴' : lang === 'en' ? 'A ritual that becomes yours' : '只属于你们的仪式'}</span></div></div></section><section className="product-section tonight-section"><div className="section-heading"><div><p className="product-eyebrow"><Moon size={15} /> {t.tonight}</p><h2>{t.choose}</h2></div><a className="button-quiet" href={href('/discover', lang)}>{text[lang].nav.discover}<ArrowRight size={16} /></a></div><div className="mini-character-grid">{ids.map((id) => <a key={id} href={href(`/characters/${id}`, lang)} className="mini-character" style={{ '--role-color': color[id] } as CSSProperties}><img src={`/${id}.png`} alt="" /><div><strong>{persona(lang, id).name}</strong><span>{persona(lang, id).style}</span></div><ArrowRight size={17} /></a>)}</div></section></>
}

function DiscoverPage({ lang }: { lang: Lang }) {
  const t = text[lang].discover
  return <section className="product-section page-section"><div className="page-heading"><p className="product-eyebrow"><Compass size={15} /> {t.eyebrow}</p><h1>{t.title}</h1><p>{t.lead}</p></div><div className="character-grid">{ids.map((id) => { const profile = persona(lang, id); return <article className="character-card" key={id} style={{ '--role-color': color[id] } as CSSProperties}><div className="character-portrait"><img src={`/${id}.png`} alt="" /><span className="character-badge">{profile.style}</span></div><div className="character-body"><div className="character-title"><div><h2>{profile.name}</h2><p>{profile.bio}</p></div><span className="character-symbol"><Heart size={15} /></span></div><p className="character-sample">{profile.sample}</p><p className="fit-label">{t.fit}</p><ul>{roleTraits[lang][id].map((trait) => <li key={trait}>{trait}</li>)}</ul><div className="character-card-actions"><Voice id={id} lang={lang} text={profile.sample} preview /><a className="button-primary small" href={href(`/characters/${id}`, lang)}>{t.enter}<ArrowRight size={15} /></a></div></div></article> })}</div></section>
}

function CharacterPage({ lang, id }: { lang: Lang; id: Person }) {
  const profile = persona(lang, id)
  const s = stats(lang, id)
  const traitList = roleTraits[lang][id]
  const growthTitle = lang === 'ja' ? 'ふたりの歩み' : lang === 'ko' ? '우리의 걸음' : lang === 'en' ? 'What you have built together' : '你们一起走过的路'
  const growthEmpty = lang === 'ja' ? '今夜、最初の一歩を残してみて。' : lang === 'ko' ? '오늘 밤 첫 장면을 남겨 보세요.' : lang === 'en' ? 'Leave the first step tonight.' : '今晚先留下第一步。'
  return <section className="product-section page-section character-detail"><a className="back-link" href={href('/discover', lang)}>← {text[lang].nav.discover}</a><div className="detail-hero" style={{ '--role-color': color[id] } as CSSProperties}><div className="detail-portrait"><img src={`/${id}.png`} alt="" /></div><div className="detail-copy"><p className="product-eyebrow"><Heart size={15} /> {profile.style}</p><h1>{profile.name}</h1><p className="detail-bio">{profile.bio}</p><p className="detail-sample">“{profile.sample}”</p><div className="detail-actions"><a className="button-primary" href={href(`/?view=chat&person=${id}`, lang)}>{text[lang].nav.start}<ArrowRight size={17} /></a><Voice id={id} lang={lang} text={profile.sample} preview /></div></div></div><div className="detail-grid"><div className="detail-panel"><h2>{text[lang].discover.fit}</h2><ul className="trait-list">{traitList.map((trait) => <li key={trait}><Check size={16} />{trait}</li>)}</ul></div><div className="detail-panel"><h2>{lang === 'ja' ? 'ふたりの現在' : lang === 'ko' ? '지금의 우리' : lang === 'en' ? 'Where you are now' : '你们现在的关系'}</h2><div className="detail-stats"><span><strong>{s.days}</strong>{text[lang].relationship.days}</span><span><strong>{s.facts}</strong>{text[lang].relationship.moments}</span><span><strong>{s.phase + 1}</strong>{lang === 'en' ? 'of 3 phases' : lang === 'ja' ? '3段階中' : lang === 'ko' ? '3단계 중' : '共3个阶段'}</span></div></div><div className="detail-panel character-growth"><h2>{growthTitle}</h2>{s.milestones.length ? <div className="growth-steps">{s.milestones.map((milestone) => <span key={milestone} className="is-complete"><Check size={13} />{milestoneLabel(lang, milestone)}</span>)}{s.nextMilestone && <span className="is-next">{milestoneNextText(lang, id, s.nextMilestone)}</span>}</div> : <p>{growthEmpty}</p>}</div></div></section>
}

function RelationshipPage({ lang }: { lang: Lang }) {
  const t = text[lang].relationship
  const rows = ids.map((id) => {
    const entries = readEntries(lang, id).filter((entry) => !entry.muted)
    return { id, profile: persona(lang, id), state: stats(lang, id), latest: availableMemories(entries)[0] }
  })
  const totalDays = rows.reduce((sum, row) => sum + row.state.days, 0)
  const totalMoments = rows.reduce((sum, row) => sum + row.state.facts + row.state.letters, 0)
  const totalMilestones = rows.reduce((sum, row) => sum + row.state.milestones.length, 0)
  const latestRecord = rows
    .filter((row): row is typeof row & { latest: Entry } => !!row.latest)
    .sort((a, b) => b.latest.date.localeCompare(a.latest.date))[0]
  const latest = latestRecord?.latest
  const latestSource = latest?.lang && latest.lang !== lang ? ` · ${originalLanguageLabel[latest.lang]} · ${languageNames[latest.lang]}` : ''
  const latestRow = latestRecord
  const [selected, setSelected] = useState<Person | null>(null)
  const activeRow = rows.find(row => row.id === selected) ?? rows.find((row) => row.state.days > 0) ?? rows[0]
  const returnCopy = lang === 'ja' ? '次に会ったら、ここから続きを聞かせて。' : lang === 'ko' ? '다음에 만나면 여기서 이어서 들려줘요.' : lang === 'en' ? 'When you come back, we can start here.' : '下次回来，可以从这里接着说。'
  const emptyCopy = lang === 'ja' ? 'まだ残した言葉はありません。今夜、ひとつだけ置いていきませんか。' : lang === 'ko' ? '아직 남긴 말이 없어요. 오늘 밤 하나만 남겨 볼까요?' : lang === 'en' ? 'Nothing is waiting yet. Leave one small thread for tonight.' : '还没有留下的话。今晚先留下一条小小的线索吧。'
  const journeyLabel = lang === 'ja' ? 'ふたりの次の節目' : lang === 'ko' ? '우리의 다음 장면' : lang === 'en' ? 'Your next shared milestone' : '你们的下一个关系节点'
  const journeyBody = milestoneNextText(lang, activeRow.id, activeRow.state.nextMilestone)
  const timelineLabels = { return: lang === 'ja' ? '戻ってきた夜' : lang === 'ko' ? '다시 돌아온 밤' : lang === 'en' ? 'A night you returned' : '你回来的一晚', milestone: lang === 'ja' ? '節目を越えた' : lang === 'ko' ? '관계의 장면' : lang === 'en' ? 'A shared milestone' : '关系节点', remembered_detail: lang === 'ja' ? '覚えてくれたこと' : lang === 'ko' ? '기억해 준 것' : lang === 'en' ? 'Something remembered' : '被记住的细节', ritual: lang === 'ja' ? 'ふたりの習慣' : lang === 'ko' ? '우리의 루틴' : lang === 'en' ? 'A ritual between you' : '你们的约定', memory: lang === 'ja' ? '残した記憶' : lang === 'ko' ? '남긴 기억' : lang === 'en' ? 'A memory you kept' : '你留下的记忆' }
  const activeEntries = readEntries(lang, activeRow.id)
  const activeDaily = readDailyCheckins().filter((entry) => entry.person === activeRow.id)
  const activeTimeline = buildRelationshipTimeline(lang, activeRow.id, activeRow.state.days || activeRow.state.milestones.length ? readBond(relationshipKey(activeRow.id)) : normalizeBond(null), activeEntries, { ...timelineLabels, ritual: text[lang].memories.letters }, activeDaily)
  return <section className="product-section page-section">
    <div className="page-heading"><p className="product-eyebrow"><Heart size={15} /> {t.eyebrow}</p><h1>{t.title}</h1><p>{t.lead}</p></div>
    <div className="relationship-summary">
      <div><span>{t.days}</span><strong>{totalDays}</strong><small>{lang === 'en' ? 'across all companions' : lang === 'ja' ? 'すべての相手と' : lang === 'ko' ? '모든 상대와' : '所有角色合计'}</small></div>
      <div><span>{t.moments}</span><strong>{totalMoments}</strong><small>{lang === 'en' ? 'kept by you' : lang === 'ja' ? 'あなたが残したもの' : lang === 'ko' ? '당신이 남긴 것' : '你留下的内容'}</small></div>
      <div><span>{journeyLabel}</span><strong>{String(totalMilestones).padStart(2, '0')}</strong><small>{journeyBody}</small></div>
    </div>
    <div className="relationship-list">
      {rows.map(({ id, profile, state }) => <a href={href(`/characters/${id}`, lang)} key={id} className="relationship-row" style={{ '--role-color': color[id] } as CSSProperties}>
        <img src={`/${id}.png`} alt="" />
        <div className="relationship-name"><strong>{profile.name}</strong><span>{profile.style}</span></div>
        <div className="relationship-meter" role="progressbar" aria-valuenow={state.milestones.length} aria-valuemax={state.milestoneTotal} aria-label={`${state.milestones.length} / ${state.milestoneTotal}`}><span style={{ width: `${(state.milestones.length / state.milestoneTotal) * 100}%` }} /></div>
        <div className="relationship-count"><span>{state.days} {t.days}</span><small>{bondPhaseText(lang, id, state.phase)}</small><small className="relationship-next">{milestoneNextText(lang, id, state.nextMilestone)}</small></div>
        <ArrowRight size={17} />
      </a>)}
    </div>
    <div className="relationship-milestone-strip">
      <div><p className="product-eyebrow"><Sparkles size={15} /> {journeyLabel}</p><h2>{journeyBody}</h2><p>{activeRow.state.milestones.length} / {activeRow.state.milestoneTotal} · {activeRow.state.nextMilestone ? milestoneLabel(lang, activeRow.state.nextMilestone) : (lang === 'en' ? 'all milestones complete' : lang === 'ja' ? 'すべての節目を達成' : lang === 'ko' ? '모든 장면을 지나왔어요' : '所有节点都已走过')}</p></div>
      <a className="button-primary" href={href(`/characters/${activeRow.id}`, lang)}>{t.start}<ArrowRight size={17} /></a>
    </div>
    <div className="relationship-timeline"><div><p className="product-eyebrow"><Clock3 size={15} /> {lang === 'ja' ? '関係のタイムライン' : lang === 'ko' ? '관계 타임라인' : lang === 'en' ? 'Relationship timeline' : '关系时间线'}</p><h2>{lang === 'ja' ? '戻ってきた夜が、関係の形になる' : lang === 'ko' ? '다시 온 밤이 관계의 모양이 돼요' : lang === 'en' ? 'The nights you return become a shape' : '你回来过的夜晚，会慢慢形成关系'}</h2></div><div className="memory-filters">{ids.map(id => <button type="button" key={id} aria-pressed={activeRow.id === id} className={activeRow.id === id ? 'is-active' : ''} onClick={() => setSelected(id)}>{persona(lang, id).name}</button>)}</div>
    <div className="timeline-events">{activeTimeline.length ? activeTimeline.slice(0, 5).map((event) => { const source = event.kind === 'memory' ? activeEntries.find((entry) => entry.text === event.detail)?.lang : undefined; const sourceLabel = source && source !== lang ? ` · ${originalLanguageLabel[source]} · ${languageNames[source]}` : ''; return <div className="timeline-event" key={event.id}><time>{event.at}</time><span><strong>{event.title}</strong><small>{event.kind === 'memory' ? `“${event.detail}”${sourceLabel}` : event.detail}</small></span></div> }) : <p>{emptyCopy}</p>}</div></div>
    <div className="relationship-return"><div><p className="product-eyebrow"><BookHeart size={15} /> {lang === 'ja' ? '次に残っている話' : lang === 'ko' ? '다음에 이어질 이야기' : lang === 'en' ? 'A thread waiting for you' : '下一次可以继续的话题'}</p><h2>{latest ? `“${latest.text}”${latestSource}` : emptyCopy}</h2><p>{latest ? returnCopy : (lang === 'ja' ? '相手を選んで、今日の気持ちをひとつ話してみて。' : lang === 'ko' ? '상대를 골라 오늘의 마음을 하나만 들려줘요.' : lang === 'en' ? 'Choose someone and leave one honest sentence.' : '选一个角色，说一句今天真实的感受。')}</p></div><a className="button-primary" href={latestRow ? href(`/?view=chat&person=${latestRow.id}`, lang) : href('/discover', lang)}>{latestRow ? (lang === 'ja' ? '続きを話す' : lang === 'ko' ? '이어서 말하기' : lang === 'en' ? 'Pick it up' : '接着聊') : (lang === 'ja' ? '相手を選ぶ' : lang === 'ko' ? '상대 고르기' : lang === 'en' ? 'Choose someone' : '选择角色')}<ArrowRight size={17} /></a></div>
    <div className="soft-cta"><div><p className="product-eyebrow"><Sparkles size={15} /> {t.next}</p><h2>{t.nextBody}</h2></div><a className="button-primary" href={href(`/?view=chat&person=${activeRow.id}`, lang)}>{t.start}<ArrowRight size={17} /></a></div>
  </section>
}
function MemoriesPage({ lang }: { lang: Lang }) {
  const t = text[lang].memories
  const [, setRevision] = useState(0)
  const [filter, setFilter] = useState<Person | 'all'>('all')
  const [lettersOnly, setLettersOnly] = useState(false)
  const [showHidden, setShowHidden] = useState(false)
  const [query, setQuery] = useState('')
  useEffect(() => {
    const refresh = () => setRevision((value) => value + 1)
    window.addEventListener('storage', refresh)
    refresh()
    window.addEventListener('focus', refresh)
    return () => { window.removeEventListener('storage', refresh); window.removeEventListener('focus', refresh) }
  }, [])
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const memories = ids.flatMap((id) => readEntries(lang, id).map((entry) => ({ ...entry, id: `${id}-${entry.id}`, sourceId: entry.id, person: persona(lang, id), personId: id }))).filter((entry) => {
    const matchesPerson = filter === 'all' || entry.personId === filter
    const matchesVisibility = showHidden || !entry.muted
    const matchesQuery = !normalizedQuery || entry.text.toLocaleLowerCase().includes(normalizedQuery)
    return matchesPerson && matchesVisibility && matchesQuery
  }).sort((a, b) => b.date.localeCompare(a.date))
  const displayed = lettersOnly ? memories.filter(entry => entry.kind === 'letter') : memories
  const visible = memories.filter((entry) => !entry.muted)
  const facts = visible.filter((entry) => entry.kind === 'fact')
  const letters = visible.filter((entry) => entry.kind === 'letter')
  const layered = layerMemories(visible)
  const conflicts = ids.flatMap(personId => detectMemoryConflicts(visible.filter(entry => entry.personId === personId))
    .map(group => ({ ...group, personId })))
  function resolveConflict(group: typeof conflicts[number], keep: string) {
    const { personId } = group
    const choices = group.entries.map(item => memories.find(entry => entry.id === item.id)!)
    const current = readEntries(lang, personId)
    if (choices.every(choice => current.some(item => item.id === choice.sourceId && item.text === choice.text && !item.muted))) {
      const hide = new Set(choices.filter(choice => choice.id !== keep).map(choice => choice.sourceId))
      localStorage.setItem(memoryKey(personId), JSON.stringify(current.map(item => hide.has(item.id) ? { ...item, muted: true } : item)))
    }
    setRevision(value => value + 1)
  }
  const labels = {
    all: lang === 'ja' ? 'すべて' : lang === 'ko' ? '전체' : lang === 'en' ? 'All' : '全部',
    hidden: lang === 'ja' ? '非表示も見る' : lang === 'ko' ? '숨긴 기억 보기' : lang === 'en' ? 'Show hidden' : '显示已隐藏',
    hide: lang === 'ja' ? 'しまう' : lang === 'ko' ? '숨기기' : lang === 'en' ? 'Hide' : '隐藏',
    restore: lang === 'ja' ? '戻す' : lang === 'ko' ? '되돌리기' : lang === 'en' ? 'Restore' : '恢复',
    remove: lang === 'ja' ? '削除' : lang === 'ko' ? '삭제' : lang === 'en' ? 'Delete' : '删除',
    hiddenTag: lang === 'ja' ? '非表示' : lang === 'ko' ? '숨김' : lang === 'en' ? 'Hidden' : '已隐藏',
    confirm: lang === 'ja' ? 'この思い出を削除しますか？' : lang === 'ko' ? '이 기억을 삭제할까요?' : lang === 'en' ? 'Delete this memory?' : '要删除这条记忆吗？',
    search: lang === 'ja' ? '思い出を検索' : lang === 'ko' ? '기억 검색' : lang === 'en' ? 'Search memories' : '搜索回忆',
    searchPlaceholder: lang === 'ja' ? '言葉や約束を探す' : lang === 'ko' ? '단어나 약속을 찾아요' : lang === 'en' ? 'Find a word or promise' : '查找一句话或约定',
  }
  function updateMemory(personId: Person, sourceId: string, action: 'hide' | 'restore' | 'delete') {
    migrateRelationship(personId)
    const key = memoryKey(personId)
    let entries: Entry[] = []
    try {
      const value = JSON.parse(window.localStorage.getItem(key) ?? '[]')
      entries = Array.isArray(value) ? value : []
    } catch { entries = [] }
    if (action === 'delete' && !window.confirm(labels.confirm)) return
    const next = action === 'delete'
      ? entries.filter((entry) => entry.id !== sourceId)
      : entries.map((entry) => entry.id === sourceId ? { ...entry, muted: action === 'hide' } : entry)
    window.localStorage.setItem(key, JSON.stringify(next))
    trackProductEvent(action === 'delete' ? 'memory_deleted' : action === 'hide' ? 'memory_hidden' : 'memory_restored', { person: personId, kind: 'memory' })
    setRevision((value) => value + 1)
  }
  return <section className="product-section page-section"><div className="page-heading"><p className="product-eyebrow"><BookHeart size={15} /> {t.eyebrow}</p><h1>{t.title}</h1><p>{t.lead}</p></div><div className="memory-toolbar"><label className="memory-search"><span>{labels.search}</span><input type="search" value={query} placeholder={labels.searchPlaceholder} onChange={(event) => setQuery(event.target.value)} /></label><fieldset className="memory-filters" aria-label={lang === 'en' ? 'Filter memories' : lang === 'ja' ? '思い出を絞り込む' : lang === 'ko' ? '기억 필터' : '筛选记忆'}><button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>{labels.all}</button>{ids.map((id) => <button type="button" key={id} className={filter === id ? 'is-active' : ''} onClick={() => setFilter(id)}>{persona(lang, id).name}</button>)}</fieldset><label className="memory-hidden-toggle"><input type="checkbox" checked={lettersOnly} onChange={event => setLettersOnly(event.target.checked)} />{t.letters}</label><label className="memory-hidden-toggle"><input type="checkbox" checked={showHidden} onChange={(event) => setShowHidden(event.target.checked)} />{labels.hidden}</label></div>{conflicts.map(group => <section className="memory-conflict-banner" key={`${group.personId}-${group.phrase}`}>
    <strong>{persona(lang, group.personId).name} · {{ja:'覚えておく内容を選んでください', ko:'기억할 내용을 골라 주세요', zh:'选一条保留在对话中', en:'Choose what to remember'}[lang]}</strong>
    <p>{{ja:'ほかの記録は非表示になります。後から戻せます。',ko:'나머지는 숨겨 두고 나중에 복원할 수 있어요.', zh:'其他记录将隐藏，随时可以恢复。',en:'Other versions will be hidden. You can restore them later.'}[lang]}</p>
    {group.entries.map(entry => <button type="button" className="button-quiet" key={entry.id} onClick={() => resolveConflict(group, entry.id)}>{entry.text}</button>)}
  </section>)}<div className="memory-tabs"><span><strong>{facts.length}</strong>{t.facts}</span><span><strong>{letters.length}</strong>{t.letters}</span><span><strong>{memories.filter((entry) => entry.muted).length}</strong>{labels.hiddenTag}</span></div>{displayed.length === 0 ? <div className="empty-state"><BookHeart size={28} /><p>{t.empty}</p><a className="button-primary" href={href('/?view=chat', lang)}>{text[lang].nav.start}<ArrowRight size={17} /></a></div> : <><div className="memory-layer-strip">{(['fact', 'preference', 'emotion', 'ritual'] as const).map((layer) => <span key={layer}><strong>{layered.filter((entry) => entry.layer === layer).length}</strong>{layerLabel(layer, lang)}</span>)}</div><div className="memory-grid">{displayed.map((entry) => <article className={`memory-card ${entry.kind}${entry.muted ? ' is-muted' : ''}`} key={entry.id}><div className="memory-card-top"><span>{entry.kind === 'letter' ? <Moon size={15} /> : <LockKeyhole size={15} />}{entry.kind === 'letter' ? t.letters : t.facts}{entry.muted && <em>{labels.hiddenTag}</em>}{entry.lang && entry.lang !== lang && <em>{originalLanguageLabel[lang]} · {languageNames[entry.lang]}</em>}</span><time>{entry.date}</time></div><p>{entry.text}</p>
    {entry.kind === 'letter' && !entry.muted && <Voice id={entry.personId} uiLang={lang} lang={letterLanguage(entry, lang)} text={entry.text} mood="night" />}
    <div className="memory-card-footer"><a href={href(`/?view=chat&person=${entry.personId}`, lang)}>{entry.person.name} · {t.open}<ArrowRight size={14} /></a><div className="memory-card-actions"><button type="button" onClick={() => updateMemory(entry.personId, entry.sourceId, entry.muted ? 'restore' : 'hide')}>{entry.muted ? labels.restore : labels.hide}</button><button type="button" onClick={() => updateMemory(entry.personId, entry.sourceId, 'delete')}>{labels.remove}</button></div></div></article>)}</div></>}</section>
}
function DailyPage({ lang }: { lang: Lang }) {
  const t = text[lang].daily
  const today = new Date().toLocaleDateString('sv-SE')
  const profile = readOnboardingProfile()
  const activePerson = (typeof window !== 'undefined' ? window.localStorage.getItem('weiyu.person') : null) as Person | null || profile?.person || 'nagi'
  const activeProfile = persona(lang, activePerson)
  const [history, setHistory] = useState(() => readDailyCheckins())
  const [selectedMood, setSelectedMood] = useState<DailyMoodId | null>(null)
  const [done, setDone] = useState(false)
  const moodIds: DailyMoodId[] = ['tired', 'soft', 'good']
  const moods = moodIds.map((moodId) => ({ id: moodId, label: dailyMoodLabel(lang, moodId) }))
  const streak = dailyStreak(history.filter((entry) => entry.person === activePerson))
  const current = history.find((entry) => entry.date === today && entry.person === activePerson)
  const currentMoodId = current ? (current.moodId ?? dailyMoodId(current.lang, current.mood)) : null
  const last = [...history].reverse().find((entry) => entry.person === activePerson)
  const lastMemory = availableMemories(readEntries(lang, activePerson))[0]
  const lastMemorySource = lastMemory?.lang && lastMemory.lang !== lang ? ` · ${originalLanguageLabel[lastMemory.lang]} · ${languageNames[lastMemory.lang]}` : ''
  const returnLabels = {
    eyebrow: lang === 'ja' ? '前回の続き' : lang === 'ko' ? '지난 대화에서 이어서' : lang === 'en' ? 'Pick up where you left off' : '从上次的这里继续',
    body: lang === 'ja' ? '前に残した言葉を、今夜の話の入口にできます。' : lang === 'ko' ? '지난번에 남긴 말을 오늘 밤 대화의 시작으로 삼을 수 있어요.' : lang === 'en' ? 'One saved detail can make tonight feel less like starting over.' : '一条你留下的话，就能让今晚不用从头开始。',
    memory: lastMemory?.text ?? '',
  }
  useEffect(() => {
    setSelectedMood(currentMoodId)
    setDone(!!current)
  }, [currentMoodId, current])
  function markDone(moodId: DailyMoodId) {
    const mood = dailyMoodLabel(lang, moodId)
    const entry = { date: today, lang, person: activePerson, mood, moodId }
    saveDailyCheckin(entry)
    localStorage.setItem(`weiyu.daily.${today}`, '1')
    const bondKey = relationshipKey(activePerson)
    if (trackingEnabled(bondKey)) markMilestone(bondKey, 'shared_ritual')
    setHistory(readDailyCheckins())
    setSelectedMood(moodId)
    setDone(true)
    if (!current || (current.moodId ?? dailyMoodId(current.lang, current.mood)) !== moodId) trackProductEvent('daily_completed', { language: lang, mood: moodId, person: entry.person })
  }
  const lastMood = last ? normalizedDailyMood(last) : null
  const lastMoodText = lastMood ? dailyMoodLabel(lang, lastMood) : '—'
  const lastMoodDate = last ? (last.date === today ? (lang === 'ja' ? '今日' : lang === 'ko' ? '오늘' : lang === 'en' ? 'today' : '今天') : last.date) : ''
  const labels = {
    streak: lang === 'ja' ? '連続した日数' : lang === 'ko' ? '연속으로 돌아온 날' : lang === 'en' ? 'day streak' : '连续陪伴',
    last: lang === 'ja' ? '前回の気分' : lang === 'ko' ? '지난 기분' : lang === 'en' ? 'last feeling' : '上一次的心情',
    tomorrow: lang === 'ja' ? '明日、ここから続きを話せます。' : lang === 'ko' ? '내일 여기서 이어서 이야기할 수 있어요.' : lang === 'en' ? 'Tomorrow, we can start from this feeling.' : '明天可以从这份心情继续说。',
    saved: lang === 'ja' ? '今日の気持ちを受け取りました。' : lang === 'ko' ? '오늘의 마음을 잘 받아 두었어요.' : lang === 'en' ? 'I’ll keep this feeling close for tomorrow.' : '我已经替你把今天的心情留好了。',
  }
  return <section className="product-section page-section"><div className="page-heading"><p className="product-eyebrow"><Moon size={15} /> {t.eyebrow}</p><h1>{t.title}</h1><p>{t.lead}</p></div><div className="daily-card"><div className="daily-card-icon"><Moon size={24} /></div><p className="product-eyebrow">{t.ritual}</p><h2>{t.ritualBody}</h2><small className="daily-companion">{lang === 'ja' ? `今夜は${activeProfile.name}と` : lang === 'ko' ? `오늘 밤은 ${koreanWith(activeProfile.name)}` : lang === 'en' ? `Tonight with ${activeProfile.name}` : `今晚和${activeProfile.name}`}</small><div className="daily-stats"><span><strong>{streak}</strong>{labels.streak}</span><span><strong>{lastMoodText}</strong><em>{labels.last}{lastMoodDate ? ` · ${lastMoodDate}` : ''}</em></span></div>{lastMemory && <div className="daily-return"><p className="product-eyebrow">{returnLabels.eyebrow}</p><p>{returnLabels.body}</p><blockquote>“{returnLabels.memory}”{lastMemorySource}</blockquote><a className="text-link" href={href(`/?view=chat&person=${activePerson}`, lang)}>{t.chat}<ArrowRight size={14} /></a></div>}<div className="mood-grid">{moods.map((mood, index) => <button type="button" key={mood.id} className={selectedMood === mood.id ? 'is-done' : ''} onClick={() => markDone(mood.id)}><span>0{index + 1}</span>{mood.label}{selectedMood === mood.id && <Check size={15} />}</button>)}</div><p className="daily-status">{done ? `${t.done} · ${labels.saved}` : t.mark}</p>{done && <p className="daily-tomorrow">{labels.tomorrow}</p>}<a className="button-primary" href={href(`/?view=chat&person=${activePerson}`, lang)}>{t.chat}<MessageCircle size={17} /></a></div></section>
}
const onboardingNeeds: Record<Lang, { id: CompanionNeed; label: string; description: string }[]> = {
  ja: [
    { id: 'quiet', label: '静かに受け止めてほしい', description: '言葉を急かさず、眠る前の余白を守る' },
    { id: 'clarity', label: '考えを一緒に整理したい', description: '感情と現実を一緒にほどく' },
    { id: 'morning', label: '前を向くきっかけがほしい', description: '小さな一歩を見つけて、まっすぐ褒める' },
    { id: 'spark', label: '少しだけ心を弾ませたい', description: '軽い冗談と本音で、余韻を残す' },
  ],
  ko: [
    { id: 'quiet', label: '조용히 받아주면 좋겠어요', description: '재촉하지 않고 밤의 여백을 지켜요' },
    { id: 'clarity', label: '생각을 함께 정리하고 싶어요', description: '감정과 현실을 함께 풀어가요' },
    { id: 'morning', label: '다시 나아갈 힘이 필요해요', description: '작은 한 걸음을 찾아 진심으로 칭찬해요' },
    { id: 'spark', label: '조금 설레고 싶어요', description: '가벼운 농담 뒤에 진심과 여운을 남겨요' },
  ],
  zh: [
    { id: 'quiet', label: '想被安静地接住', description: '不催你说完，替你留住睡前的余白' },
    { id: 'clarity', label: '想把思绪理清', description: '陪你把情绪和现实一起拆开看' },
    { id: 'morning', label: '想找一点向前的力气', description: '看见小小进步，给你具体而真诚的肯定' },
    { id: 'spark', label: '想让心情轻一点', description: '带一点玩笑，也认真接住你的心动' },
  ],
  en: [
    { id: 'quiet', label: 'I want to feel held quietly', description: 'No pressure to explain, just a softer night' },
    { id: 'clarity', label: 'I want to untangle my thoughts', description: 'Sort the feeling and the next real step together' },
    { id: 'morning', label: 'I need a reason to move forward', description: 'Notice the small win and make it feel real' },
    { id: 'spark', label: 'I want a little more lightness', description: 'Playful, sincere, with a spark left in the air' },
  ],
}

const recommendedPerson: Record<CompanionNeed, Person> = { quiet: 'nagi', clarity: 'ren', morning: 'yul', spark: 'seo' }

function OnboardingPage({ lang }: { lang: Lang }) {
  const [step, setStep] = useState(0)
  const [adultConfirmed, setAdultConfirmed] = useState(false)
  const [need, setNeed] = useState<CompanionNeed>('quiet')
  const [displayName, setDisplayName] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [friendOnly, setFriendOnly] = useState(false)
  const needs = onboardingNeeds[lang]
  const selected = recommendedPerson[need]
  const copy = lang === 'ja'
    ? { eyebrow: 'はじめての3分', title: '今夜の距離感を、\n最初に選ぼう。', lead: 'あなたの答えから、会話の温度と相手を合わせます。登録は不要です。', adult: '私は18歳以上です', adultHint: '未語は、大人が安心して話せる会話サービスです。', next: '次へ', back: '戻る', finish: 'この相手と話す', name: 'どう呼べばいい？', nameHint: '呼ばれたい名前だけで大丈夫', voice: '返事を音声でも受け取る', choose: '今夜ほしいものは？', match: 'あなたに合いそうなのは', privacy: '答えはこの端末に保存されます。あとで設定から消去できます。', friend: '恋人っぽくせず、友達の距離で話す' }
    : lang === 'ko'
      ? { eyebrow: '처음 만나는 3분', title: '오늘 밤의 거리를\n먼저 정해요.', lead: '당신의 답에 맞춰 대화의 온도와 상대를 고릅니다. 가입은 필요 없어요.', adult: '만 18세 이상입니다', adultHint: '未語는 어른이 안심하고 이야기할 수 있는 대화 서비스예요.', next: '다음', back: '뒤로', finish: '이 사람과 이야기하기', name: '어떻게 불러드릴까요?', nameHint: '불리고 싶은 이름만 적어도 좋아요', voice: '답장을 음성으로도 듣기', choose: '오늘 밤 필요한 건?', match: '당신에게 어울리는 상대', privacy: '답변은 이 기기에만 저장됩니다. 설정에서 언제든 지울 수 있어요.', friend: '연인처럼 밀어붙이지 않고 친구의 거리로 이야기하기' }
      : lang === 'en'
        ? { eyebrow: 'A three-minute beginning', title: 'Choose the distance\nfor tonight.', lead: 'Your answers tune the tone and companion. No account is needed.', adult: 'I am 18 or older', adultHint: 'WeiYu is an adult emotional companion service.', next: 'Continue', back: 'Back', finish: 'Talk with this companion', name: 'What should they call you?', nameHint: 'A name or nickname is enough', voice: 'Receive replies as voice too', choose: 'What would help tonight?', match: 'Your closest match', privacy: 'Your answers stay on this device. You can delete them in Settings.', friend: 'Keep the relationship friendly and unpressured' }
        : { eyebrow: '第一次见面的 3 分钟', title: '先选好今晚的\n相处距离。', lead: '我们会根据你的答案调整聊天温度和推荐角色，不用注册。', adult: '我已满 18 岁', adultHint: '未语是一款面向成年人的情感陪伴产品。', next: '继续', back: '返回', finish: '和这个角色聊天', name: '希望我怎么称呼你？', nameHint: '名字或昵称都可以', voice: '也用声音回复我', choose: '今晚你更需要什么？', match: '更适合你的角色', privacy: '默认只保存在这台设备上。登录后可在设置里选择账户同步。', friend: '保持朋友的距离，不把关系推向暧昧' }
  const finishOnboarding = () => {
    const profile = { completed: true, adultConfirmed, need, displayName: displayName.trim().slice(0, 18), language: lang, person: selected, voiceEnabled, createdAt: new Date().toISOString() } as const
    saveOnboardingProfile(profile)
    window.localStorage.setItem('weiyu.person', selected)
    window.localStorage.setItem('weiyu.language', lang)
    window.localStorage.setItem('weiyu.lang', lang)
    if (displayName.trim() || friendOnly || need === 'quiet') migrateRelationship(selected)
    window.localStorage.setItem(preferenceKey(selected), JSON.stringify({ name: displayName.trim().slice(0, 18), quiet: need === 'quiet', friend: friendOnly }))
    window.location.href = href(`/?view=chat&person=${selected}`, lang)
  }
  return <section className="product-section page-section onboarding-page"><div className="onboarding-wrap"><div className="page-heading"><p className="product-eyebrow"><Sparkles size={15} /> {copy.eyebrow}</p><h1>{copy.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h1><p>{copy.lead}</p></div><div className="onboarding-progress" role="progressbar" aria-valuenow={step + 1} aria-valuemax={4} aria-label={lang === 'ja' ? `ステップ ${step + 1} / 4` : lang === 'ko' ? `${step + 1}단계 / 4단계` : lang === 'en' ? `Step ${step + 1} of 4` : `第 ${step + 1} 步，共 4 步`}><span className={step >= 0 ? 'is-done' : ''} /><span className={step >= 1 ? 'is-done' : ''} /><span className={step >= 2 ? 'is-done' : ''} /><span className={step >= 3 ? 'is-done' : ''} /></div><div className="onboarding-card">{step === 0 && <div className="onboarding-step"><ShieldCheck size={34} /><h2>{copy.adult}</h2><p>{copy.adultHint}</p><label className="choice-row"><input type="checkbox" checked={adultConfirmed} onChange={(event) => setAdultConfirmed(event.target.checked)} />{copy.adult}</label><button className="button-primary" type="button" disabled={!adultConfirmed} onClick={() => { trackProductEvent('onboarding_age_confirmed'); setStep(1) }}>{copy.next}<ArrowRight size={16} /></button></div>}{step === 1 && <div className="onboarding-step"><Compass size={34} /><h2>{copy.choose}</h2><div className="need-grid">{needs.map((item) => <button type="button" key={item.id} className={need === item.id ? 'need-card is-selected' : 'need-card'} aria-pressed={need === item.id} aria-label={`${item.label} · ${item.description}`} onClick={() => setNeed(item.id)}><strong>{item.label}</strong><span>{item.description}</span></button>)}</div><div className="onboarding-actions"><button className="button-quiet" type="button" onClick={() => setStep(0)}>{copy.back}</button><button className="button-primary" type="button" onClick={() => { trackProductEvent('onboarding_need_selected', { need }); setStep(2) }}>{copy.next}<ArrowRight size={16} /></button></div></div>}{step === 2 && <div className="onboarding-step"><UserRound size={34} /><h2>{copy.name}</h2><p>{copy.nameHint}</p><input className="onboarding-input" maxLength={18} value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder={lang === 'ja' ? '例：美咲' : lang === 'ko' ? '예: 지민' : lang === 'en' ? 'e.g. Mina' : '例如：小满'} /><label className="choice-row"><input type="checkbox" checked={voiceEnabled} onChange={(event) => setVoiceEnabled(event.target.checked)} />{copy.voice}</label><label className="choice-row"><input type="checkbox" checked={friendOnly} onChange={(event) => setFriendOnly(event.target.checked)} />{copy.friend}</label><div className="onboarding-actions"><button className="button-quiet" type="button" onClick={() => setStep(1)}>{copy.back}</button><button className="button-primary" type="button" onClick={() => { trackProductEvent('onboarding_preferences_saved', { voiceEnabled, friendOnly }); setStep(3) }}>{copy.next}<ArrowRight size={16} /></button></div></div>}{step === 3 && <div className="onboarding-step onboarding-match"><p className="product-eyebrow">{copy.match}</p><div className="match-person"><img src={`/${selected}.png`} alt="" /><div><h2>{persona(lang, selected).name}</h2><p>{persona(lang, selected).bio}</p><span>{persona(lang, selected).style}</span><Voice id={selected} lang={lang} text={persona(lang, selected).sample} mood="comfort" preview /></div></div><div className="match-reasons">{roleTraits[lang][selected].map((trait) => <span key={trait}><Check size={14} />{trait}</span>)}</div><p className="onboarding-privacy"><LockKeyhole size={15} />{copy.privacy}</p><div className="onboarding-actions"><button className="button-quiet" type="button" onClick={() => setStep(2)}>{copy.back}</button><button className="button-primary" type="button" onClick={finishOnboarding}>{copy.finish}<ArrowRight size={16} /></button></div></div>}</div></div></section>
}

function SettingsPage({ lang }: { lang: Lang }) {
  const [profile, setProfile] = useState(readOnboardingProfile())
  const [status, setStatus] = useState('')
  const [friendOnly, setFriendOnly] = useState(false)
  const [eventRevision, setEventRevision] = useState(0)
  const [account, setAccount] = useState(readAccount())
  const [deviceId, setDeviceId] = useState('')
  const [rhythmPerson, setRhythmPerson] = useState<Person>('nagi')
  useEffect(() => {
    setRhythmPerson(ids.find(id => id === localStorage.getItem('weiyu.person')) ?? readOnboardingProfile()?.person ?? 'nagi')
  }, [])
  useEffect(() => {
    const update = () => setConversationPrefs(readConversationPreferences(rhythmPerson))
    update()
    window.addEventListener('storage', update)
    return () => window.removeEventListener('storage', update)
  }, [rhythmPerson])
  const [conversationPrefs, setConversationPrefs] = useState<ConversationPreferences>(() => readConversationPreferences(profile?.person ?? 'nagi'))
  useEffect(() => {
    const refresh = () => { const nextProfile = readOnboardingProfile(); setProfile(nextProfile); setAccount(readAccount()); setDeviceId(readDeviceId()); setEventRevision((value) => value + 1) }
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    return () => { window.removeEventListener('focus', refresh); window.removeEventListener('storage', refresh) }
  }, [])
  useEffect(() => {
    if (!profile) {
      setFriendOnly(false)
      return
    }
    setFriendOnly(preferences(preferenceKey(profile.person)).friend)
  }, [profile])
  const copy = lang === 'ja'
    ? { eyebrow: 'あなたの設定', title: '関係の記憶を、\nあなたの手元で。', lead: '呼び方、保存した会話、関係の成長を自分で管理できます。', profile: '今のプロフィール', need: '今夜の距離感', voice: '音声返信', on: 'オン', off: 'オフ', export: 'データを書き出す', clear: 'すべてのデータを消去', clearHint: '会話、思い出、関係の記録とアカウントに保存したコピーを削除します。元に戻せません。', clearError: 'アカウントの保存データを削除できませんでした。通信を確認してもう一度お試しください。', saved: 'JSONファイルを作成しました', cleared: 'データを消去しました。最初から始められます。', start: '最初から始める', language: '保存言語', privacy: '相手ごとの記憶は分離され、端末に保存されます。ログイン後はアカウント同期を選べます。', distance: '関係の距離', friend: '友達の距離で話す', boundaryOn: '恋人のように押しつけず、友達の距離を保ちます。', boundaryOff: '今は相手のスタイルに合わせて話します。' }
    : lang === 'ko'
      ? { eyebrow: '내 설정', title: '관계의 기억을,\n내 손안에서.', lead: '호칭, 저장한 대화와 관계의 성장을 직접 관리해요.', profile: '현재 프로필', need: '오늘 밤의 거리', voice: '음성 답장', on: '켜짐', off: '꺼짐', export: '데이터 내보내기', clear: '모든 데이터 삭제', clearHint: '대화, 추억, 관계 기록과 계정에 저장된 사본을 삭제합니다. 이 작업은 되돌릴 수 없어요.', clearError: '계정 저장 데이터를 지금 삭제할 수 없어요. 네트워크를 확인하고 다시 시도해 주세요.', saved: 'JSON 파일을 만들었어요', cleared: '데이터를 삭제했어요. 처음부터 시작할 수 있어요.', start: '처음부터 시작하기', language: '저장 언어', privacy: '캐릭터별 기억은 분리되어 기기에 저장돼요. 로그인 후 계정 동기화를 선택할 수 있어요.', distance: '관계의 거리', friend: '친구의 거리로 이야기하기', boundaryOn: '연인처럼 밀어붙이지 않고 친구의 거리를 지켜요.', boundaryOff: '지금은 상대의 스타일에 맞춰 이야기해요.' }
      : lang === 'en'
        ? { eyebrow: 'Your settings', title: 'Keep the relationship\nin your hands.', lead: 'Manage your name, saved conversations and relationship growth yourself.', profile: 'Current profile', need: "Tonight's distance", voice: 'Voice replies', on: 'On', off: 'Off', export: 'Export my data', clear: 'Delete all data', clearHint: 'This removes chats, memories, relationship history and the saved account copy. This cannot be undone.', clearError: 'The saved account data could not be deleted. Check your connection and try again.', saved: 'JSON file created', cleared: 'Data deleted. You can begin again.', start: 'Start over', language: 'Saved language', privacy: 'Each companion keeps a separate memory space, which you can review or delete here.', distance: 'Relationship distance', friend: 'Keep it friendly', boundaryOn: 'The conversation stays warm without pushing toward romance.', boundaryOff: 'The companion follows their own style and the distance you choose in chat.' }
        : { eyebrow: '你的设置', title: '关系里的记忆，\n由你掌握。', lead: '自己管理称呼、保存的对话和关系成长记录。', profile: '当前设置', need: '今晚的相处距离', voice: '语音回复', on: '已开启', off: '已关闭', export: '导出我的数据', clear: '清除全部数据', clearHint: '会删除这台设备上的聊天、回忆、关系记录和已保存的账户副本。此操作无法撤销。', clearError: '账户保存数据暂时无法删除，请检查网络后重试。', saved: '已生成 JSON 文件', cleared: '数据已清除，可以重新开始。', start: '重新开始', language: '保存语言', privacy: '每个角色的记忆彼此分开，默认保存在本机。登录后可以在这里开启账户同步。', distance: '关系距离', friend: '保持朋友距离', boundaryOn: '不会把关系往暧昧方向推，会保持朋友的距离。', boundaryOff: '现在会按照角色风格和你在聊天中的选择来回应。' }
  const metrics = [
    { label: lang === 'ja' ? '会話を始めた回数' : lang === 'ko' ? '대화를 시작한 횟수' : lang === 'en' ? 'Chats started' : '开始聊天', value: productEventCount('chat_started') },
    { label: lang === 'ja' ? '残した記憶' : lang === 'ko' ? '남긴 기억' : lang === 'en' ? 'Memories kept' : '保存记忆', value: productEventCount('memory_saved') },
    { label: lang === 'ja' ? '毎日のチェックイン' : lang === 'ko' ? '매일 체크인' : lang === 'en' ? 'Daily check-ins' : '每日陪伴', value: productEventCount('daily_completed') },
    { label: lang === 'ja' ? '会員プランの確認' : lang === 'ko' ? '멤버십 확인' : lang === 'en' ? 'Plan views' : '查看会员方案', value: productEventCount('account_viewed') },
  ]
  void eventRevision
  const [clearing, setClearing] = useState(false)
  const clear = async () => {
    if (clearing || !window.confirm(copy.clearHint)) return
    setClearing(true)
    setStatus('')
    try {
      const remote = await readAccountSync()
      if (remote) await deleteAccountSync()
      trackProductEvent('data_cleared', { remote: Boolean(remote) })
      clearProductData()
      window.location.reload()
    } catch {
      setStatus(copy.clearError)
    } finally {
      setClearing(false)
    }
  }
  const changeBoundary = (next: boolean) => {
    if (!profile) return
    const key = preferenceKey(profile.person)
    const current = preferences(key)
    window.localStorage.setItem(key, JSON.stringify({ ...current, friend: next }))
    setFriendOnly(next)
    trackProductEvent('relationship_boundary_changed', { person: profile.person, friendOnly: next, language: profile.language })
  }
  return <section className="product-section page-section settings-page"><div className="page-heading"><p className="product-eyebrow"><Settings size={15} /> {copy.eyebrow}</p><h1>{copy.title.split('\n').map((line) => <span key={line}>{line}</span>)}</h1><p>{copy.lead}</p></div><div className="settings-grid"><article className="settings-card"><UserRound size={22} /><h2>{copy.profile}</h2>{profile ? <><div className="settings-value"><strong>{profile.displayName || '—'}</strong><span>{persona(lang, profile.person).name}</span></div><dl><div><dt>{copy.need}</dt><dd>{onboardingNeeds[lang].find((item) => item.id === profile.need)?.label}</dd></div><div><dt>{copy.voice}</dt><dd>{profile.voiceEnabled ? copy.on : copy.off}</dd></div><div><dt>{copy.language}</dt><dd>{languageNames[profile.language]}</dd></div></dl><div className="settings-boundary"><span>{copy.distance}</span><label><input type="checkbox" checked={friendOnly} onChange={(event) => changeBoundary(event.target.checked)} />{copy.friend}</label><small>{friendOnly ? copy.boundaryOn : copy.boundaryOff}</small></div></> : null}<a className="button-quiet" href={href('/onboarding', lang)}>{copy.start}<ArrowRight size={15} /></a></article><article className="settings-card"><LockKeyhole size={22} /><h2>{lang === 'ja' ? 'データの操作' : lang === 'ko' ? '데이터 관리' : lang === 'en' ? 'Data controls' : '数据管理'}</h2><p>{copy.privacy}</p><div className="settings-actions"><button type="button" className="button-danger" disabled={clearing} onClick={() => { void clear() }}><Trash2 size={16} />{clearing ? (lang === 'ja' ? '消去中…' : lang === 'ko' ? '삭제 중…' : lang === 'en' ? 'Deleting…' : '正在清除…') : copy.clear}</button></div>{status && <div className="saved-banner"><Check size={16} />{status}</div>}</article><article className="settings-card account-identity-card"><UserRound size={22} /><h2>{lang === 'ja' ? 'この端末のアカウント' : lang === 'ko' ? '이 기기의 계정' : lang === 'en' ? 'Account on this device' : '这台设备上的账号'}</h2><p>{{ja:'この端末に保存されます。ログインすると、設定から別の端末への同期を選べます。',ko:'이 기기에 저장돼요. 로그인하면 설정에서 다른 기기로 동기화할 수 있어요.',zh:'资料默认保存在本机，登录后可在设置里同步到其他设备。',en:'Saved on this device by default. Sign in to sync from Settings.'}[lang]}</p><div className="settings-value"><strong>{accountLabel(account, lang)}</strong><span>{{ ja:'この端末のみ',ko:'이 기기에서만',zh:'仅此设备',en:'This device only' }[lang]}</span></div><small>{deviceId ? `${lang === 'en' ? 'Device' : lang === 'ja' ? '端末' : lang === 'ko' ? '기기' : '设备'} · ${deviceId.slice(-12)}` : ''}</small><button type="button" className="button-quiet" onClick={() => { const next = ensureLocalAccount(profile?.displayName ?? ''); setAccount(next); setDeviceId(readDeviceId()); trackProductEvent('local_account_ready', { mode: next.mode }); setStatus(lang === 'ja' ? 'この端末のアカウントを準備しました。' : lang === 'ko' ? '이 기기의 계정을 준비했어요.' : lang === 'en' ? 'Your local account is ready.' : '已准备好这台设备上的账号。') }}>{account ? (lang === 'ja' ? '更新する' : lang === 'ko' ? '업데이트' : lang === 'en' ? 'Refresh identity' : '刷新身份') : (lang === 'ja' ? '準備する' : lang === 'ko' ? '준비하기' : lang === 'en' ? 'Prepare identity' : '准备身份')}</button></article><article className="settings-card conversation-preferences-card"><MessageCircle size={22} /><h2>{lang === 'ja' ? '会話のテンポ' : lang === 'ko' ? '대화의 템포' : lang === 'en' ? 'Conversation rhythm' : '聊天节奏'}</h2><p>{lang === 'ja' ? '今夜のあなたに合わせて、返事の長さと主導性を調整できます。' : lang === 'ko' ? '오늘의 상태에 맞춰 답장의 길이와 주도성을 조절할 수 있어요.' : lang === 'en' ? 'Adjust reply length and initiative to match how you feel tonight.' : '根据今晚的状态，调整回复长度和主动性。'}</p><div className="memory-filters">{ids.map(id => <button type="button" key={id} aria-pressed={rhythmPerson === id} className={rhythmPerson === id ? 'is-active' : ''} onClick={() => setRhythmPerson(id)}>{persona(lang, id).name}</button>)}</div>
    <label>{lang === 'ja' ? '返事の長さ' : lang === 'ko' ? '답장 길이' : lang === 'en' ? 'Reply length' : '回复长度'}<select value={conversationPrefs.pace} onChange={(event) => { const next = { ...conversationPrefs, pace: event.target.value as ConversationPreferences['pace'] }; setConversationPrefs(next); saveConversationPreferences(rhythmPerson, next); trackProductEvent('conversation_preferences_changed', { pace: next.pace }) }}><option value="quiet">{lang === 'ja' ? '静かに' : lang === 'ko' ? '조용하게' : lang === 'en' ? 'Quiet' : '安静一点'}</option><option value="balanced">{lang === 'ja' ? '自然に' : lang === 'ko' ? '자연스럽게' : lang === 'en' ? 'Balanced' : '自然'}</option><option value="active">{lang === 'ja' ? '少し前へ' : lang === 'ko' ? '조금 더 적극적으로' : lang === 'en' ? 'More active' : '更主动'}</option></select></label><label>{lang === 'ja' ? '主導性' : lang === 'ko' ? '주도성' : lang === 'en' ? 'Initiative' : '主动性'}<select value={conversationPrefs.initiative} onChange={(event) => { const next = { ...conversationPrefs, initiative: event.target.value as ConversationPreferences['initiative'] }; setConversationPrefs(next); saveConversationPreferences(rhythmPerson, next); trackProductEvent('conversation_preferences_changed', { initiative: next.initiative }) }}><option value="listen">{lang === 'ja' ? 'まず聞く' : lang === 'ko' ? '먼저 듣기' : lang === 'en' ? 'Listen first' : '先听'}</option><option value="balanced">{lang === 'ja' ? 'ほどよく' : lang === 'ko' ? '적당히' : lang === 'en' ? 'Balanced' : '适中'}</option><option value="lead">{lang === 'ja' ? 'そっと導く' : lang === 'ko' ? '부드럽게 이끌기' : lang === 'en' ? 'Gentle lead' : '温和带着走'}</option></select></label><small>{preferencePrompt(conversationPrefs, lang)}</small></article><BackupCard lang={lang} /><article className="settings-card settings-metrics"><Sparkles size={22} /><h2>{lang === 'ja' ? '小さな振り返り' : lang === 'ko' ? '작은 기록' : lang === 'en' ? 'Your rhythm' : '你的陪伴轨迹'}</h2><p>{lang === 'ja' ? 'この端末での利用の流れを、あなた自身のためにまとめています。' : lang === 'ko' ? '이 기기에서 이어 온 흐름을 당신을 위해 정리했어요.' : lang === 'en' ? 'A private view of the rhythm you have built on this device.' : '把你在这台设备上留下的陪伴轨迹，整理给你自己看。'}</p><div className="metric-grid">{metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}</div></article></div></section>
}
export function ProductPage({ kind, characterId }: { kind: ProductKind; characterId?: Person }) {
  const searchStr = useRouterState({ select: (state) => state.location.searchStr })
  const [lang, setLang] = useState<Lang>(() => detectLang(searchStr))
  useEffect(() => {
    migrateVoiceLetters()
    localStorage.removeItem('weiyu.sync.v1')
  }, [])
  useEffect(() => {
    setLang(detectLang(searchStr))
  }, [searchStr])
  useEffect(() => {
    document.documentElement.lang = lang
    const nav = text[lang].nav
    const titles = { ...nav, landing: nav.home, character: persona(lang, characterId ?? 'nagi').name,
      settings: { ja: '設定', ko: '설정', zh: '设置', en: 'Settings' }[lang], onboarding: nav.start }
    document.title = `${titles[kind]} · 未語 WeiYu`
  }, [lang, kind, characterId])
  const body = kind === 'landing' ? <HomePage lang={lang} /> : kind === 'discover' ? <DiscoverPage lang={lang} /> : kind === 'character' && characterId ? <CharacterPage lang={lang} id={characterId} /> : kind === 'relationship' ? <RelationshipPage lang={lang} /> : kind === 'memories' ? <MemoriesPage lang={lang} /> : kind === 'daily' ? <DailyPage lang={lang} /> : kind === 'account' ? <AccountPage lang={lang} /> : kind === 'onboarding' ? <OnboardingPage lang={lang} /> : <SettingsPage lang={lang} />
  return <VoiceProvider><div className="product-shell"><ProductChrome lang={lang} setLang={setLang} active={kind} /><main>{body}</main><ProductFooter lang={lang} /></div></VoiceProvider>
}

export function resolvePerson(value: string | undefined): Person {
  return ids.includes(value as Person) ? value as Person : 'nagi'
}
