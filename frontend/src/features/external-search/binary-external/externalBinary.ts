// Simula la búsqueda binaria en dos niveles: índice y bloque seleccionado.
import type { IndexedSequentialStructure } from '../indexed-sequential/indexedSequential.types'
import type { ExternalBinaryStep } from './externalBinary.types'

/**
 * Realiza dos búsquedas binarias: una sobre el índice de bloques y otra sobre
 * los registros del bloque seleccionado. Cada comparación se guarda como paso.
 */
export function createExternalBinarySteps(
  structure: IndexedSequentialStructure,
  target: number,
): ExternalBinaryStep[] {
  const steps: ExternalBinaryStep[] = [{
    phase: 'ready',
    indexLow: 0,
    indexHigh: structure.index.length - 1,
    indexMiddle: null,
    selectedBlockId: null,
    recordLow: null,
    recordHigh: null,
    recordMiddle: null,
    message: `Buscaremos ${target} comenzando por el índice de bloques.`,
  }]

  let indexLow = 0
  let indexHigh = structure.index.length - 1
  let selectedBlockId = 0

  if (structure.blocks.length === 0) {
    steps[0].message = 'La estructura está vacía. Inserta registros antes de buscar.'
    return steps
  }

  // Buscamos la última clave del índice que sea menor o igual al objetivo.
  while (indexLow <= indexHigh) {
    const indexMiddle = Math.floor((indexLow + indexHigh) / 2)
    const entry = structure.index[indexMiddle]
    const nextEntry = structure.index[indexMiddle + 1]

    steps.push({
      phase: 'index',
      indexLow,
      indexHigh,
      indexMiddle,
      selectedBlockId: entry.blockId,
      recordLow: null,
      recordHigh: null,
      recordMiddle: null,
      message: `Comparamos ${target} con la clave índice ${entry.key} del bloque ${entry.blockId}.`,
    })

    if (entry.key <= target && (!nextEntry || nextEntry.key > target)) {
      selectedBlockId = entry.blockId
      break
    }

    if (entry.key > target) {
      indexHigh = indexMiddle - 1
    } else {
      selectedBlockId = entry.blockId
      indexLow = indexMiddle + 1
    }
  }

  const block = structure.blocks[selectedBlockId]
  let recordLow = 0
  let recordHigh = block.values.length - 1

  while (recordLow <= recordHigh) {
    const recordMiddle = Math.floor((recordLow + recordHigh) / 2)
    const currentValue = block.values[recordMiddle]
    const found = currentValue === target

    steps.push({
      phase: found ? 'found' : 'block',
      indexLow,
      indexHigh,
      indexMiddle: null,
      selectedBlockId,
      recordLow,
      recordHigh,
      recordMiddle,
      message: found
        ? `${target} fue encontrado en el bloque ${selectedBlockId}, posición ${recordMiddle}.`
        : `${currentValue} no coincide con ${target}; reducimos el intervalo dentro del bloque.`,
    })

    if (found) return steps

    if (currentValue < target) {
      recordLow = recordMiddle + 1
    } else {
      recordHigh = recordMiddle - 1
    }
  }

  steps.push({
    phase: 'not-found',
    indexLow,
    indexHigh,
    indexMiddle: null,
    selectedBlockId,
    recordLow,
    recordHigh,
    recordMiddle: null,
    message: `${target} no se encuentra en el bloque seleccionado por el índice.`,
  })

  return steps
}
