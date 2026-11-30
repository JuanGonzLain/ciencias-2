// HTML y vista de una tarjeta seleccionable para elegir una opción.
import { Link } from 'react-router-dom'
import { IconBox } from './IconBox'

interface ChoiceCardProps { title: string; description: string; iconSrc: string; to: string; active?: boolean }

export function ChoiceCard({ title, description, iconSrc, to, active = false }: ChoiceCardProps) {
  return <Link className={`choice-card${active ? ' choice-card--active' : ''}`} to={to}>
    <IconBox active={active}><img src={iconSrc} width="24" height="24" alt="" /></IconBox>
    <span className="choice-card__title">{title}</span>
    <span className="choice-card__description">{description}</span>
  </Link>
}
