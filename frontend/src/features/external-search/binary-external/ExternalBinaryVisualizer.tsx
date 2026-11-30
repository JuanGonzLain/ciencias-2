// HTML y vista de los pasos de búsqueda binaria en índice y bloque.
import type { IndexedSequentialStructure } from '../indexed-sequential/indexedSequential.types'
import type { ExternalBinaryStep } from './externalBinary.types'

export function ExternalBinaryVisualizer({ structure, step }: { structure: IndexedSequentialStructure; step: ExternalBinaryStep }) {
  // HTML y vista del índice, bloque activo y resultado de la búsqueda.
  return (
    <section className="external-binary-visualizer" aria-live="polite">
      <div className="external-index-section">
        <h2>Búsqueda binaria en el índice</h2>
        <div className="external-index-row">
          {structure.index.map((entry, position) => {
            const inRange = step.indexLow !== null && step.indexHigh !== null && position >= step.indexLow && position <= step.indexHigh
            const middle = step.indexMiddle === position
            return <div className={`external-index-entry${inRange ? ' external-index-entry--candidate' : ''}${middle ? ' external-index-entry--middle' : ''}`} key={entry.blockId}><small>Índice {position}</small><strong>{entry.key}</strong><span>Bloque {entry.blockId}</span></div>
          })}
        </div>
      </div>

      <div className="external-block-section">
        <h2>Búsqueda binaria dentro del bloque</h2>
        <div className="external-blocks">
          {structure.blocks.map((block) => {
            const selected = step.selectedBlockId === block.id
            return <article className={`external-block${selected ? ' external-block--selected' : ''}`} key={block.id}><header>Bloque {block.id}</header><div>{block.values.map((value, position) => {
              const inRange = selected && step.recordLow !== null && step.recordHigh !== null && position >= step.recordLow && position <= step.recordHigh
              const middle = selected && step.recordMiddle === position
              const found = middle && step.phase === 'found'
              return <span className={`external-record${inRange ? ' external-record--candidate' : ''}${middle ? ' external-record--middle' : ''}${found ? ' external-record--found' : ''}`} key={`${value}-${position}`}><small>{position}</small><strong>{value}</strong></span>
            })}</div></article>
          })}
        </div>
      </div>

      <p className={`external-binary-message external-binary-message--${step.phase}`}>{step.message}</p>
    </section>
  )
}
