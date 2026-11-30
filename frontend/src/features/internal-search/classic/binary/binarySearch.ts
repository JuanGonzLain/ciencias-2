// Genera los pasos de una búsqueda binaria sobre una lista ordenada.
import type { BinarySearchInput, BinarySearchStep } from './binarySearch.types'

/**
 * Genera una fotografía por cada comparación de la búsqueda binaria.
 * `low` y `high` delimitan la parte del arreglo que todavía puede contener
 * el objetivo; todo lo que queda fuera de ese intervalo ya fue descartado.
 */
export function createBinarySearchSteps({
  values,
  target,
}: BinarySearchInput): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [
    {
      low: 0,
      high: values.length - 1,
      middle: null,
      status: 'ready',
      message: `Comenzamos con todo el arreglo. Objetivo: ${target}.`,
    },
  ]

  let low = 0
  let high = values.length - 1

  while (low <= high) {
    // Math.floor elige el índice inferior cuando el intervalo tiene tamaño par.
    const middle = Math.floor((low + high) / 2)
    const middleValue = values[middle]

    if (middleValue === target) {
      steps.push({
        low,
        high,
        middle,
        status: 'found',
        message: `${middleValue} coincide con ${target}. Elemento encontrado en la posición ${middle + 1}.`,
      })

      return steps
    }

    if (middleValue < target) {
      steps.push({
        low,
        high,
        middle,
        status: 'checking',
        message: `${middleValue} es menor que ${target}. Descartamos la mitad izquierda.`,
      })

      low = middle + 1
    } else {
      steps.push({
        low,
        high,
        middle,
        status: 'checking',
        message: `${middleValue} es mayor que ${target}. Descartamos la mitad derecha.`,
      })

      high = middle - 1
    }
  }

  steps.push({
    low,
    high,
    middle: null,
    status: 'not-found',
    message: `${target} no se encuentra en el arreglo. El intervalo de búsqueda quedó vacío.`,
  })

  return steps
}
