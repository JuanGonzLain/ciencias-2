import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { BackLink } from '../components/navigation/BackLink'

export function NotFoundPage() { return <AppLayout><PageContainer className="placeholder-page"><BackLink to="/" /><h1>Página no encontrada</h1><p>La ruta solicitada no existe.</p></PageContainer></AppLayout> }
