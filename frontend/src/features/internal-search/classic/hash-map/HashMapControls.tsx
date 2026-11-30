// HTML y vista de los controles de configuración de la tabla hash.
interface HashMapControlsProps {
  currentStep: number
  totalSteps: number
  isPlaying: boolean
  speed: number
  onPrevious: () => void
  onNext: () => void
  onTogglePlay: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
}

export function HashMapControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPrevious,
  onNext,
  onTogglePlay,
  onReset,
  onSpeedChange,
}: HashMapControlsProps) {
  const atStart = currentStep === 0
  const atEnd = currentStep === totalSteps - 1

  // HTML y vista de la configuración de la tabla y sus funciones hash.
  return (
    <div className="hash-controls" aria-label="Controles de ejecución">
      <div className="hash-controls__buttons">
        <button type="button" onClick={onPrevious} disabled={atStart}>
          Anterior
        </button>
        <button
          className="primary-button"
          type="button"
          onClick={onTogglePlay}
          disabled={atEnd}
        >
          {isPlaying ? 'Pausar' : 'Reproducir'}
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
          <option value={1300}>Lenta</option>
          <option value={750}>Normal</option>
          <option value={400}>Rápida</option>
        </select>
      </label>

      <span>Paso {currentStep + 1} de {totalSteps}</span>
    </div>
  )
}
