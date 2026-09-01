import databaseIcon from '../assets/icons/figma-6d0646b2-3318-4858-bd6c-88d9bd531083.svg'
import globeIcon from '../assets/icons/figma-fabecbc5-077a-4648-9b0f-cd4cc63911de.svg'
import searchIcon from '../assets/icons/search.svg'
import chartIcon from '../assets/icons/bar-chart.svg'
import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { ChoiceCard } from '../components/ui/ChoiceCard'
import { FooterHint } from '../components/ui/FooterHint'
import { PageHero } from '../components/ui/PageHero'
import { Link } from 'react-router-dom'

export function SearchesPage() {
  return <AppLayout><PageContainer className="searches-page">
    <PageHero eyebrow="Portal de inicio" title="Ciencias de la Computación II" description="Selecciona un punto de entrada a continuación" />
    <section className="choice-grid" aria-label="Áreas de estudio">
      <ChoiceCard active title="Búsquedas" description="Registros de consultas e índices de bases de datos" iconSrc={searchIcon} to="/busquedas" />
      <ChoiceCard title="Grafos" description="Generar paneles visuales de métricas" iconSrc={chartIcon} to="/grafos" />
    </section>
    <span className="down-indicator" aria-hidden="true">⌄</span>
    <section className="search-origin" aria-labelledby="origin-title">
      <header><span id="origin-title">Tipo de búsqueda</span><p>Seleccione el origen de datos para iniciar la consulta</p></header>
      <div className="origin-grid">
        <Link to="/busquedas/internas"><span className="origin-icon"><img src={databaseIcon} alt="" /></span><span><strong>Interno</strong><small>Consultar índices y logs internos del servidor</small></span><b aria-hidden="true">›</b></Link>
        <Link to="/busquedas/externas"><span className="origin-icon"><img src={globeIcon} alt="" /></span><span><strong>Externo</strong><small>Buscar en bases de datos externas de la web</small></span><b aria-hidden="true">›</b></Link>
      </div>
    </section>
    <FooterHint />
  </PageContainer></AppLayout>
}
