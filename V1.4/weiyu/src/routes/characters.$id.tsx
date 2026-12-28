import { createFileRoute } from '@tanstack/react-router'
import { ProductPage, resolvePerson } from '../ProductPages'

export const Route = createFileRoute('/characters/$id')({ component: () => <ProductPage kind="character" characterId={resolvePerson(Route.useParams().id)} /> })
