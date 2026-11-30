// HTML y vista del catálogo de búsquedas internas en memoria.
import alignIcon from '../../assets/icons/figma-8352d33a-40d7-4b97-b7be-5fcca61a8cda.svg'
import binaryIcon from '../../assets/icons/figma-0e79cb6d-a553-4d7f-89ae-edde02e3022e.svg'
import keyIcon from '../../assets/icons/figma-e5ba3982-b516-48ac-9d25-d044bebe5a1c.svg'
import percentIcon from '../../assets/icons/figma-5fb1e148-c7cc-44f8-b0b5-b06031f89906.svg'
import branchIcon from '../../assets/icons/figma-8f70ff92-d351-4fa3-b472-022e8585340f.svg'
import layersIcon from '../../assets/icons/figma-40a4de7c-49b5-47c7-8878-99a6b06ebb41.svg'
import { AppLayout } from '../../components/layout/AppLayout'
import { PageContainer } from '../../components/layout/PageContainer'
import { NavigationContext } from '../../components/navigation/NavigationContext'
import { ListCard } from '../../components/ui/ListCard'
import { PageHero } from '../../components/ui/PageHero'

const algorithms = [
  ['lineal','Búsqueda Secuencial (Lineal)','Sequential (Linear) Search','Exploración uno a uno desde el inicio de la estructura. Ideal para datos no ordenados y listas enlazadas.','O(n)',alignIcon],
  ['binaria','Búsqueda Binaria','Binary Search','Divide y vencerás sobre arreglos previamente ordenados. Reduce drásticamente el espacio de búsqueda.','O(log n)',binaryIcon],
  ['hash','Funciones Hash','Hash Functions','Asociación directa de claves a índices mediante funciones dispersas con manejo eficiente de colisiones.','O(1)',keyIcon],
  ['residuos','Búsqueda por Residuos','Residue Search','Técnica matemática modular enfocada en la distribución uniforme y direccionamiento de almacenamiento secundario.','O(1) avg',percentIcon],
  ['trie-binario','Trie Binario','Binary Trie','Organiza claves enteras por sus bits y comparte los prefijos binarios comunes dentro del mismo recorrido.','O(b)',branchIcon],
  ['huffman','Compresión de Huffman','Huffman Coding','Construye un árbol de frecuencias y genera códigos binarios de longitud variable sin pérdida de información.','O(n log n)',layersIcon],
  ['residuos-multiples','Búsqueda de Residuos Múltiples','Multiple Residue Search','Variación avanzada para mitigar colisiones críticas utilizando un conjunto jerárquico de funciones modulares.','O(1)*',layersIcon],
] as const

export function InternalSearchPage() {
  // HTML y vista de las categorías de búsqueda interna.
  return <AppLayout><PageContainer className="catalog-page">
    <NavigationContext items={[{label:'Inicio',to:'/'},{label:'Búsquedas',to:'/busquedas'},{label:'Internas'}]} />
    <PageHero eyebrow="Búsquedas internas" title="Algoritmos de búsqueda" description="Seleccione una de las siguientes técnicas clásicas de búsqueda en memoria principal" />
    <section className="list-stack" aria-label="Algoritmos internos">{algorithms.map(([slug,title,subtitle,description,badge,icon]) => <ListCard key={slug} title={title} subtitle={subtitle} description={description} badge={badge} icon={<img src={icon} alt="" />} to={`/busquedas/internas/${slug}`} />)}</section>
  </PageContainer></AppLayout>
}
