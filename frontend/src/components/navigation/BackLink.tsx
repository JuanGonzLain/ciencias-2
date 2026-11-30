// HTML y vista del enlace para regresar a una sección anterior.
import { Link } from 'react-router-dom'

export function BackLink({ to, children = 'Volver a origen' }: { to: string; children?: string }) {
  return <Link className="back-link" to={to}><span aria-hidden="true">←</span>{children}</Link>
}
