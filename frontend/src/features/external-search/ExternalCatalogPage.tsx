import folderIcon from '../../assets/icons/figma-d8ac438a-c62d-4c78-befd-bb69e5efa5cf.svg'
import searchIcon from '../../assets/icons/figma-24db40fe-6b7e-48f3-b264-4b92e19d3aa6.svg'
import arrowIcon from '../../assets/icons/figma-9b38176c-4366-462d-bd07-964f3bb4b561.svg'
import { AppLayout } from '../../components/layout/AppLayout'
import { PageContainer } from '../../components/layout/PageContainer'
import { NavigationContext } from '../../components/navigation/NavigationContext'
import { FeatureCard } from '../../components/ui/FeatureCard'
import { PageHero } from '../../components/ui/PageHero'

interface Option { title: string; description: string; to: string; icon: string }
interface Props { eyebrow: string; title: string; description: string; currentLabel: string; parent?: { label: string; to: string }; options: Option[] }

/** Un solo catálogo evita repetir la misma estructura visual en cada nivel. */
function ExternalCatalog({ eyebrow, title, description, currentLabel, parent, options }: Props) {
  const items = [
    { label: 'Inicio', to: '/' },
    { label: 'Externas', to: '/busquedas/externas' },
    ...(parent ? [parent] : []),
    { label: currentLabel },
  ]

  return <AppLayout><PageContainer className="catalog-page">
    <NavigationContext items={items} />
    <PageHero eyebrow={eyebrow} title={title} description={description} />
    <section className="feature-grid" aria-label={title}>{options.map((option) =>
      <FeatureCard key={option.to} {...option} iconSrc={option.icon} action="Ver categoría" />,
    )}</section>
  </PageContainer></AppLayout>
}

export function IndexesCatalogPage() {
  return <ExternalCatalog eyebrow="Estructuras auxiliares" title="Búsquedas por índices" description="Elige el tipo de índice utilizado para localizar los registros." currentLabel="Índices" options={[
    { title: 'Índice primario', description: 'El archivo se ordena por su clave principal y el índice señala cada bloque.', to: '/busquedas/externas/indices/primario', icon: searchIcon },
    { title: 'Índice secundario', description: 'Permite buscar por campos distintos de la clave de ordenamiento.', to: '/busquedas/externas/indices/secundario', icon: arrowIcon },
    { title: 'Índice multinivel', description: 'Varios niveles reducen el espacio hasta encontrar el bloque candidato.', to: '/busquedas/externas/indices/multinivel', icon: folderIcon },
  ]} />
}

export function BlocksCatalogPage() {
  return <ExternalCatalog eyebrow="Organización física" title="Búsquedas por bloques" description="Elige si la estructura conserva un tamaño fijo o crece durante las inserciones." currentLabel="Bloques" options={[
    { title: 'Bloques estáticos', description: 'La organización y capacidad se definen al crear la estructura.', to: '/busquedas/externas/bloques/estaticos', icon: folderIcon },
    { title: 'Bloques dinámicos', description: 'La estructura agrega o divide bloques cuando necesita espacio.', to: '/busquedas/externas/bloques/dinamicos', icon: arrowIcon },
  ]} />
}

export function StaticBlocksCatalogPage() {
  return <ExternalCatalog eyebrow="Capacidad definida" title="Bloques estáticos" description="Métodos que trabajan con una organización estable de bloques." currentLabel="Estáticos" parent={{ label: 'Bloques', to: '/busquedas/externas/bloques' }} options={[
    { title: 'Secuencial indexada', description: 'Selecciona un bloque mediante un índice disperso y recorre sus registros.', to: '/busquedas/externas/bloques/estaticos/secuencial', icon: searchIcon },
    { title: 'Binaria externa', description: 'Busca sobre el índice y dentro del bloque seleccionado.', to: '/busquedas/externas/bloques/estaticos/binaria', icon: arrowIcon },
  ]} />
}

export function DynamicBlocksCatalogPage() {
  return <ExternalCatalog eyebrow="Crecimiento bajo demanda" title="Bloques dinámicos" description="Estrategias para ampliar la estructura cuando sus bloques se llenan." currentLabel="Dinámicos" parent={{ label: 'Bloques', to: '/busquedas/externas/bloques' }} options={[
    { title: 'Encadenamiento y overflow', description: 'Enlaza bloques de desbordamiento al bloque primario.', to: '/busquedas/externas/bloques/dinamicos/encadenamiento', icon: folderIcon },
    { title: 'Hashing extensible', description: 'Duplica el directorio y divide el bucket desbordado.', to: '/busquedas/externas/bloques/dinamicos/extensible', icon: arrowIcon },
    { title: 'Hashing lineal', description: 'Divide buckets gradualmente sin duplicar el directorio.', to: '/busquedas/externas/bloques/dinamicos/lineal', icon: searchIcon },
    { title: 'División de bloques', description: 'Redistribuye registros al alcanzar la capacidad.', to: '/busquedas/externas/bloques/dinamicos/division', icon: folderIcon },
  ]} />
}

export function KeyTransformationsCatalogPage() {
  return <ExternalCatalog eyebrow="Funciones hash" title="Transformación de claves" description="Elige cómo convertir una clave en una posición de almacenamiento." currentLabel="Transformación" options={[
    { title: 'Módulo', description: 'Utiliza el residuo de dividir la clave por el tamaño.', to: '/busquedas/externas/transformacion/modulo', icon: searchIcon },
    { title: 'Truncamiento', description: 'Utiliza una parte significativa de los dígitos.', to: '/busquedas/externas/transformacion/truncamiento', icon: arrowIcon },
    { title: 'Plegamiento', description: 'Divide la clave en partes y después las combina.', to: '/busquedas/externas/transformacion/plegamiento', icon: folderIcon },
    { title: 'Cuadrado medio', description: 'Extrae los dígitos centrales de la clave al cuadrado.', to: '/busquedas/externas/transformacion/cuadrado-medio', icon: searchIcon },
  ]} />
}
