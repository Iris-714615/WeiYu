import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Check, Crown } from 'lucide-react'
import { ids, persona, type Person } from './cast'
import { membershipPlanName, readMembership, type MembershipPlan } from './membership'
import { changePreview } from './subscription-lifecycle'
import { createCheckoutIntent, forgetCheckoutIntent, readCheckoutIntent } from './billing'
import { capacity, resolveEntitlements } from './entitlements'
import { memoryKey, migrateRelationship } from './bond'
import { trackProductEvent } from './product-data'
import type { Entry } from './album'
import type { Lang } from './words'
import { WEIYU_PLAN_SKUS } from './commerce/weiyu-plan'

const copy = {
  ja: {
    title: 'どの夜も、あとから聴き返せるように。',
    detail: '相手ごとに思い出と声の手紙を残せます。2つのプランで7日間の無料体験を共有します。体験中は請求されず、有料プランの料金と更新条件は決済画面で確認できます。',
    states: { free: '無料で利用中', preview: '無料体験中', paused: '体験を一時停止中', expired: '無料体験は終了しました', active: 'メンバーシップ利用中' },
    until: '体験終了', pause: '無料に戻す', resume: '体験を再開', start: '7日間無料で試す', change: 'このプランに変更', checkout: 'ログインして決済へ', current: '利用中',
    memory: '思い出', letter: '声の手紙', all: '4人全員と会話', each: '相手ごとの保存枠', manage: '思い出を整理',
    keep: 'プランを変更しても終了日は変わりません。保存済みの内容はいつでも見返せます。非表示の記録も保存枠に含まれます。',
    save: '希望を保存', saved: '希望のプラン', remove: '取り消す', chat: '話す', failure: '保存できませんでした。端末の空き容量をご確認ください。',
    prices: ['¥0', '¥480 / 月', '¥980 / 月'],
  },
  ko: {
    title: '다시 듣고 싶은 밤을 남겨요.',
    detail: '상대별로 기억과 목소리 편지를 보관해요. 두 플랜이 7일 무료 체험을 함께 사용해요. 체험 중에는 청구되지 않고, 유료 플랜의 가격과 갱신 조건은 결제 화면에서 확인할 수 있어요.',
    states: { free: '무료 이용 중', preview: '무료 체험 중', paused: '체험 일시 중지', expired: '무료 체험이 끝났어요', active: '멤버십 이용 중' },
    until: '체험 종료', pause: '무료로 돌아가기', resume: '체험 다시 시작', start: '7일 무료 체험', change: '이 플랜으로 변경', checkout: '로그인하고 결제하기', current: '이용 중',
    memory: '기억', letter: '목소리 편지', all: '네 명 모두와 대화', each: '상대별 보관 한도', manage: '기억 정리하기',
    keep: '플랜을 바꿔도 종료일은 그대로예요. 저장한 내용은 언제든 다시 볼 수 있어요. 숨긴 기록도 보관 한도에 포함돼요.',
    save: '희망 플랜 저장', saved: '희망 플랜', remove: '취소', chat: '대화하기', failure: '저장하지 못했어요. 기기의 저장 공간을 확인해 주세요.',
    prices: ['₩0', '₩4,900 / 월', '₩9,900 / 월'],
  },
  zh: {
    title: '把想重听的夜晚留下来。',
    detail: '每位角色都有自己的回忆册和语音信。两档方案共用 7 天免费体验，体验期间不会扣费，付费方案的价格和续费条件会在结算页明确展示。',
    states: { free: '免费使用中', preview: '免费体验中', paused: '体验已暂停', expired: '免费体验已结束', active: '会员方案生效中' },
    until: '体验截止', pause: '暂停体验，回到免费版', resume: '恢复体验', start: '免费体验 7 天', change: '切换到此方案', checkout: '登录后继续结算', current: '正在使用',
    memory: '记忆', letter: '语音信', all: '四位角色均可聊天', each: '每位角色可保存', manage: '整理回忆册',
    keep: '暂停或切换方案共用原截止时间。已有内容随时可以回看和重听，隐藏的记录也计入保存额度。',
    save: '保存意向', saved: '已保存的意向', remove: '取消意向', chat: '去聊天', failure: '保存失败，请检查浏览器存储空间。',
    prices: ['¥0', '¥32 / 月', '¥68 / 月'],
  },
  en: {
    title: 'Keep the nights you want to hear again.',
    detail: 'Each companion has a separate album. Both plans share one seven-day preview. You are not charged during the preview. Paid-plan pricing and renewal terms are shown at checkout.',
    states: { free: 'Free plan', preview: 'Free preview', paused: 'Preview paused', expired: 'Preview ended', active: 'Membership active' },
    until: 'Preview ends', pause: 'Pause and return to Free', resume: 'Resume preview', start: 'Try free for 7 days', change: 'Switch plan', checkout: 'Sign in to continue', current: 'Current plan',
    memory: 'Memories', letter: 'Voice letters', all: 'Chat with all four companions', each: 'Storage per companion', manage: 'Manage album',
    keep: 'Pausing or switching keeps the original end date. Everything you saved remains available to read and replay. Hidden records count toward storage.',
    save: 'Save preference', saved: 'Saved preference', remove: 'Remove', chat: 'Chat', failure: 'Could not save. Check your browser storage.',
    prices: ['$0', '$4.99 / mo', '$9.99 / mo'],
  },
}

const plans: MembershipPlan[] = ['free', 'plus', 'premium']
function usage(id: Person) {
  try {
    migrateRelationship(id)
    const entries: Entry[] = JSON.parse(localStorage.getItem(memoryKey(id)) ?? '[]')
    return { id, memories: entries.filter(item => item.kind === 'fact').length, letters: entries.filter(item => item.kind === 'letter').length }
  } catch { return { id, memories: 0, letters: 0 } }
}

