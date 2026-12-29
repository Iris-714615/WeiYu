import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/plans')({
  component: () => <ProductPage kind="account" />,
  headers: () => ({ 'Cache-Control': 'private, no-store', Vary: 'Accept-Language' }),
})
