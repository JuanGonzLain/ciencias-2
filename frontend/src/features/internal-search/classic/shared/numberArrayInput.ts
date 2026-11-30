// Convierte texto separado por comas en una lista validada de números.
const MAX_ARRAY_SIZE = 30

/** Convierte "8, 3, 12" en [8, 3, 12] y rechaza entradas ambiguas. */
export function parseNumberList(rawValue: string): number[] {
  const parts = rawValue
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  if (parts.length === 0) {
    throw new Error('Ingresa al menos un número.')
  }

  if (parts.length > MAX_ARRAY_SIZE) {
    throw new Error(
      `Utiliza un máximo de ${MAX_ARRAY_SIZE} números para mantener legible la visualización.`,
    )
  }

  const values = parts.map(Number)

  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error('El arreglo solo puede contener números separados por comas.')
  }

  return values
}

export function parseArraySize(rawSize: string): number {
  const size = Number(rawSize)

  if (!Number.isInteger(size) || size < 1 || size > MAX_ARRAY_SIZE) {
    throw new Error(
      `El tamaño debe ser un número entero entre 1 y ${MAX_ARRAY_SIZE}.`,
    )
  }

  return size
}

export function validateArraySize(values: number[], expectedSize: number) {
  if (values.length !== expectedSize) {
    throw new Error(
      `Indicaste un tamaño de ${expectedSize}, pero ingresaste ${values.length} valores.`,
    )
  }
}

/**
 * Ordena una copia mediante inserción directa. Para arreglos didácticos de
 * hasta 30 elementos es simple de seguir y evita modificar la entrada original.
 */
export function sortNumbersAscending(values: number[]) {
  const sortedValues = [...values]

  for (let current = 1; current < sortedValues.length; current += 1) {
    const valueToInsert = sortedValues[current]
    let position = current - 1

    while (position >= 0 && sortedValues[position] > valueToInsert) {
      sortedValues[position + 1] = sortedValues[position]
      position -= 1
    }

    sortedValues[position + 1] = valueToInsert
  }

  return sortedValues
}
