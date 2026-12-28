import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'
import { Room } from '../Room'
import { routeHead } from '../route-head'
import { siteSeo, officialDemo, testProtection } from '../studio/site'

export const Route = createFileRoute('/')({
  head: ({ match }) => routeHead({ match, title: siteSeo.title || '未語 WeiYu', siteName: siteSeo.siteName || '未語 WeiYu', description: siteSeo.description, siteUrl: siteSeo.siteUrl, canonicalPath: '/', ogImage: siteSeo.ogImage, twitterCard: siteSeo.twitterCard, robots: { officialDemo, testProtection } }),
  validateSearch: (search: Record<string, unknown>): { view?: 'characters' | 'chat' | 'home' } => ({ view: search.view === 'characters' || search.view === 'chat' || search.view === 'home' ? search.view : undefined }),
  component: () => {
    const view = Route.useSearch().view
    return view ? <Room view={view} /> : <ProductPage kind="landing" />
  },
  headers: () => ({ 'Cache-Control': 'private, no-store', Vary: 'Accept-Language' }),
})
