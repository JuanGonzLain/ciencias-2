// HTML y vista de los controles de la búsqueda binaria.
interface BinarySearchControlsProps {
  currentStep: number
  totalSteps: number
  speed: number
  onPrevious: () => void
  onNext: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
}

export function BinarySearchControls({
  currentStep,
  totalSteps,
  speed,
  onPrevious,
  onNext,
  onReset,
  onSpeedChange,
}: BinarySearchControlsProps) {
  const atStart = currentStep === 0
  const atEnd = currentStep === totalSteps - 1

  // HTML y vista de los campos y botones de configuración de la búsqueda.
  return (
    <div className="binary-controls" aria-label="Controles de ejecución">
      <div className="binary-controls__buttons">
        <button type="button" onClick={onPrevious} disabled={atStart}>
          Anterior
        </button>
        <button type="button" onClick={onNext} disabled={atEnd}>
          Siguiente
        </button>
        <button type="button" onClick={onReset} disabled={atStart}>
          Reiniciar
        </button>
      </div>

      <label>
        Velocidad
        <select
          value={speed}
          onChange={(event) => onSpeedChange(Number(event.target.value))}
        >
          <option value={1200}>Lenta</option>
          <option value={700}>Normal</option>
          <option value={350}>Rápida</option>
        </select>
      </label>

      <span>Paso {currentStep + 1} de {totalSteps}</span>
    </div>
  )
}
