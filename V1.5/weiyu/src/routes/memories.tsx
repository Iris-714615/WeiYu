import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/memories')({ component: () => <ProductPage kind="memories" /> })
