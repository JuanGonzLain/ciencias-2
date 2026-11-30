// HTML y vista de los buckets y pasos de la tabla hash.
import type { CollisionStrategy, HashMapStep } from './hashMap.types'

interface HashMapVisualizerProps {
  step: HashMapStep
  collisionStrategy: CollisionStrategy
}

export function HashMapVisualizer({
  step,
  collisionStrategy,
}: HashMapVisualizerProps) {
  // HTML y vista de los buckets, claves y estados de colisión.
  return (
    <section
      className="hash-visualizer"
      aria-label="Visualización de tabla hash"
      aria-live="polite"
    >
      <div className={`hash-buckets hash-buckets--${collisionStrategy}`}>
        {step.buckets.map((bucket, index) => {
          const isHashDestination = step.hashIndex === index
          const isResolved = step.resolvedIndex === index
          const wasProbed = step.probedIndices.includes(index)

          const state = isResolved
            ? 'resolved'
            : isHashDestination
              ? 'hash'
              : wasProbed
                ? 'probed'
                : 'idle'

          return (
            <article
              className={`hash-bucket hash-bucket--${state}`}
              key={index}
            >
              <header>
                <span>Bucket</span>
                <strong>{index}</strong>
              </header>

              <div className="hash-bucket__values">
                {bucket.length === 0 ? (
                  <span className="hash-bucket__empty">Vacío</span>
                ) : (
                  bucket.map((value, valueIndex) => (
                    <span className="hash-value" key={`${value}-${valueIndex}`}>
                      {value}
                    </span>
                  ))
                )}
              </div>
            </article>
          )
        })}
      </div>

      <div className="hash-legend" aria-label="Leyenda">
        <span><i className="legend-hash" />Posición hash</span>
        <span><i className="legend-probed" />Posición probada</span>
        <span><i className="legend-resolved" />Inserción</span>
      </div>

      <div className="hash-step-details">
        <span>Valor: <strong>{step.currentValue ?? '—'}</strong></span>
        <span>Hash inicial: <strong>{step.hashIndex ?? '—'}</strong></span>
        <span>
          {collisionStrategy === 'chaining' || collisionStrategy === 'nested-arrays'
            ? 'Bucket final'
            : 'Posición final'}:{' '}
          <strong>{step.resolvedIndex ?? '—'}</strong>
        </span>
      </div>

      <p className={`hash-message hash-message--${step.status}`}>
        {step.message}
      </p>
    </section>
  )
}
