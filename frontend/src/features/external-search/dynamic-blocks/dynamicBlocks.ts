// Construye bloques dinámicos y genera los pasos de inserción y búsqueda.
import type {
  DynamicBlock,
  DynamicBlocksConfiguration,
  DynamicBlockStep,
  DynamicHashFunction,
} from './dynamicBlocks.types'

function cloneBlocks(blocks: DynamicBlock[]) {
  return blocks.map((block) => ({ ...block, values: [...block.values] }))
}

/** El selector admite futuras funciones, aunque actualmente solo utiliza mod. */
export function calculateDynamicHash(
  value: number,
  bucketCount: number,
  hashFunction: DynamicHashFunction,
) {
  if (hashFunction === 'mod') {
    return ((value % bucketCount) + bucketCount) % bucketCount
  }

  return 0
}

/**
 * Inserta las claves en bloques primarios. Cuando un bloque y sus extensiones
 * están llenos, agrega dinámicamente un nuevo bloque de desbordamiento.
 */
export function createDynamicBlockSteps({
  values,
  target,
  primaryBucketCount,
  blockCapacity,
  hashFunction,
}: DynamicBlocksConfiguration): DynamicBlockStep[] {
  const blocks: DynamicBlock[] = Array.from(
    { length: primaryBucketCount },
    (_, primaryIndex) => ({
      id: `primary-${primaryIndex}`,
      primaryIndex,
      overflowLevel: 0,
      values: [],
    }),
  )

  const steps: DynamicBlockStep[] = [{
    blocks: cloneBlocks(blocks),
    currentValue: null,
    hashIndex: null,
    activeBlockId: null,
    activeValuePosition: null,
    status: 'ready',
    message: `Se crearon ${primaryBucketCount} bloques primarios con capacidad ${blockCapacity}.`,
  }]

  for (const value of values) {
    const hashIndex = calculateDynamicHash(value, primaryBucketCount, hashFunction)

    steps.push({
      blocks: cloneBlocks(blocks),
      currentValue: value,
      hashIndex,
      activeBlockId: `primary-${hashIndex}`,
      activeValuePosition: null,
      status: 'hashing',
      message: `mod(${value}, ${primaryBucketCount}) = ${hashIndex}. Buscamos espacio en esa cadena.`,
    })

    const chain = blocks.filter((block) => block.primaryIndex === hashIndex)
    let destination = chain.find((block) => block.values.length < blockCapacity)
    let createdOverflow = false

    if (!destination) {
      destination = {
        id: `overflow-${hashIndex}-${chain.length}`,
        primaryIndex: hashIndex,
        overflowLevel: chain.length,
        values: [],
      }
      blocks.push(destination)
      createdOverflow = true
    }

    destination.values.push(value)

    steps.push({
      blocks: cloneBlocks(blocks),
      currentValue: value,
      hashIndex,
      activeBlockId: destination.id,
      activeValuePosition: destination.values.length - 1,
      status: createdOverflow ? 'overflow-created' : 'inserted',
      message: createdOverflow
        ? `La cadena ${hashIndex} estaba llena: se creó ${destination.id} y se insertó ${value}.`
        : `${value} se agregó al bloque ${destination.id}.`,
    })
  }

  const hashIndex = calculateDynamicHash(target, primaryBucketCount, hashFunction)
  const searchChain = blocks.filter((block) => block.primaryIndex === hashIndex)

  for (const block of searchChain) {
    steps.push({
      blocks: cloneBlocks(blocks),
      currentValue: target,
      hashIndex,
      activeBlockId: block.id,
      activeValuePosition: null,
      status: 'searching',
      message: `Buscamos ${target} dentro de ${block.id}.`,
    })

    for (let position = 0; position < block.values.length; position += 1) {
      if (block.values[position] === target) {
        steps.push({
          blocks: cloneBlocks(blocks),
          currentValue: target,
          hashIndex,
          activeBlockId: block.id,
          activeValuePosition: position,
          status: 'found',
          message: `${target} fue encontrado en ${block.id}, posición ${position}.`,
        })
        return steps
      }
    }
  }

  steps.push({
    blocks: cloneBlocks(blocks),
    currentValue: target,
    hashIndex,
    activeBlockId: null,
    activeValuePosition: null,
    status: 'not-found',
    message: `${target} no aparece en la cadena de bloques ${hashIndex}.`,
  })

  return steps
}

export function parseDynamicInteger(rawValue: string, label: string, minimum: number, maximum: number) {
  const value = Number(rawValue)
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${label} debe ser un entero entre ${minimum} y ${maximum}.`)
  }
  return value
}
