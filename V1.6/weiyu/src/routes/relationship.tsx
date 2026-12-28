import { createFileRoute } from '@tanstack/react-router'
import { ProductPage } from '../ProductPages'

export const Route = createFileRoute('/relationship')({ component: () => <ProductPage kind="relationship" /> })
