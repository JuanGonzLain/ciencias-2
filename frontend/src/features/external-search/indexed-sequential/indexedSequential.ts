// Construye un archivo ordenado con un índice disperso por bloques.
import type {
  IndexedSequentialStep,
  IndexedSequentialStructure,
} from './indexedSequential.types'

/** Ordena una copia y divide el archivo lógico en bloques del mismo tamaño. */
export function buildIndexedSequentialStructure(
  values: number[],
  blockSize: number,
): IndexedSequentialStructure {
  const sortedValues = [...values].sort((first, second) => first - second)
  const blocks = []

  for (let start = 0; start < sortedValues.length; start += blockSize) {
    blocks.push({
      id: blocks.length,
      values: sortedValues.slice(start, start + blockSize),
    })
  }

  // Índice disperso: guarda solamente la primera clave de cada bloque.
  const index = blocks.map((block) => ({
    key: block.values[0],
    blockId: block.id,
  }))

  return { sortedValues, blocks, index }
}

/**
 * Primero recorre el índice para elegir un bloque y después realiza una
 * búsqueda secuencial únicamente sobre los registros de ese bloque.
 */
export function createIndexedSequentialSteps(
  structure: IndexedSequentialStructure,
  target: number,
): IndexedSequentialStep[] {
  const steps: IndexedSequentialStep[] = [
    {
      activeIndexPosition: null,
      activeBlockId: null,
      activeRecordPosition: null,
      visitedIndexPositions: [],
      visitedRecordPositions: [],
      status: 'ready',
      message: `Buscaremos ${target} consultando primero el índice disperso.`,
    },
  ]

  const visitedIndexPositions: number[] = []
  let selectedBlockId = 0

  if (structure.blocks.length === 0) {
    steps[0].message = 'La estructura está vacía. Inserta registros antes de buscar.'
    return steps
  }

  for (let position = 0; position < structure.index.length; position += 1) {
    const entry = structure.index[position]
    visitedIndexPositions.push(position)

    steps.push({
      activeIndexPosition: position,
      activeBlockId: entry.blockId,
      activeRecordPosition: null,
      visitedIndexPositions: [...visitedIndexPositions],
      visitedRecordPositions: [],
      status: 'index-check',
      message: `Índice ${position}: la clave inicial del bloque ${entry.blockId} es ${entry.key}.`,
    })

    if (entry.key <= target) {
      selectedBlockId = entry.blockId
    }

    const nextEntry = structure.index[position + 1]
    if (!nextEntry || nextEntry.key > target) break
  }

  const selectedBlock = structure.blocks[selectedBlockId]

  steps.push({
    activeIndexPosition: null,
    activeBlockId: selectedBlockId,
    activeRecordPosition: null,
    visitedIndexPositions: [...visitedIndexPositions],
    visitedRecordPositions: [],
    status: 'block-selected',
    message: `El índice dirige la búsqueda al bloque ${selectedBlockId}. Ahora lo recorreremos secuencialmente.`,
  })

  const visitedRecordPositions: number[] = []

  for (let position = 0; position < selectedBlock.values.length; position += 1) {
    const currentValue = selectedBlock.values[position]
    visitedRecordPositions.push(position)
    const found = currentValue === target

    steps.push({
      activeIndexPosition: null,
      activeBlockId: selectedBlockId,
      activeRecordPosition: position,
      visitedIndexPositions: [...visitedIndexPositions],
      visitedRecordPositions: [...visitedRecordPositions],
      status: found ? 'found' : 'record-check',
      message: found
        ? `${target} fue encontrado en el bloque ${selectedBlockId}, posición ${position}.`
        : `${currentValue} no coincide con ${target}. Revisamos el siguiente registro del bloque.`,
    })

    if (found) return steps

    // Al estar ordenado, superar el objetivo permite terminar anticipadamente.
    if (currentValue > target) break
  }

  steps.push({
    activeIndexPosition: null,
    activeBlockId: selectedBlockId,
    activeRecordPosition: null,
    visitedIndexPositions: [...visitedIndexPositions],
    visitedRecordPositions: [...visitedRecordPositions],
    status: 'not-found',
    message: `${target} no se encuentra en el bloque indicado por el índice.`,
  })

  return steps
}

export function parseExternalValues(rawValue: string) {
  const parts = rawValue.split(',').map((value) => value.trim()).filter(Boolean)
  const values = parts.map(Number)

  if (values.length < 1 || values.length > 40) {
    throw new Error('Ingresa entre 1 y 40 valores.')
  }

  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error('Los datos solo pueden contener números separados por comas.')
  }

  return values
}

export function parseBlockSize(rawValue: string) {
  const blockSize = Number(rawValue)

  if (!Number.isInteger(blockSize) || blockSize < 2 || blockSize > 10) {
    throw new Error('El tamaño de bloque debe ser un entero entre 2 y 10.')
  }

  return blockSize
}
