// HTML y vista de los bloques dinámicos y del recorrido de búsqueda.
import type { DynamicBlockStep } from './dynamicBlocks.types'

export function DynamicBlocksVisualizer({ step }: { step: DynamicBlockStep }) {
  const primaryIndices = [...new Set(step.blocks.map((block) => block.primaryIndex))]

  // HTML y vista de los bloques dinámicos durante cada paso.
  return (
    <section className="dynamic-blocks-visualizer" aria-live="polite">
      <div className="dynamic-hash-operation">
        <span>Valor actual: <strong>{step.currentValue ?? '—'}</strong></span>
        <span>Resultado mod: <strong>{step.hashIndex ?? '—'}</strong></span>
      </div>

      <div className="dynamic-chains">
        {primaryIndices.map((primaryIndex) => {
          const chain = step.blocks.filter((block) => block.primaryIndex === primaryIndex)

          return (
            <article className="dynamic-chain" key={primaryIndex}>
              <header>Hash {primaryIndex}</header>
              <div className="dynamic-chain__blocks">
                {chain.map((block, chainPosition) => {
                  const active = step.activeBlockId === block.id

                  return (
                    <div className="dynamic-block-wrapper" key={block.id}>
                      {chainPosition > 0 && <span className="overflow-arrow" aria-hidden="true">→</span>}
                      <div className={`dynamic-block${active ? ' dynamic-block--active' : ''}`}>
                        <span className="dynamic-block__name">
                          {block.overflowLevel === 0 ? 'Primario' : `Overflow ${block.overflowLevel}`}
                        </span>
                        <div>
                          {block.values.length === 0 && <small>Vacío</small>}
                          {block.values.map((value, position) => {
                            const found = active && step.activeValuePosition === position && step.status === 'found'
                            return <strong className={found ? 'dynamic-value--found' : ''} key={`${value}-${position}`}>{value}</strong>
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </article>
          )
        })}
      </div>

      <p className={`dynamic-block-message dynamic-block-message--${step.status}`}>{step.message}</p>
    </section>
  )
}
