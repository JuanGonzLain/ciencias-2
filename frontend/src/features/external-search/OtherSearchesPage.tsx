// HTML y vista del catálogo de búsquedas externas complementarias.
import boltIcon from '../../assets/icons/figma-a84b041d-259c-4fd4-a0a0-abf171d8492a.svg'
import { AppLayout } from '../../components/layout/AppLayout'
import { PageContainer } from '../../components/layout/PageContainer'
import { NavigationContext } from '../../components/navigation/NavigationContext'
import { FeatureCard } from '../../components/ui/FeatureCard'
import { PageHero } from '../../components/ui/PageHero'

export function OtherSearchesPage() {
  // HTML y vista de las búsquedas externas complementarias.
  return <AppLayout><PageContainer className="catalog-page compact-page">
    <NavigationContext items={[{label:'Inicio',to:'/'},{label:'Búsquedas',to:'/busquedas'},{label:'Externas',to:'/busquedas/externas'},{label:'Otras búsquedas'}]} />
    <PageHero eyebrow="Técnicas especializadas" title="Otras búsquedas" description="Ejecute algoritmos adicionales diseñados para la optimización de accesos secundarios" />
    <div className="prominent-feature"><FeatureCard title="Búsqueda dinámica por transformación de claves" description="Resolución adaptativa de colisiones basada en funciones hash reconfigurables en tiempo de ejecución." iconSrc={boltIcon} to="/busquedas/externas/otras/dinamica" action="Iniciar ejecución" /></div>
  </PageContainer></AppLayout>
}
