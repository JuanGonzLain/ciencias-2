// HTML y vista del contenedor que centra y limita el contenido de cada página.
import type { ReactNode } from 'react'

interface PageContainerProps { children: ReactNode; className?: string }

export function PageContainer({ children, className = '' }: PageContainerProps) {
  return <div className={`page-container ${className}`.trim()}>{children}</div>
}
