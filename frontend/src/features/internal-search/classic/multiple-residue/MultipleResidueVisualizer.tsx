// HTML y vista de las posiciones consultadas por residuos múltiples.
import { formatMultipleResidueKey } from './multipleResidue'
import type { MultipleResidueMode, MultipleResidueStep } from './multipleResidue.types'

export function MultipleResidueVisualizer({ step, mode }: { step: MultipleResidueStep; mode: MultipleResidueMode }) {
  return (
    <section className="multiple-residue-visualizer" aria-live="polite" aria-label="Visualización de residuos múltiples">
      <div className="multiple-residue-table">
        {step.cells.map((cell, index) => {
          const isActive = step.activeIndex === index
          const isBase = step.baseIndex === index
          const wasProbed = step.probedIndices.includes(index)
          const state = isActive ? 'active' : isBase ? 'base' : wasProbed ? 'probed' : 'idle'
          return (
            <article className={`multiple-residue-cell multiple-residue-cell--${state}`} key={index}>
              <header><span>Posición</span><strong>{index}</strong></header>
              <div>{cell === null ? (step.tombstones[index] ? <span className="multiple-residue-tombstone">Borrada</span> : <span className="multiple-residue-empty">Vacía</span>) : <span className="multiple-residue-value">{formatMultipleResidueKey(cell)}</span>}</div>
            </article>
          )
        })}
      </div>
      <div className="multiple-residue-details">
        <span>{mode === 'double-hashing' ? 'h1(k)' : 'h(k)'}: <strong>{step.baseIndex ?? '—'}</strong></span>
        <span>{mode === 'double-hashing' ? 'h2(k)' : 'Salto'}: <strong>{step.stepSize ?? '—'}</strong></span>
        <span>Residuos: <strong>{step.residues.length ? step.residues.join(' · ') : '—'}</strong></span>
        <span>Intentos: <strong>{step.probedIndices.length}</strong></span>
      </div>
      <p className={`multiple-residue-message multiple-residue-message--${step.status}`}>{step.message}</p>
    </section>
  )
}
