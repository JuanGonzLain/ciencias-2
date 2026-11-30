// HTML y vista del catálogo general de métodos de búsqueda.
import databaseIcon from '../assets/icons/figma-6d0646b2-3318-4858-bd6c-88d9bd531083.svg'
import globeIcon from '../assets/icons/figma-fabecbc5-077a-4648-9b0f-cd4cc63911de.svg'
import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { PageHero } from '../components/ui/PageHero'
import { Link } from 'react-router-dom'

export function SearchesPage() {
  // HTML y vista del catálogo general de búsquedas.
  return <AppLayout><PageContainer className="searches-page">
    <PageHero eyebrow="Búsquedas" title="Selecciona el tipo de búsqueda" description="Elige dónde quieres consultar los datos" />
    <section className="search-origin" aria-labelledby="origin-title">
      <header><span id="origin-title">Tipo de búsqueda</span><p>Seleccione el origen de datos para iniciar la consulta</p></header>
      <div className="origin-grid">
        <Link to="/busquedas/internas"><span className="origin-icon"><img src={databaseIcon} alt="" /></span><span><strong>Internas</strong><small>Consultar índices y logs internos del servidor</small></span><b aria-hidden="true">›</b></Link>
        <Link to="/busquedas/externas"><span className="origin-icon"><img src={globeIcon} alt="" /></span><span><strong>Externas</strong><small>Buscar en bases de datos externas de la web</small></span><b aria-hidden="true">›</b></Link>
      </div>
    </section>
  </PageContainer></AppLayout>
}
