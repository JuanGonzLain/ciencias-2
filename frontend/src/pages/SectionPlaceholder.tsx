// HTML y vista temporal para secciones que todavía no tienen contenido propio.
import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { BackLink } from '../components/navigation/BackLink'

export function SectionPlaceholder({ title }: { title: string }) {
  // HTML y vista informativa de una sección pendiente de implementación.
  return <AppLayout><PageContainer className="placeholder-page"><BackLink to="/" /><h1>{title}</h1><p>Esta sección se implementará en el siguiente incremento.</p></PageContainer></AppLayout>
}
