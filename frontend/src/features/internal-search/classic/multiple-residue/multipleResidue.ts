// Calcula posiciones de búsqueda usando residuos simples o doble hashing.
import type {
  MultipleResidueAction,
  MultipleResidueCell,
  MultipleResidueConfiguration,
  MultipleResidueKey,
  MultipleResidueStep,
} from './multipleResidue.types'

function mod(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor
}

function gcd(first: number, second: number): number {
  let left = Math.abs(first)
  let right = Math.abs(second)
  while (right !== 0) {
    const remainder = left % right
    left = right
    right = remainder
  }
  return left
}

function keyLabel(key: MultipleResidueKey) {
  return Array.isArray(key) ? `[${key.join(', ')}]` : String(key)
}

function sameKey(first: MultipleResidueKey, second: MultipleResidueKey) {
  if (Array.isArray(first) !== Array.isArray(second)) return false
  if (!Array.isArray(first) && !Array.isArray(second)) return first === second
  return (first as number[]).every((value, index) => value === (second as number[])[index])
}

function getHashDetails(key: MultipleResidueKey, configuration: MultipleResidueConfiguration) {
  if (configuration.mode === 'double-hashing') {
    const value = key as number
    return {
      baseIndex: mod(value, configuration.bucketCount),
      stepSize: 1 + mod(value, configuration.secondaryModulus),
      residues: [mod(value, configuration.bucketCount), mod(value, configuration.secondaryModulus)],
    }
  }

  const blocks = key as number[]
  const residues = blocks.map((block, index) => mod(block, configuration.blockModuli[index]))
  const weightedIndex = residues.reduce(
    (sum, residue, index) => sum + residue * configuration.blockWeights[index],
    0,
  )
  return {
    baseIndex: mod(weightedIndex, configuration.bucketCount),
    stepSize: 1,
    residues,
  }
}

export function parseMultipleResidueKey(rawValue: string, mode: MultipleResidueConfiguration['mode']): MultipleResidueKey {
  if (mode === 'double-hashing') {
    const value = Number(rawValue)
    if (!Number.isInteger(value)) throw new Error('Escribe una clave entera.')
    return value
  }

  const blocks = rawValue.split(',').map((part) => Number(part.trim()))
  if (blocks.length < 2 || blocks.length > 4 || blocks.some((block) => !Number.isInteger(block))) {
    throw new Error('Escribe entre 2 y 4 bloques enteros separados por comas.')
  }
  return blocks
}

export function validateMultipleResidueConfiguration(configuration: MultipleResidueConfiguration) {
  if (!Number.isInteger(configuration.bucketCount) || configuration.bucketCount < 2) throw new Error('La tabla debe tener al menos 2 posiciones.')
  if (configuration.mode === 'double-hashing') {
    if (!Number.isInteger(configuration.secondaryModulus) || configuration.secondaryModulus >= configuration.bucketCount || configuration.secondaryModulus < 1) {
      throw new Error("M' debe ser menor que M y positivo.")
    }
    if (gcd(configuration.secondaryModulus, configuration.bucketCount) !== 1) {
      throw new Error("M' debe ser coprimo con M para recorrer toda la tabla.")
    }
    return
  }

  if (configuration.blockModuli.length < 2 || configuration.blockModuli.length > 4) {
    throw new Error('Configura entre 2 y 4 módulos para los bloques.')
  }
  if (configuration.blockModuli.some((value) => !Number.isInteger(value) || value < 1) || configuration.blockWeights.some((value) => !Number.isInteger(value))) {
    throw new Error('Los módulos deben ser positivos y los pesos deben ser enteros.')
  }
  if (configuration.blockModuli.length !== configuration.blockWeights.length) {
    throw new Error('Cada bloque debe tener un módulo y un peso.')
  }
}

export function createMultipleResidueSteps(configuration: MultipleResidueConfiguration): MultipleResidueStep[] {
  validateMultipleResidueConfiguration(configuration)
  return [{
    cells: Array(configuration.bucketCount).fill(null),
    tombstones: Array(configuration.bucketCount).fill(false),
    currentKey: null,
    baseIndex: null,
    stepSize: null,
    residues: [],
    probedIndices: [],
    activeIndex: null,
    status: 'ready',
    message: 'Configura una clave para comenzar.',
  }]
}

