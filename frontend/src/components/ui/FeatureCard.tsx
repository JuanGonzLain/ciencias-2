// HTML y vista de una tarjeta que presenta una funcionalidad disponible.
import { Link } from 'react-router-dom'
import { IconBox } from './IconBox'

interface FeatureCardProps { title: string; description: string; iconSrc: string; to: string; action?: string }

export function FeatureCard({ title, description, iconSrc, to, action = 'Ejecutar consulta' }: FeatureCardProps) {
  return <Link className="feature-card" to={to}>
    <IconBox active><img src={iconSrc} alt="" /></IconBox>
    <h2>{title}</h2><p>{description}</p>
    <span className="feature-card__action">{action}<span aria-hidden="true">›</span></span>
  </Link>
}
