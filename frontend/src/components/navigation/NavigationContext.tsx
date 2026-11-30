// HTML y vista del contexto de navegación con regreso y breadcrumbs.
import { BackLink } from './BackLink'
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs'

interface NavigationContextProps { items: BreadcrumbItem[]; backTo?: string; backLabel?: string }

export function NavigationContext({ items, backTo = '/', backLabel }: NavigationContextProps) {
  return <div className="navigation-context"><Breadcrumbs items={items} /><BackLink to={backTo}>{backLabel}</BackLink></div>
}
