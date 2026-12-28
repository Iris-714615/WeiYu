import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/daily')({ component: () => <ProductPage kind="daily" /> })
