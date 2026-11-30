// HTML y vista de las migas de navegación de la página actual.
import { Link } from 'react-router-dom'

export interface BreadcrumbItem { label: string; to?: string }

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  // HTML y vista de la ruta jerárquica de navegación.
  return (
    <nav aria-label="Migas de pan"><ol className="breadcrumbs">
      {items.map((item, index) => <li key={`${item.label}-${index}`}>
        {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
      </li>)}
    </ol></nav>
  )
}
