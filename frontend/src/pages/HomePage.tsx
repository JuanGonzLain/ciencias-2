import barChartIcon from '../assets/icons/bar-chart.svg'
import searchIcon from '../assets/icons/search.svg'
import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { ChoiceCard } from '../components/ui/ChoiceCard'
import { FooterHint } from '../components/ui/FooterHint'
import { PageHero } from '../components/ui/PageHero'

export function HomePage() {
  return <AppLayout><PageContainer className="home-page">
    <PageHero eyebrow="Portal de inicio" title="Ciencias de la Computación II" description="Selecciona un punto de entrada a continuación" />
    <section className="choice-grid" aria-label="Áreas de estudio">
      <ChoiceCard active title="Búsquedas" description="Registros de consultas e índices de bases de datos" iconSrc={searchIcon} to="/busquedas" />
      <ChoiceCard title="Grafos" description="Generar paneles visuales de métricas" iconSrc={barChartIcon} to="/grafos" />
    </section>
    <FooterHint />
  </PageContainer></AppLayout>
}