export function AccountPage({ lang }: { lang: Lang }) {
  const t = copy[lang]
  const [membership, setMembership] = useState(() => readMembership())
  const [intent, setIntent] = useState(readCheckoutIntent)
  const [person, setPerson] = useState<Person>('nagi')
  const [records, setRecords] = useState(() => ids.map(id => ({ id, memories: 0, letters: 0 })))
  const [failed, setFailed] = useState(false)
  const refresh = useCallback(() => {
    setMembership(readMembership())
    setIntent(readCheckoutIntent())
    setRecords(ids.map(usage))
  }, [])
  useEffect(() => {
    setPerson(ids.find(id => id === localStorage.getItem('weiyu.person')) ?? 'nagi')
    refresh()
    window.addEventListener('storage', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])
  useEffect(() => {
    if (!membership.expiresAt || membership.status === 'expired') return
    const timer = setTimeout(refresh, Math.max(0, Date.parse(membership.expiresAt) - Date.now()) + 50)
    return () => clearTimeout(timer)
  }, [refresh, membership.expiresAt, membership.status])
  useEffect(() => { trackProductEvent('account_viewed', { language: lang }) }, [lang])
  function update(action: () => void) {
    try {
      action()
      refresh()
      setFailed(false)
    } catch { setFailed(true) }
  }
  const limits = resolveEntitlements(membership)
  const selected = records.find(row => row.id === person) ?? records[0]
  const active = membership.status === 'preview'
  const expired = membership.status === 'expired'
  const until = membership.expiresAt && new Date(membership.expiresAt).toLocaleString(lang, {dateStyle: 'medium', timeStyle: 'short'})
  return <section className="product-section page-section plans-page">
    <div className="page-heading"><p className="product-eyebrow"><Crown size={16} /> WeiYu</p><h1>{t.title}</h1><p>{t.detail}</p></div>
    <div className="membership-status-card" aria-live="polite">
      <div className="membership-status-copy">
        <p className="product-eyebrow">{t.states[membership.status]}</p>
        <h2>{membershipPlanName(lang, limits.plan)}</h2>
        {until && !expired && <p>{t.until} · <time dateTime={membership.expiresAt!}>{until}</time></p>}
        <p>{t.keep}</p>
      </div>
      <div className="membership-status-side">
        {active && <button className="button-quiet" type="button" onClick={() => update(() => changePreview('free', lang))}>{t.pause}</button>}
        {membership.status === 'paused' && <button className="button-primary" type="button" onClick={() => update(() => changePreview('resume', lang))}>{t.resume} · {membershipPlanName(lang, membership.plan)}</button>}
        <a href={`/memories?lang=${lang}`}>{t.manage}<ArrowRight size={14} /></a>
      </div>
      <div className="album-usage">
        <div className="usage-people">{ids.map(id => <button key={id} type="button" aria-pressed={person === id} onClick={() => setPerson(id)}><img src={`/${id}.png`} alt="" />{persona(lang,id).name}</button>)}</div>
        {(['memories','letters'] as const).map(kind => <label key={kind}>
          <span>{kind === 'letters' ? t.letter : t.memory} <b>{selected[kind]} / {limits[kind]}</b></span>
          <progress max={limits[kind]} value={Math.min(selected[kind], limits[kind])} />
        </label>)}
      </div>
    </div>
    {failed && <p role="alert">{t.failure}</p>}
    <div className="plan-grid">{plans.map((plan, index) => {
      const current = plan === limits.plan
      const label = membership.status === 'free' ? t.start : membership.status === 'paused' && membership.plan === plan ? t.resume : t.change
      return <article key={plan} className={`plan-card${current ? ' featured' : ''}`} data-plan={plan}>
        <h2>{membershipPlanName(lang, plan)}</h2><p>{t.each}</p><strong>{t.prices[index]}</strong>
        <ul><li><Check size={15} />{t.all}</li><li><Check size={15} />{t.memory} · {capacity[plan].memories}</li><li><Check size={15} />{t.letter} · {capacity[plan].letters}</li></ul>
        {current ? <a className="button-primary" href={`/?view=chat&person=${person}&lang=${lang}`}>{t.current} · {t.chat}<ArrowRight size={15}/></a>
          : <button type="button" className="button-quiet" aria-label={plan === 'free' ? t.pause : expired ? t.states.expired : membership.status === 'free' ? t.checkout : label} onClick={() => update(() => {
            if (plan === 'free') {
              changePreview(plan, lang)
              return
            }
            createCheckoutIntent(plan, lang)
            const returnTo = `/account/billing?lang=${encodeURIComponent(lang)}&sku=${encodeURIComponent(WEIYU_PLAN_SKUS[plan])}`
            window.location.assign(`/sign-in?lang=${encodeURIComponent(lang)}&returnTo=${encodeURIComponent(returnTo)}`)
          })} disabled={expired}>{plan === 'free' ? t.pause : expired ? t.states.expired : membership.status === 'free' ? t.checkout : label}</button>}
        {plan !== 'free' && <button type="button" className="save-interest" aria-label={intent?.plan === plan ? `${t.saved} · ${t.remove}` : t.save} aria-pressed={intent?.plan === plan} onClick={() => update(() => {
          if (intent?.plan === plan) forgetCheckoutIntent()
          else createCheckoutIntent(plan, lang)
          trackProductEvent('plan_preference', { plan, saved: intent?.plan !== plan, language: lang })
        })}>{intent?.plan === plan ? `${t.saved} · ${t.remove}` : t.save}</button>}
      </article>
    })}</div>
  </section>
}

