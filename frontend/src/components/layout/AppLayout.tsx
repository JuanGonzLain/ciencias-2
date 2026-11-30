// HTML y vista del contenedor general con encabezado y contenido de página.
import type { ReactNode } from 'react'
import { AppHeader } from './AppHeader'

export function AppLayout({ children }: { children: ReactNode }) {
  return <div className="app-layout"><AppHeader /><main>{children}</main></div>
}
