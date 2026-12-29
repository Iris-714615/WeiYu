import { ids, type Person } from '../cast'
import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'
import { Room } from '../Room'
import { routeHead } from '../route-head'
import { siteSeo, officialDemo, testProtection } from '../studio/site'

export const Route = createFileRoute('/')({
  head: ({ match }) => routeHead({ match, title: siteSeo.title || '未語 WeiYu', siteName: siteSeo.siteName || '未語 WeiYu', description: siteSeo.description, siteUrl: siteSeo.siteUrl, canonicalPath: '/', ogImage: siteSeo.ogImage, twitterCard: siteSeo.twitterCard, robots: { officialDemo, testProtection } }),
  validateSearch: (search: Record<string, unknown>): { person?: Person; view?: 'characters' | 'chat' | 'home' } => ({ person: ids.find(id => id === search.person), view: search.view === 'characters' || search.view === 'chat' || search.view === 'home' ? search.view : undefined }),
  component: () => {
    const { view, person } = Route.useSearch()
    return view ? <Room view={view} person={person} /> : <ProductPage kind="landing" />
  },
  headers: () => ({ 'Cache-Control': 'private, no-store', Vary: 'Accept-Language' }),
})
