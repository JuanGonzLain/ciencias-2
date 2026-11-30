// HTML y vista del índice y los bloques de una búsqueda secuencial indexada.
import type {
  IndexedSequentialStep,
  IndexedSequentialStructure,
} from './indexedSequential.types'

export function IndexedSequentialVisualizer({
  structure,
  step,
}: {
  structure: IndexedSequentialStructure
  step: IndexedSequentialStep
}) {
  // HTML y vista del índice disperso y los bloques ordenados.
  return (
    <section className="indexed-visualizer" aria-live="polite">
      <div className="sparse-index-panel">
        <h2>Índice disperso</h2>
        <div className="sparse-index">
          {structure.index.map((entry, position) => {
            const active = step.activeIndexPosition === position
            const visited = step.visitedIndexPositions.includes(position)

            return (
              <div
                className={`index-entry${visited ? ' index-entry--visited' : ''}${active ? ' index-entry--active' : ''}`}
                key={entry.blockId}
              >
                <span>Clave {entry.key}</span>
                <strong>→ Bloque {entry.blockId}</strong>
              </div>
            )
          })}
        </div>
      </div>

      <div className="indexed-blocks-panel">
        <h2>Archivo organizado por bloques</h2>
        <div className="indexed-blocks">
          {structure.blocks.map((block) => {
            const activeBlock = step.activeBlockId === block.id

            return (
              <article
                className={`indexed-block${activeBlock ? ' indexed-block--active' : ''}`}
                key={block.id}
              >
                <header>Bloque {block.id}</header>
                <div>
                  {block.values.map((value, position) => {
                    const activeRecord = activeBlock && step.activeRecordPosition === position
                    const visitedRecord = activeBlock && step.visitedRecordPositions.includes(position)
                    const found = activeRecord && step.status === 'found'

                    return (
                      <span
                        className={`indexed-record${visitedRecord ? ' indexed-record--visited' : ''}${activeRecord ? ' indexed-record--active' : ''}${found ? ' indexed-record--found' : ''}`}
                        key={`${value}-${position}`}
                      >
                        <small>{position}</small>
                        <strong>{value}</strong>
                      </span>
                    )
                  })}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <p className={`indexed-message indexed-message--${step.status}`}>
        {step.message}
      </p>
    </section>
  )
}
