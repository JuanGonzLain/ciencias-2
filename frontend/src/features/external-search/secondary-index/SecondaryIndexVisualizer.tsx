// HTML y vista del índice secundario y sus registros relacionados.
import type { SecondaryIndexStructure } from './secondaryIndex.types'

interface Props { structure: SecondaryIndexStructure; target: number | null }

export function SecondaryIndexVisualizer({ structure, target }: Props) {
  if (structure.records.length === 0) {
    // HTML y vista del estado vacío del índice secundario.
    return <section className="secondary-visualizer"><div className="empty-structure"><strong>Índice vacío</strong><span>Inserta la primera clave secundaria.</span></div></section>
  }

  // HTML y vista de las entradas del índice y sus registros.
  return <section className="secondary-visualizer" aria-live="polite">
    <div className="secondary-index-list"><h2>Índice secundario</h2>{structure.entries.map((entry) => <div className={target === entry.key ? 'is-active' : ''} key={entry.key}><strong>Clave {entry.key}</strong><span>→</span><span>{entry.recordIds.map((id) => `R${id}`).join(', ')}</span></div>)}</div>
    <div className="secondary-record-list"><h2>Archivo de registros</h2>{structure.records.map((record) => <div className={target === record.secondaryKey ? 'is-found' : ''} key={record.id}><strong>R{record.id}</strong><span>Clave secundaria: {record.secondaryKey}</span></div>)}</div>
  </section>
}
