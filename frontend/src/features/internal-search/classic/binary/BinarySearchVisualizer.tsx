// HTML y vista de los intervalos y pasos de la búsqueda binaria.
import type { BinarySearchStep } from './binarySearch.types'

interface BinarySearchVisualizerProps {
  values: number[]
  step: BinarySearchStep
  capacity?: number
}

export function BinarySearchVisualizer({
  values,
  step,
  capacity = values.length,
}: BinarySearchVisualizerProps) {
  const slots = Array.from({ length: capacity }, (_, index) => values[index])
  // HTML y vista de la lista ordenada y del intervalo activo.
  return (
    <section
      className="binary-visualizer"
      aria-label="Visualización de búsqueda binaria"
      aria-live="polite"
    >
      <div className="binary-array">
        {slots.map((value, index) => {
          const isMiddle = step.middle === index
          const isFound = isMiddle && step.status === 'found'
          const isCandidate = index >= step.low && index <= step.high

          const state = isFound
            ? 'found'
            : isMiddle
              ? 'middle'
              : isCandidate
                ? 'candidate'
                : 'discarded'

          return (
            <div
              className={`binary-item binary-item--${value === undefined ? 'empty' : state}`}
              key={index}
            >
              <span>Índice {index + 1}</span>
              <strong>{value ?? '—'}</strong>
              <small>
                {value === undefined ? 'Vacío' : isFound
                  ? 'Encontrado'
                  : isMiddle
                    ? 'Punto medio'
                    : isCandidate
                      ? 'Candidato'
                      : 'Descartado'}
              </small>
            </div>
          )
        })}
      </div>

      <div className="binary-range" aria-label="Límites del intervalo">
        <span>Inicio: {step.low + 1}</span>
        <span>Final: {step.high >= 0 ? step.high + 1 : '—'}</span>
        <span>Medio: {step.middle === null ? '—' : step.middle + 1}</span>
      </div>

      <p className={`step-message step-message--${step.status}`}>
        {step.message}
      </p>
    </section>
  )
}
