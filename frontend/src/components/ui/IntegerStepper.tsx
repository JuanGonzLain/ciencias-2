// HTML y vista del control para seleccionar un número entero dentro de límites.
interface IntegerStepperProps {
  label: string
  value: string
  onChange: (value: string) => void
  min: number
  max: number
  allowedValues?: number[]
}

/** Selector sencillo para configuraciones enteras con límites conocidos. */
export function IntegerStepper({
  label,
  value,
  onChange,
  min,
  max,
  allowedValues,
}: IntegerStepperProps) {
  const validValues = allowedValues?.filter((allowedValue) => allowedValue >= min && allowedValue <= max)
  const rawValue = Number(value) || min
  const currentValue = validValues?.length
    ? validValues.reduce((closest, allowedValue) => (
      Math.abs(allowedValue - rawValue) < Math.abs(closest - rawValue)
        ? allowedValue
        : closest
    ))
    : Math.min(max, Math.max(min, rawValue))

  function updateValue(nextValue: number) {
    if (validValues?.length) {
      const nextAllowedValue = validValues.reduce((closest, allowedValue) => (
        Math.abs(allowedValue - nextValue) < Math.abs(closest - nextValue)
          ? allowedValue
          : closest
      ))
      onChange(String(nextAllowedValue))
      return
    }

    onChange(String(Math.min(max, Math.max(min, nextValue))))
  }

  const currentIndex = validValues?.indexOf(currentValue) ?? -1
  const previousValue = validValues ? validValues[currentIndex - 1] : currentValue - 1
  const nextValue = validValues ? validValues[currentIndex + 1] : currentValue + 1

  // HTML y vista del selector numérico con botones de incremento y decremento.
  return (
    <div className="integer-stepper">
      <span>{label}</span>
      <div>
        <button
          type="button"
          onClick={() => updateValue(previousValue)}
          disabled={validValues ? currentIndex <= 0 : currentValue <= min}
          aria-label={`Reducir ${label}`}
        >
          −
        </button>
        <output aria-label={label}>{currentValue}</output>
        <button
          type="button"
          onClick={() => updateValue(nextValue)}
          disabled={validValues ? currentIndex === validValues.length - 1 : currentValue >= max}
          aria-label={`Aumentar ${label}`}
        >
          +
        </button>
      </div>
    </div>
  )
}