export function createMultipleResidueActionSteps({
  cells,
  tombstones,
  configuration,
  action,
  key,
}: {
  cells: MultipleResidueCell[]
  tombstones: boolean[]
  configuration: MultipleResidueConfiguration
  action: MultipleResidueAction
  key: MultipleResidueKey
}) {
  validateMultipleResidueConfiguration(configuration)
  const details = getHashDetails(key, configuration)
  const nextCells = [...cells]
  const nextTombstones = [...tombstones]
  const steps: MultipleResidueStep[] = []
  const probedIndices: number[] = []
  let firstDeletedIndex: number | null = null

  for (let attempt = 0; attempt < configuration.bucketCount; attempt += 1) {
    const index = mod(details.baseIndex + attempt * details.stepSize, configuration.bucketCount)
    probedIndices.push(index)
    const cell = nextCells[index]
    const isDeleted = nextTombstones[index]
    const isMatch = cell !== null && sameKey(cell, key)

    steps.push({
      cells: [...nextCells],
      tombstones: [...nextTombstones],
      currentKey: key,
      baseIndex: details.baseIndex,
      stepSize: details.stepSize,
      residues: details.residues,
      probedIndices: [...probedIndices],
      activeIndex: index,
      status: 'probing',
      message: `Intento ${attempt + 1}: H(${keyLabel(key)}, ${attempt}) = ${index}.`,
    })

    if (isMatch) {
      if (action === 'search') {
        steps.push({ ...steps.at(-1)!, status: 'searched', message: `Clave ${keyLabel(key)} encontrada en la posición ${index}.` })
      } else if (action === 'delete') {
        nextCells[index] = null
        nextTombstones[index] = true
        steps.push({ ...steps.at(-1)!, cells: [...nextCells], tombstones: [...nextTombstones], status: 'deleted', message: `Clave ${keyLabel(key)} eliminada; la marca de borrado conserva la secuencia de búsqueda.` })
      } else {
        steps.push({ ...steps.at(-1)!, status: 'duplicate', message: `La clave ${keyLabel(key)} ya estaba en la posición ${index}.` })
      }
      return { steps, nextCells, nextTombstones }
    }

    if (action === 'insert' && firstDeletedIndex === null && isDeleted) firstDeletedIndex = index
    if (cell === null && !isDeleted) {
      if (action === 'search' || action === 'delete') {
        steps.push({ ...steps.at(-1)!, status: 'not-found', message: `La posición ${index} está vacía; la clave no existe.` })
        return { steps, nextCells, nextTombstones }
      }
      const targetIndex = firstDeletedIndex ?? index
      nextCells[targetIndex] = key
      nextTombstones[targetIndex] = false
      steps.push({ ...steps.at(-1)!, cells: [...nextCells], tombstones: [...nextTombstones], activeIndex: targetIndex, status: 'inserted', message: `Clave ${keyLabel(key)} insertada en la posición ${targetIndex}.` })
      return { steps, nextCells, nextTombstones }
    }
  }

  if (action === 'insert' && firstDeletedIndex !== null) {
    nextCells[firstDeletedIndex] = key
    nextTombstones[firstDeletedIndex] = false
    steps.push({ ...steps.at(-1)!, cells: [...nextCells], tombstones: [...nextTombstones], activeIndex: firstDeletedIndex, status: 'inserted', message: `Se reutilizó la posición eliminada ${firstDeletedIndex}.` })
    return { steps, nextCells, nextTombstones }
  }

  steps.push({ ...steps.at(-1)!, status: action === 'search' || action === 'delete' ? 'not-found' : 'full', message: action === 'insert' ? 'La tabla está llena; no quedan posiciones disponibles.' : `Se recorrieron las ${configuration.bucketCount} posiciones y la clave no existe.` })
  return { steps, nextCells, nextTombstones }
}

export function formatMultipleResidueKey(key: MultipleResidueKey | null) {
  return key === null ? '—' : keyLabel(key)
}
