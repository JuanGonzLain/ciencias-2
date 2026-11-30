// HTML y vista para introducir, validar y construir listas numéricas.
import { useState, type KeyboardEvent } from 'react'

interface NumberListBuilderProps {
  label: string
  value: string
  onChange: (value: string) => void
  help?: string
  integersOnly?: boolean
  maxItems?: number
  requireCreate?: boolean
  onCreate?: () => void
  onInsert?: (insertedValue: number, allValues: number[]) => void
}

/**
 * Entrada compartida por los visualizadores.
 *
 * Mantiene el flujo didáctico de la aplicación: primero se crea una estructura
 * vacía y después se insertan los datos de uno en uno. La cadena `value` se
 * conserva por compatibilidad con los formularios existentes.
 */
export function NumberListBuilder({
  label,
  value,
  onChange,
  help,
  integersOnly = false,
  maxItems = 30,
  requireCreate = true,
  onCreate,
  onInsert,
}: NumberListBuilderProps) {
  const [newValue, setNewValue] = useState('')
  const [validationMessage, setValidationMessage] = useState('')
  const [structureCreated, setStructureCreated] = useState(!requireCreate)

  const currentValues = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  const structureIsFull = currentValues.length >= maxItems

  function insertValue() {
    const parsedValue = Number(newValue)
    const isInvalidNumber = newValue.trim() === '' || !Number.isFinite(parsedValue)
    const isInvalidInteger = integersOnly && !Number.isInteger(parsedValue)

    if (isInvalidNumber || isInvalidInteger) {
      setValidationMessage(
        integersOnly ? 'Escribe un número entero.' : 'Escribe un número válido.',
      )
      return
    }

    if (structureIsFull) {
      setValidationMessage(`La estructura admite hasta ${maxItems} valores.`)
      return
    }

    const updatedValues = [...currentValues.map(Number), parsedValue]

    onChange(updatedValues.join(', '))
    onInsert?.(parsedValue, updatedValues)
    setNewValue('')
    setValidationMessage('')
  }

  function handleEnterKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return

    event.preventDefault()
    insertValue()
  }

  function createEmptyStructure() {
    onChange('')
    onCreate?.()
    setStructureCreated(true)
    setNewValue('')
    setValidationMessage('')
  }

  if (!structureCreated) {
    // HTML y vista de la lista de números y sus controles de edición.
    return (
      <fieldset className="number-list-builder number-list-builder--setup">
        <legend>{label}</legend>
        <p>Define primero los tamaños y crea la estructura sin datos.</p>
        <button className="primary-button" type="button" onClick={createEmptyStructure}>
          Crear estructura vacía
        </button>
      </fieldset>
    )
  }

  return (
    <fieldset className="number-list-builder">
      <legend>{label}</legend>

      <div className="number-list-builder__entry">
        <input
          type="number"
          step={integersOnly ? 1 : 'any'}
          value={newValue}
          onChange={(event) => setNewValue(event.target.value)}
          onKeyDown={handleEnterKey}
          placeholder="Nuevo valor"
          aria-label={`Nuevo valor para ${label}`}
        />
        <button type="button" onClick={insertValue} disabled={structureIsFull}>
          {structureIsFull ? 'Estructura llena' : 'Agregar e insertar'}
        </button>
      </div>

      <div className="number-list-builder__footer">
        <small>{validationMessage || help || 'Agrega los valores uno por uno.'}</small>
        <button type="button" className="text-button" onClick={createEmptyStructure}>
          Recrear vacía
        </button>
      </div>
    </fieldset>
  )
}
