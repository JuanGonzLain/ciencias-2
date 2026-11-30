// HTML y vista de la página inicial con acceso a las áreas educativas.
import barChartIcon from '../assets/icons/bar-chart.svg'
import searchIcon from '../assets/icons/search.svg'
import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { ChoiceCard } from '../components/ui/ChoiceCard'
import { PageHero } from '../components/ui/PageHero'

export function HomePage() {
  // HTML y vista de bienvenida y acceso a las secciones educativas.
  return <AppLayout><PageContainer className="home-page">
    <PageHero eyebrow="Portal de inicio" title="Ciencias de la Computación II" description="Selecciona un punto de entrada a continuación" />
    <section className="choice-grid" aria-label="Áreas de estudio">
      <ChoiceCard active title="Búsquedas" description="Registros de consultas e índices de bases de datos" iconSrc={searchIcon} to="/busquedas" />
      <ChoiceCard title="Grafos" description="Generar paneles visuales de métricas" iconSrc={barChartIcon} to="/grafos" />
    </section>
  </PageContainer></AppLayout>
}
