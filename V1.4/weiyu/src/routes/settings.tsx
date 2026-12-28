import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/settings')({ component: () => <ProductPage kind="settings" /> })
