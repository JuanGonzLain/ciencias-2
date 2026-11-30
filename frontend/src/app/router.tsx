// Define las rutas de la aplicación y sus páginas correspondientes.
import { createHashRouter, Navigate } from 'react-router-dom'
import { GraphsPlaceholder } from '../features/graphs/GraphsPlaceholder'
import { DynamicBlocksPage } from '../features/external-search/dynamic-blocks/DynamicBlocksPage'
import { DynamicBlocksTotalsPage } from '../features/external-search/dynamic-blocks-totals/DynamicBlocksTotalsPage'
import { ExternalSearchPage } from '../features/external-search/ExternalSearchPage'
import {
  BlocksCatalogPage,
  DynamicBlocksCatalogPage,
  IndexesCatalogPage,
  KeyTransformationsCatalogPage,
  StaticBlocksCatalogPage,
} from '../features/external-search/ExternalCatalogPage'
import { MultilevelBlockPage } from '../features/external-search/multilevel-blocks/MultilevelBlockPage'
import { SecondaryIndexPage } from '../features/external-search/secondary-index/SecondaryIndexPage'
import { IndexedSequentialPage } from '../features/external-search/indexed-sequential/IndexedSequentialPage'
import { ExternalBinaryPage } from '../features/external-search/binary-external/ExternalBinaryPage'
import { InternalSearchPage } from '../features/internal-search/InternalSearchPage'
import { LinearSearchPage } from '../features/internal-search/classic/linear/LinearSearchPage'
import { BinarySearchPage } from '../features/internal-search/classic/binary/BinarySearchPage'
import { HashMapPage } from '../features/internal-search/classic/hash-map/HashMapPage'
import { MultipleResiduePage } from '../features/internal-search/classic/multiple-residue/MultipleResiduePage'
import { BinaryTriePage } from '../features/internal-search/trees/binary-trie/BinaryTriePage'
import { HuffmanPage } from '../features/internal-search/trees/huffman/HuffmanPage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { SearchesPage } from '../pages/SearchesPage'
import { SectionPlaceholder } from '../pages/SectionPlaceholder'

// El hash mantiene toda la navegación dentro de index.html. Así la versión
// compilada funciona tanto en un servidor como al abrirla directamente.
export const router = createHashRouter([
  { path: '/', element: <HomePage /> },
  { path: '/busquedas', element: <SearchesPage /> },
  { path: '/busquedas/internas', element: <InternalSearchPage /> },
  { path: '/busquedas/internas/lineal', element: <LinearSearchPage /> },
  { path: '/busquedas/internas/binaria', element: <BinarySearchPage /> },
  { path: '/busquedas/internas/hash', element: <HashMapPage /> },
  { path: '/busquedas/internas/residuos', element: <HashMapPage residueMode /> },
  { path: '/busquedas/internas/residuos-multiples', element: <MultipleResiduePage /> },
  { path: '/busquedas/internas/trie-binario', element: <BinaryTriePage /> },
  { path: '/busquedas/internas/huffman', element: <HuffmanPage /> },
  { path: '/busquedas/internas/:algorithm', element: <SectionPlaceholder title="Visualizador de búsqueda" /> },
  { path: '/busquedas/externas', element: <ExternalSearchPage /> },
  { path: '/busquedas/externas/indices', element: <IndexesCatalogPage /> },
  { path: '/busquedas/externas/indices/primario', element: <IndexedSequentialPage /> },
  { path: '/busquedas/externas/indices/secundario', element: <SecondaryIndexPage /> },
  { path: '/busquedas/externas/indices/multinivel', element: <MultilevelBlockPage /> },
  { path: '/busquedas/externas/bloques', element: <BlocksCatalogPage /> },
  { path: '/busquedas/externas/bloques/estaticos', element: <StaticBlocksCatalogPage /> },
  { path: '/busquedas/externas/bloques/estaticos/secuencial', element: <IndexedSequentialPage /> },
  { path: '/busquedas/externas/bloques/estaticos/binaria', element: <ExternalBinaryPage /> },
  { path: '/busquedas/externas/bloques/dinamicos', element: <DynamicBlocksCatalogPage /> },
  { path: '/busquedas/externas/bloques/dinamicos/totales', element: <DynamicBlocksTotalsPage /> },
  { path: '/busquedas/externas/bloques/dinamicos/parciales', element: <SectionPlaceholder title="Bloques dinámicos parciales" /> },
  { path: '/busquedas/externas/bloques/dinamicos/encadenamiento', element: <DynamicBlocksPage /> },
  { path: '/busquedas/externas/bloques/dinamicos/:strategy', element: <SectionPlaceholder title="Método de expansión dinámica" /> },
  { path: '/busquedas/externas/transformacion', element: <KeyTransformationsCatalogPage /> },
  { path: '/busquedas/externas/transformacion/:method', element: <SectionPlaceholder title="Método de transformación de claves" /> },

  // Compatibilidad con las rutas utilizadas antes de reorganizar el catálogo.
  { path: '/busquedas/externas/secuencial', element: <Navigate to="/busquedas/externas/bloques/estaticos/secuencial" replace /> },
  { path: '/busquedas/externas/binaria', element: <Navigate to="/busquedas/externas/bloques/estaticos/binaria" replace /> },
  { path: '/busquedas/externas/multinivel', element: <Navigate to="/busquedas/externas/indices/multinivel" replace /> },
  { path: '/busquedas/externas/otras', element: <Navigate to="/busquedas/externas/bloques/dinamicos" replace /> },
  { path: '/busquedas/externas/otras/dinamica', element: <Navigate to="/busquedas/externas/bloques/dinamicos/encadenamiento" replace /> },
  { path: '/grafos', element: <GraphsPlaceholder /> },
  { path: '*', element: <NotFoundPage /> },
])
