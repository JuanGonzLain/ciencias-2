// HTML y vista del contenedor reutilizable para iconos.
import type { ReactNode } from 'react'

export function IconBox({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return <span className={`icon-box${active ? ' icon-box--active' : ''}`}>{children}</span>
}
