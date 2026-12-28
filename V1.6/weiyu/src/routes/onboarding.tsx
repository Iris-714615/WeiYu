import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/onboarding')({ component: () => <ProductPage kind="onboarding" /> })
