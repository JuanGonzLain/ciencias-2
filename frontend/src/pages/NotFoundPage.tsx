// HTML y vista de la página mostrada cuando no existe una ruta.
import { AppLayout } from '../components/layout/AppLayout'
import { PageContainer } from '../components/layout/PageContainer'
import { BackLink } from '../components/navigation/BackLink'

// HTML y vista del mensaje para rutas inexistentes.
export function NotFoundPage() { return <AppLayout><PageContainer className="placeholder-page"><BackLink to="/" /><h1>Página no encontrada</h1><p>La ruta solicitada no existe.</p></PageContainer></AppLayout> }
