// HTML y vista del encabezado visual de una página.
import { Badge } from './Badge'

interface PageHeroProps { eyebrow: string; title: string; description: string }

export function PageHero({ eyebrow, title, description }: PageHeroProps) {
  return <header className="page-hero"><Badge>{eyebrow}</Badge><h1>{title}</h1><p>{description}</p></header>
}
