import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { BackLink } from '../components/navigation/BackLink'

export function SectionPlaceholder({ title }: { title: string }) {
  return <AppLayout><PageContainer className="placeholder-page"><BackLink to="/" /><h1>{title}</h1><p>Esta sección se implementará en el siguiente incremento.</p></PageContainer></AppLayout>
}
