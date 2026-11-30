// HTML y vista de los niveles de índice y bloques consultados.
import type { MultilevelStructure } from './multilevelBlock.types'

interface Props {
  structure: MultilevelStructure
  target: number
  targetBlock: number
  step: number
  totalSteps: number
}

export function MultilevelBlockVisualizer({ structure, target, targetBlock, step, totalSteps }: Props) {
  if (structure.blocks.length === 0) {
    // HTML y vista del estado vacío antes de crear el primer bloque.
    return <section className="multilevel-visualizer"><div className="empty-structure"><strong>Estructura vacía</strong><span>Inserta el primer registro para crear el primer bloque.</span></div></section>
  }

  // HTML y vista de los niveles del índice multinivel.
  return <section className="multilevel-visualizer" aria-live="polite">
    {structure.levels.map((level, levelIndex) => <div className={`index-level ${step === levelIndex + 1 ? 'is-active' : ''}`} key={levelIndex}><strong>Índice · nivel {levelIndex + 1}</strong><div>{level.map((value) => <span key={value}>{value}</span>)}</div></div>)}
    <div className="data-blocks">{structure.blocks.map((block, blockIndex) => <div className={`data-block ${step >= structure.levels.length + 1 && blockIndex === targetBlock ? 'is-active' : ''}`} key={blockIndex}><strong>Bloque {blockIndex + 1}</strong><div>{block.map((value) => <span className={step === totalSteps - 1 && value === target ? 'is-found' : ''} key={value}>{value}</span>)}</div></div>)}</div>
  </section>
}
