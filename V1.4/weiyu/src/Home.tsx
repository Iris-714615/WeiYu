import { ArrowRight, BookHeart, CalendarDays, Mail, MessageCircle, Moon, UsersRound } from 'lucide-react'
import { useEffect, useState, type ReactNode, type CSSProperties } from 'react'
import { copy, type Entry } from './album'
import { promiseKey, readCheckIn } from './check-in'
import { bondText, closeness, memoryKey, milestoneNextText, milestoneProgress, migrateRelationship, readBond, relationshipKey, trackingEnabled } from './bond'
import { color, ids, persona, type Person } from './cast'
import { loadConversation, conversationText } from './continuation'
import { VoiceSettings } from './voice-settings'
import type { Lang } from './words'

export type HomeAction = 'chat' | 'book' | 'note' | 'end'
export const homeText = {
  ja: { title: 'ふたりの夜', welcome: 'おかえりなさい。', sub: '今日は、どんなふうに過ごしたい？', last: '前に話した相手', continue: '続きを話す', choose: 'ほかの相手を探す', home: 'ホーム', due: '約束の日が来ました', upcoming: '約束を残しています', noNote: 'また話したいことを残す', letter: '眠る前の手紙', letters: '手紙', others: 'ほかの相手', private: '記憶はこの端末に保存されます。', noTracking: '足あとを残していません', memory: '思い出を開く' },
  ko: { title: '우리의 밤', welcome: '다시 오셨네요.', sub: '오늘은 어떤 시간을 보내고 싶어요?', last: '지난번에 만난 상대', continue: '이어서 대화하기', choose: '다른 상대 만나기', home: '홈', due: '약속할 시간이 됐어요', upcoming: '다음 약속이 있어요', noNote: '나중에 나눌 얘기 남기기', letter: '잠들기 전 편지', letters: '편지', others: '다른 상대', private: '기억은 이 기기에 보관돼요.', noTracking: '발자취를 남기지 않고 있어요', memory: '추억 앨범 열기' },
  en: { title: 'My evening', welcome: 'Welcome back.', sub: 'How would you like to spend a little time tonight?', last: 'Who you talked to last', continue: 'Continue chatting', choose: 'Meet the other companions', home: 'Home', due: 'Time to check in', upcoming: 'You have a check-in scheduled', noNote: 'Save something to talk about later', letter: 'Goodnight voice letter', letters: 'Letters', others: 'Other companions', private: 'Memories stay on this device.', noTracking: 'Relationship history is off', memory: 'Open memory album' },
  zh: { title: '我的夜晚', welcome: '欢迎回来。', sub: '今天，想怎么度过这一小段时间？', last: '上次陪你的角色', continue: '继续聊聊', choose: '发现其他角色', home: '首页', due: '到了约好的日子', upcoming: '有一份未完的约定', noNote: '留下一件以后想聊的事', letter: '睡前语音信', letters: '来信', others: '其他角色', private: '记忆保存在当前设备。', noTracking: '未开启相处记录', memory: '打开回忆册' },
}

type Summary = { facts: number; letters: number; promise: 'none' | 'upcoming' | 'due'; phase: number; days: number; tracking: boolean; next: string }
function summary(lang: Lang, id: Person): Summary {
  migrateRelationship(id)
  const key = relationshipKey(id)
  const bond = readBond(key)
  const tracking = trackingEnabled(key)
  const progress = milestoneProgress(bond)
  const result: Summary = { facts: 0, letters: 0, promise: 'none', phase: tracking ? closeness(bond) : 0, days: tracking ? bond.days.length : 0, tracking, next: milestoneNextText(lang, id, tracking ? progress.next : 'first_meet') }
  try {
    const entries: Entry[] = JSON.parse(localStorage.getItem(memoryKey(id)) ?? '[]')
    if (Array.isArray(entries)) {
      result.facts = entries.filter((e) => e.kind === 'fact').length
      result.letters = entries.filter((e) => e.kind === 'letter').length
    }
    const note = readCheckIn(promiseKey(lang, id))
    if (note) result.promise = note.due <= Date.now() ? 'due' : 'upcoming'
  } catch { /* Unreadable local data is kept for recovery. */ }
  return result
}

