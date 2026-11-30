// Genera los pasos de una búsqueda lineal desde el primer elemento.
import type { LinearSearchInput, LinearSearchStep } from './linearSearch.types'

/**
 * Ejecuta la búsqueda lineal y conserva una fotografía de cada comparación.
 * La interfaz utiliza estas fotografías para avanzar, retroceder y animar
 * el algoritmo sin mezclar la lógica de búsqueda con React.
 */
export function createLinearSearchSteps({
  values,
  target,
}: LinearSearchInput): LinearSearchStep[] {
  const steps: LinearSearchStep[] = [
    {
      currentIndex: null,
      visitedIndices: [],
      status: 'ready',
      message: `La búsqueda comienza en el primer elemento. Objetivo: ${target}.`,
    },
  ]

  for (let index = 0; index < values.length; index += 1) {
    const currentValue = values[index]
    const found = currentValue === target

    // En este punto ya se visitaron todas las posiciones desde 0 hasta index.
    const visitedIndices = Array.from(
      { length: index + 1 },
      (_, position) => position,
    )

    steps.push({
      currentIndex: index,
      visitedIndices,
      status: found ? 'found' : 'checking',
      message: found
        ? `${currentValue} coincide con ${target}. Elemento encontrado en la posición ${index + 1}.`
        : `${currentValue} no coincide con ${target}. Continuamos con el siguiente elemento.`,
    })

    // Una búsqueda lineal termina inmediatamente después de hallar la primera coincidencia.
    if (found) return steps
  }

  steps.push({
    currentIndex: null,
    visitedIndices: values.map((_, index) => index),
    status: 'not-found',
    message: `${target} no se encuentra en el arreglo. Se revisaron ${values.length} elementos.`,
  })

  return steps
}

