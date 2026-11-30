// HTML y vista de una tarjeta que agrupa contenido en formato de lista.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from './Badge'
import { IconBox } from './IconBox'

interface ListCardProps { title: string; subtitle?: string; description: string; icon: ReactNode; to: string; badge?: string }

export function ListCard({ title, subtitle, description, icon, to, badge }: ListCardProps) {
  return <Link className="list-card" to={to}>
    <IconBox>{icon}</IconBox>
    <span className="list-card__content">
      <span className="list-card__title">{title} {badge && <Badge>{badge}</Badge>}</span>
      {subtitle && <span className="list-card__subtitle">{subtitle}</span>}
      <span className="list-card__description">{description}</span>
    </span>
    <span className="list-card__arrow" aria-hidden="true">›</span>
  </Link>
}
