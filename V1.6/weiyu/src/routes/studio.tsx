import { createFileRoute, redirect } from '@tanstack/react-router'
import { buildHeadMeta } from '../seo'
import { officialDemo, siteSeo, testProtection } from '../studio/site'

const defaultTitle = officialDemo ? 'A7s Builder' : (siteSeo.title || 'Launch Studio')

export const Route = createFileRoute('/studio')({
  head: () => buildHeadMeta({
    title: `Studio · ${officialDemo ? 'A7s Builder' : (siteSeo.siteName || defaultTitle)}`,
    siteName: officialDemo ? 'A7s Builder' : (siteSeo.siteName || defaultTitle),
    description: siteSeo.description,
    siteUrl: siteSeo.siteUrl,
    canonicalPath: '/studio',
    ogImage: siteSeo.ogImage,
    twitterCard: siteSeo.twitterCard,
    robots: { officialDemo, testProtection },
  }),
  beforeLoad: () => {
    throw redirect({ to: '/', search: { view: 'characters' }, replace: true })
  },
  headers: () => ({ 'Cache-Control': 'private, no-store', Vary: 'Accept-Language' }),
})
