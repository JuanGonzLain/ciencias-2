// HTML y vista de los pasos del índice de totales y sus hojas.
import type { TotalsStep } from './dynamicBlocksTotals.types'

export function DynamicBlocksTotalsVisualizer({ step }: { step: TotalsStep }) {
  const cells = Array.from({ length: step.rows * step.columns }, (_, index) => {
    const column = index % step.columns
    const row = Math.floor(index / step.columns)
    const leaf = step.leaves[column]
    return { column, row, leaf, value: leaf?.values[row] ?? null }
  })

  // HTML y vista de los bloques dinámicos con sus totales acumulados.
  return <section className="dynamic-totals-visualizer" aria-label="Visualización de bloques dinámicos totales" aria-live="polite">
    <div className="dynamic-totals-phase"><span>Fase actual</span><strong>{step.status}</strong><span>H(k) = k mod n</span><strong>{step.hashIndex ?? '—'}</strong><span>Columnas n</span><strong>{step.columns}</strong><span>Filas r</span><strong>{step.rows}</strong><span>Expansión</span><strong>{step.expansionPercentage}%</strong></div>
    <div className="dynamic-totals-index"><header><strong>Índice raíz cargado en RAM</strong><span>Entradas: {step.indexEntries.length}</span></header><div>{step.indexEntries.map((entry) => <span className={entry.bucket === step.hashIndex ? 'is-selected' : ''} key={entry.leafId}>H={entry.bucket} → {entry.leafId}</span>)}</div></div>
    <div className="dynamic-totals-grid" style={{ gridTemplateColumns: `repeat(${step.columns}, minmax(72px, 1fr))` }}>
      {Array.from({ length: step.columns }, (_, column) => <div className="dynamic-totals-column-label" key={`column-${column}`}>{column}</div>)}
      {cells.map(({ column, row, leaf, value }) => <div className={`dynamic-total-grid-cell ${leaf?.id === step.activeLeafId ? 'is-active' : ''} ${leaf?.id === step.activeLeafId && row === step.activeValuePosition ? 'is-found' : ''}`} key={`${column}-${row}`}><span className="dynamic-total-row-label">{row}</span>{value === null ? <small>·</small> : <strong>{value}</strong>}</div>)}
    </div>
    <div className="dynamic-totals-details"><span>Clave: <strong>{step.currentValue ?? '—'}</strong></span><span>Bloque activo: <strong>{step.activeLeafId ?? '—'}</strong></span><span>Posición: <strong>{step.activeValuePosition ?? '—'}</strong></span><span>Ocupación: <strong>{step.activeOccupancy === null ? '—' : `${step.activeOccupancy.toFixed(0)}%`}</strong></span></div>
    <p className={`dynamic-totals-message dynamic-totals-message--${step.status}`}>{step.message}</p>
  </section>
}
