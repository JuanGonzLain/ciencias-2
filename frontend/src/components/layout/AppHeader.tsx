// HTML y vista del encabezado común de la aplicación.
import { Link } from 'react-router-dom'
import logoMark from '../../assets/icons/logo-mark.svg'

export function AppHeader() {
  // HTML y vista del encabezado y sus enlaces principales.
  return (
    <header className="app-header">
      <Link className="app-header__brand" to="/" aria-label="Ir al inicio">
        <img src={logoMark} width="16" height="16" alt="" />
        <span>CIENCIAS DE LA COMPUTACIÓN II</span>
      </Link>
    </header>
  )
}
