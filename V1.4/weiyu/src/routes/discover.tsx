import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/discover')({ component: () => <ProductPage kind="discover" /> })
