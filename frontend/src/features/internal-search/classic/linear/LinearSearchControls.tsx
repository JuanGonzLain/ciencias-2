interface LinearSearchControlsProps {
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

export function LinearSearchControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPrevious,
  onNext,
  onTogglePlay,
  onReset,
  onSpeedChange,
}: LinearSearchControlsProps) {
  const atStart = currentStep === 0
  const atEnd = currentStep === totalSteps - 1

  return (
    <div className="linear-controls" aria-label="Controles de ejecución">
      <div className="linear-controls__buttons">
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
          <option value={1200}>Lenta</option>
          <option value={700}>Normal</option>
          <option value={350}>Rápida</option>
        </select>
      </label>

      <span>
        Paso {currentStep + 1} de {totalSteps}
      </span>
    </div>
  )
}
