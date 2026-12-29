import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Coins,
  CreditCard,
  Shield,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react'
import { useAccountWorkspace } from '../commerce/account-context.tsx'
import { getAuthCopy } from '../commerce/auth/auth-copy.ts'
import { messages, statusLabel } from '../commerce/messages.ts'
import { formatMoney } from '../commerce/order-card.tsx'
import { settingsCopy } from '../commerce/settings-copy.ts'
import { isWeiYuSku, weiYuPlanCopy, weiYuPlanForSku, WEIYU_PLAN_IDS, WEIYU_PLAN_SKUS, type WeiYuPlanId } from '../commerce/weiyu-plan.ts'
import { trackProductEvent } from '../product-data'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'

export const Route = createFileRoute('/account/')({ component: AccountOverviewPage })

function AccountOverviewPage() {
  const { language, service, dashboard, navigateTo, productName } = useAccountWorkspace()
  const copy = messages[language]
  const words = settingsCopy[language]
  const ui = getAuthCopy(language)
  const { space, access, billing } = dashboard
  const settings = space.settings
  const fmt = new Intl.NumberFormat(language)

  const lowBalanceAlert = Boolean(settings?.profile.lowBalance && access.units < 10)
  const frozenDisputeCredits = Math.max(0, Number(access.frozenDisputeCredits ?? 0))
  const recentOrders = billing.orders.slice(0, 3)

  return (
    <div className="space-y-6">
      <WeiYuMemberCard />
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-[var(--heading-weight)] tracking-[var(--heading-tracking)] text-foreground">
          {ui.navOverview}
        </h1>
        <p className="text-sm text-muted-foreground">{ui.overviewSubtitle}</p>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Coins className="size-3.5 text-primary-ink" aria-hidden="true" />
              <span>{copy.credits}</span>
            </CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {fmt.format(access.units)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            <p className="text-xs text-muted-foreground">{words.balance}</p>
            {frozenDisputeCredits > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius-sm)] border border-warning/35 bg-warning/12 px-2.5 py-1.5 text-xs text-warning-ink">
                <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  {words.frozenCreditsHeld.replace('{amount}', fmt.format(frozenDisputeCredits))}
                </span>
                <button
                  type="button"
                  onClick={() => navigateTo('/account/support')}
                  className="font-medium underline underline-offset-2 hover:opacity-85"
                >
                  {words.frozenCreditsAction}
                </button>
              </div>
            )}
            {lowBalanceAlert && (
              <div className="flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-warning/15 px-2.5 py-1.5 text-xs text-foreground">
                <AlertTriangle className="size-3.5 shrink-0 text-warning-ink" aria-hidden="true" />
                <span>{words.low}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Sparkles className="size-3.5 text-primary-ink" aria-hidden="true" />
              <span>{copy.subscriptions}</span>
            </CardDescription>
            <CardTitle className="text-3xl font-semibold tabular-nums">
              {fmt.format(access.subscriptions.length)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {access.features.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {access.features.map(feat => (
                  <Badge key={feat} variant="secondary">
                    {feat === 'no-watermark' || feat === 'watermark_free'
                      ? copy.featureName
                      : feat.replace(/[-_]+/g, ' ')}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                {copy[space.kind]} · {words[space.role]}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <Shield className="size-3.5 text-primary-ink" aria-hidden="true" />
              <span>{words.method}</span>
            </CardDescription>
            <CardTitle className="text-lg">
              {settings ? (settings.method === 'google' ? 'Google' : copy[settings.method]) : copy[space.kind]}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2 pt-0">
            {settings && (
              settings.emailVerified ? (
                <Badge variant="success">
                  <CheckCircle2 className="size-3" aria-hidden="true" />
                  <span>{ui.emailVerifiedBadge}</span>
                </Badge>
              ) : (
                <a
                  href={`/verify-email?lang=${language}`}
                  className="inline-flex rounded-[var(--radius-badge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Badge variant="warning" className="cursor-pointer transition-opacity hover:opacity-85">
                    <AlertTriangle className="size-3" aria-hidden="true" />
                    <span>{ui.emailUnverifiedBadge}</span>
                  </Badge>
                </a>
              )
            )}
            {settings?.linkedGoogle && <Badge variant="secondary">{words.googleLinked}</Badge>}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => navigateTo('/account/billing')}
          className="group flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-card p-4 text-left transition-colors hover:bg-accent/50"
        >
          <div className="space-y-1">
            <CreditCard className="size-4 text-primary-ink" aria-hidden="true" />
            <div className="text-sm font-medium text-foreground">{ui.navBilling}</div>
            <div className="text-xs text-muted-foreground">{ui.quickTopUp}</div>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>

        {(service.canRedeem || space.canRedeem) && (
          <button
            type="button"
            onClick={() => navigateTo('/account/redeem')}
            className="group flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-card p-4 text-left transition-colors hover:bg-accent/50"
          >
            <div className="space-y-1">
              <Ticket className="size-4 text-primary-ink" aria-hidden="true" />
              <div className="text-sm font-medium text-foreground">{ui.navRedeem}</div>
              <div className="text-xs text-muted-foreground">{ui.quickRedeem}</div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => navigateTo('/account/security')}
          className="group flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-card p-4 text-left transition-colors hover:bg-accent/50"
        >
          <div className="space-y-1">
            <Shield className="size-4 text-primary-ink" aria-hidden="true" />
            <div className="text-sm font-medium text-foreground">{ui.navSecurity}</div>
            <div className="text-xs text-muted-foreground">{ui.quickSecurity}</div>
          </div>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>

        {space.teams && (
          <button
            type="button"
            onClick={() => navigateTo('/account/team')}
            className="group flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-border bg-card p-4 text-left transition-colors hover:bg-accent/50"
          >
            <div className="space-y-1">
              <Users className="size-4 text-primary-ink" aria-hidden="true" />
              <div className="text-sm font-medium text-foreground">{ui.navTeam}</div>
              <div className="text-xs text-muted-foreground">{ui.quickTeam}</div>
            </div>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Recent Orders */}
      {space.role === 'owner' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>{copy.orders}</CardTitle>
              <CardDescription>{ui.billingSubtitle}</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigateTo('/account/billing')}
            >
              {ui.navBilling} →
            </Button>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">{copy.emptyOrders}</p>
            ) : (
              <div className="divide-y divide-border/70">
                {recentOrders.map(order => (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <div className="space-y-0.5">
                      <div className="font-medium text-foreground">{productName(order.sku)}</div>
                      <div className="text-xs text-muted-foreground tabular-nums">
                        {new Date(order.created * 1000).toLocaleDateString(language)} ·{' '}
                        <code className="font-mono text-[11px]" title={order.id}>
                          {order.id.length > 18 ? `${order.id.slice(0, 16)}…` : order.id}
                        </code>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 tabular-nums">
                      <span className="font-medium text-foreground">
                        {formatMoney(language, order.currency, order.amount)}
                      </span>
                      <Badge variant={order.status === 'paid' ? 'success' : 'secondary'}>
                        {statusLabel(language, order.status)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}


function WeiYuMemberCard() {
  const { language, service, dashboard, startCheckout, navigateTo } = useAccountWorkspace()
  const [busySku, setBusySku] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const products = dashboard.billing.products.filter(product => isWeiYuSku(product.sku))
  const activeSku = dashboard.access.subscriptions.find(isWeiYuSku)
  const activePlan = activeSku ? weiYuPlanForSku(activeSku) : null
  const configured = products.length > 0
  const copyByLanguage = {
    ja: { eyebrow: 'WeiYu 会員プラン', title: '覚えている相手と、続きから話す。', lead: '思い出と声の手紙を、あなたのアカウントに安全に残します。', local: 'この環境では決済サービスが未設定です。無料体験はそのまま利用できます。', account: 'アカウントに保存される会員状態', manage: '会員プランを管理', unavailable: '決済設定を確認中です。', buy: '申し込む', current: '利用中', busy: '準備中…', error: '決済を開始できませんでした。しばらくしてから再試行してください。' },
    ko: { eyebrow: 'WeiYu 멤버십', title: '기억하는 상대와, 이어서 이야기해요.', lead: '추억과 목소리 편지를 계정에 안전하게 보관해요.', local: '이 환경에는 결제 서비스가 아직 연결되지 않았어요. 무료 체험은 계속 사용할 수 있어요.', account: '계정에 저장되는 멤버십 상태', manage: '멤버십 관리', unavailable: '결제 설정을 확인하는 중이에요.', buy: '시작하기', current: '이용 중', busy: '준비 중…', error: '결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.' },
    zh: { eyebrow: '未语会员', title: '让关系有连续性，也有归属感。', lead: '记忆和语音信会绑定到你的账户，换设备也能继续。', local: '当前环境还没有接入支付服务，免费体验仍可使用。', account: '会员状态由账户服务确认', manage: '管理会员方案', unavailable: '正在检查支付配置。', buy: '开始订阅', current: '当前方案', busy: '准备中…', error: '暂时无法开始支付，请稍后重试。' },
    en: { eyebrow: 'WeiYu membership', title: 'Keep the relationship going.', lead: 'Your memories and voice letters stay with your account across devices.', local: 'Payments are not configured on this environment yet. Free access remains available.', account: 'Membership status is confirmed by your account', manage: 'Manage membership', unavailable: 'Checking payment configuration.', buy: 'Subscribe', current: 'Current plan', busy: 'Preparing…', error: 'Checkout could not start. Please try again shortly.' },
  } as Record<string, { eyebrow: string; title: string; lead: string; local: string; account: string; manage: string; unavailable: string; buy: string; current: string; busy: string; error: string }>
  const copy = copyByLanguage[language] ?? copyByLanguage.en

  async function beginCheckout(sku: string, plan: WeiYuPlanId) {
    setCheckoutError('')
    setBusySku(sku)
    trackProductEvent('checkout_started', { sku, plan, language })
    try {
      await startCheckout(sku)
    } catch {
      setCheckoutError(copy.error)
      trackProductEvent('checkout_failed', { sku, plan, language })
    } finally {
      setBusySku('')
    }
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-primary/20 bg-gradient-to-br from-primary/8 via-card to-card p-5 shadow-sm sm:p-6" aria-labelledby="weiyu-membership-title">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary-ink">{copy.eyebrow}</p>
          <h2 id="weiyu-membership-title" className="font-display text-2xl font-[var(--heading-weight)] tracking-[var(--heading-tracking)] text-foreground">{copy.title}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.lead}</p>
          <p className="text-xs text-muted-foreground">{service.status === 'local' ? copy.local : copy.account}</p>
        </div>
        <Button type="button" variant="outline" onClick={() => navigateTo('/account/billing')}>{copy.manage} <ArrowRight className="ml-1 size-3.5" aria-hidden="true" /></Button>
      </div>

      {!configured && <div className="mt-4 rounded-[var(--radius-sm)] border border-warning/35 bg-warning/10 px-3 py-2.5 text-xs text-warning-ink">{service.status === 'local' ? copy.local : copy.unavailable}</div>}
      {checkoutError && <div role="alert" className="mt-4 rounded-[var(--radius-sm)] border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive-ink">{checkoutError}</div>}

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {WEIYU_PLAN_IDS.map(plan => {
          const sku = WEIYU_PLAN_SKUS[plan]
          const product = products.find(item => item.sku === sku)
          const planCopy = weiYuPlanCopy(language, plan)
          const isCurrent = activePlan === plan
          return (
            <article key={plan} className={`rounded-[var(--radius-card)] border p-4 ${isCurrent ? 'border-primary/50 bg-primary/8' : 'border-border bg-card/70'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">{planCopy.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{planCopy.tagline}</p>
                </div>
                {isCurrent && <Badge variant="success">{copy.current}</Badge>}
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                {planCopy.highlights.map(highlight => <li key={highlight} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary-ink" aria-hidden="true" />{highlight}</li>)}
              </ul>
              <div className="mt-4 flex items-center justify-between gap-3">
                <strong className="text-sm text-foreground">{product ? formatMoney(language, product.currency, product.amount) + ' / 月' : copy.unavailable}</strong>
                {product?.available && !isCurrent ? (
                  <Button type="button" size="sm" disabled={busySku === sku} onClick={() => void beginCheckout(sku, plan)}>{busySku === sku ? copy.busy : copy.buy}</Button>
                ) : isCurrent ? (
                  <Button type="button" size="sm" variant="outline" onClick={() => navigateTo('/account/billing')}>{copy.manage}</Button>
                ) : null}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
