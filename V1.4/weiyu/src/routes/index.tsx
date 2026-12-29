import { ids, type Person } from '../cast'
import type { Lang } from '../words'
import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'
import { Room } from '../Room'
import { routeHead } from '../route-head'
import { siteSeo, officialDemo, testProtection } from '../studio/site'

export const Route = createFileRoute('/')({
  head: ({ match }) => routeHead({ match, title: siteSeo.title || '未語 WeiYu', siteName: siteSeo.siteName || '未語 WeiYu', description: siteSeo.description, siteUrl: siteSeo.siteUrl, canonicalPath: '/', ogImage: siteSeo.ogImage, twitterCard: siteSeo.twitterCard, robots: { officialDemo, testProtection } }),
  validateSearch: (search: Record<string, unknown>): { person?: Person; view?: 'characters' | 'chat' | 'home'; lang?: Lang } => ({
    person: ids.find(id => id === search.person),
    view: search.view === 'characters' || search.view === 'chat' || search.view === 'home' ? search.view : undefined,
    lang: ['ja', 'ko', 'zh', 'en'].find((lang) => lang === search.lang) as Lang | undefined,
  }),
  component: () => {
    const { view, person, lang } = Route.useSearch()
    return view ? <Room view={view} person={person} initialLang={lang} /> : <ProductPage kind="landing" />
  },
  headers: () => ({ 'Cache-Control': 'private, no-store', Vary: 'Accept-Language' }),
})
