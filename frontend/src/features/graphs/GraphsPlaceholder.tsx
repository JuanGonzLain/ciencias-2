import { AppLayout } from '../../components/layout/AppLayout'
import { PageContainer } from '../../components/layout/PageContainer'
import { BackLink } from '../../components/navigation/BackLink'
import { PageHero } from '../../components/ui/PageHero'

export function GraphsPlaceholder() {
  return <AppLayout><PageContainer className="placeholder-page"><BackLink to="/" /><PageHero eyebrow="Estructuras de grafos" title="Teoría de grafos" description="Este módulo está reservado para una fase posterior del proyecto." /></PageContainer></AppLayout>
}
