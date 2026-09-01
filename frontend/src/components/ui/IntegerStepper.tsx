interface IntegerStepperProps {
  label: string
  value: string
  onChange: (value: string) => void
  min: number
  max: number
}

/** Selector sencillo para configuraciones enteras con límites conocidos. */
export function IntegerStepper({
  label,
  value,
  onChange,
  min,
  max,
}: IntegerStepperProps) {
  const currentValue = Math.min(max, Math.max(min, Number(value) || min))

  function updateValue(nextValue: number) {
    onChange(String(Math.min(max, Math.max(min, nextValue))))
  }

  return (
    <div className="integer-stepper">
      <span>{label}</span>
      <div>
        <button
          type="button"
          onClick={() => updateValue(currentValue - 1)}
          disabled={currentValue <= min}
          aria-label={`Reducir ${label}`}
        >
          −
        </button>
        <output aria-label={label}>{currentValue}</output>
        <button
          type="button"
          onClick={() => updateValue(currentValue + 1)}
          disabled={currentValue >= max}
          aria-label={`Aumentar ${label}`}
        >
          +
        </button>
      </div>
    </div>
  )
}