export function Home({ lang, selected, open, choose, languageMenu }: {
  lang: Lang; selected: Person; open: (id: Person, action: HomeAction) => void; choose: () => void; languageMenu: ReactNode
}) {
  const t = homeText[lang]
  const a = copy[lang]
  const [revision, refresh] = useState(0)
  useEffect(() => {
    const update = () => refresh((value) => value + 1)
    window.addEventListener('storage', update)
    window.addEventListener('focus', update)
    const timer = window.setInterval(update, 60000)
    return () => {
      window.removeEventListener('storage', update)
      window.removeEventListener('focus', update)
      clearInterval(timer)
    }
  }, [])
  const profiles = ids.map((id) => ({ id, profile: persona(lang, id), state: summary(lang, id) }))
  const current = profiles.find((p) => p.id === selected)!
  const state = current.state
  const saved = loadConversation(lang, selected)
  const others = profiles.filter((p) => p.id !== selected)
  return (
    <div className="companionHome" data-revision={revision}>
      <div className="galleryTop"><Moon /> 未語 <em>WeiYu</em>{languageMenu}</div>
      <div className="homeIntro"><h1>{t.welcome}</h1><p>{t.sub}</p></div>
      <div className="homeFeature" style={{ '--home-accent': color[selected] } as CSSProperties}>
        <div className="homePortrait"><img src={`/${selected}.png`} alt="" /></div>
        <div className="homeFeatureBody">
          <small>{t.last}</small><h2>{current.profile.name}</h2><p>{current.profile.bio} · {current.profile.style}</p>
          <div className="homeStatus">{state.tracking && <span>{a.phase[state.phase]}</span>}<span>{state.tracking ? `${bondText[lang].days} ${state.days}` : t.noTracking}</span></div><small className="homeNext">{state.next}</small>
          <button type="button" className="homePrimary" onClick={() => open(selected, 'chat')}><MessageCircle />{saved ? conversationText[lang].resume : t.continue}<ArrowRight /></button>
        </div>
      </div>
      <div className="homeActions">
        <button type="button" onClick={() => open(selected, 'note')} className={state.promise === 'due' ? 'promiseDue' : ''}>
          <CalendarDays /><strong>{state.promise === 'due' ? t.due : state.promise === 'upcoming' ? t.upcoming : t.noNote}</strong><ArrowRight />
        </button>
        <button type="button" onClick={() => open(selected, 'book')}><BookHeart /><strong>{t.memory}</strong><span>{state.facts}</span><ArrowRight /></button>
        <button type="button" onClick={() => open(selected, state.letters ? 'book' : 'end')}><Mail /><strong>{t.letter}</strong><span>{state.letters ? `${t.letters} ${state.letters}` : ''}</span><ArrowRight /></button>
      </div>
      <div className="homeOtherHeader"><h2>{t.others}</h2><button type="button" onClick={choose}><UsersRound />{t.choose}<ArrowRight /></button></div>
      <div className="homeOthers">
        {others.map(({ id, profile, state: other }) => (
          <button type="button" key={id} className="homeOther" aria-label={`${profile.name} · ${t.choose}`} onClick={() => open(id, 'chat')}>
            <img src={`/${id}.png`} alt="" /><span><strong>{profile.name}</strong><small>{profile.style}</small><small>{other.tracking ? a.phase[other.phase] : ''}{other.promise === 'due' ? ` · ${t.due}` : ''}</small></span><ArrowRight />
          </button>
        ))}
      </div>
      <VoiceSettings lang={lang} />
      <small className="homePrivacy">{t.private}</small>
    </div>
  )
}
