// HTML y vista del menú de búsquedas organizadas en archivos externos.
import folderIcon from '../../assets/icons/figma-d8ac438a-c62d-4c78-befd-bb69e5efa5cf.svg'
import searchIcon from '../../assets/icons/figma-24db40fe-6b7e-48f3-b264-4b92e19d3aa6.svg'
import arrowIcon from '../../assets/icons/figma-9b38176c-4366-462d-bd07-964f3bb4b561.svg'
import { AppLayout } from '../../components/layout/AppLayout'
import { PageContainer } from '../../components/layout/PageContainer'
import { NavigationContext } from '../../components/navigation/NavigationContext'
import { FeatureCard } from '../../components/ui/FeatureCard'
import { PageHero } from '../../components/ui/PageHero'

const options = [
  ['Búsquedas por índices','Índices primarios, secundarios y multinivel para localizar registros sin recorrer el archivo completo.','/busquedas/externas/indices',folderIcon],
  ['Búsquedas por bloques','Bloques estáticos y dinámicos, incluyendo sus métodos de expansión.','/busquedas/externas/bloques',searchIcon],
  ['Transformación de claves','Funciones hash que convierten una clave en una posición de almacenamiento.','/busquedas/externas/transformacion',arrowIcon],
] as const

export function ExternalSearchPage() {
  // HTML y vista de las categorías de búsqueda externa.
  return <AppLayout><PageContainer className="catalog-page">
    <NavigationContext items={[{label:'Inicio',to:'/'},{label:'Búsquedas',to:'/busquedas'},{label:'Externas'}]} />
    <PageHero eyebrow="Búsquedas externas" title="Índices externos" description="Consulte recursos de almacenamiento fuera de la memoria principal" />
    <section className="feature-grid" aria-label="Búsquedas externas">{options.map(([title,description,to,icon]) => <FeatureCard key={to} title={title} description={description} to={to} iconSrc={icon} />)}</section>
  </PageContainer></AppLayout>
}
