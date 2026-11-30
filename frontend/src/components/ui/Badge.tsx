// HTML y vista de una etiqueta breve para destacar una categoría.
import type { ReactNode } from 'react'

export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>
}
