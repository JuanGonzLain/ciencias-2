// HTML y vista de los elementos visitados durante la búsqueda lineal.
import type { LinearSearchStep } from './linearSearch.types'

interface LinearSearchVisualizerProps {
  values: number[]
  step: LinearSearchStep
  capacity?: number
}

export function LinearSearchVisualizer({
  values,
  step,
  capacity = values.length,
}: LinearSearchVisualizerProps) {
  const slots = Array.from({ length: capacity }, (_, index) => values[index])
  // HTML y vista de los valores visitados por la búsqueda lineal.
  return (
    <section
      className="linear-visualizer"
      aria-label="Visualización de búsqueda lineal"
      aria-live="polite"
    >
      <div className="linear-array">
        {slots.map((value, index) => {
          const isCurrent = step.currentIndex === index
          const isFound = isCurrent && step.status === 'found'
          const isVisited = step.visitedIndices.includes(index) && !isCurrent

          // El nombre del estado se traduce directamente a una variante visual en CSS.
          const state = isFound
            ? 'found'
            : isCurrent
              ? 'current'
              : isVisited
                ? 'visited'
                : 'pending'

          const stateLabel = isFound
            ? 'Encontrado'
            : isCurrent
              ? 'Comparando'
              : isVisited
                ? 'Revisado'
                : 'Pendiente'

          return (
            <div
              className={`array-item array-item--${value === undefined ? 'empty' : state}`}
              key={index}
            >
              <span className="array-item__index">Índice {index + 1}</span>
              <strong>{value ?? '—'}</strong>
              <span className="array-item__state">{value === undefined ? 'Vacío' : stateLabel}</span>
            </div>
          )
        })}
      </div>

      <p className={`step-message step-message--${step.status}`}>
        {step.message}
      </p>
    </section>
  )
}
