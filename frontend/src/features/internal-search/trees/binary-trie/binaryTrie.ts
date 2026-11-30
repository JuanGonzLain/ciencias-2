// Construye un trie binario y genera los pasos de búsqueda de una clave.
import type {
  BinaryTrieNode,
  BinaryTrieSearchStep,
} from './binaryTrie.types'

function createNode(bit: 0 | 1 | null, id: string): BinaryTrieNode {
  return { id, bit, zero: null, one: null, storedValue: null }
}

export function toFixedBinary(value: number, bitWidth: number) {
  return value.toString(2).padStart(bitWidth, '0')
}

/**
 * Inserta cada clave siguiendo sus bits de izquierda a derecha. Las claves
 * comparten el prefijo común y solo crean nodos cuando una rama no existe.
 */
export function buildBinaryTrie(
  values: number[],
  bitWidth: number,
): BinaryTrieNode {
  let nextNodeId = 0
  const root = createNode(null, `binary-trie-node-${nextNodeId++}`)

  for (const value of values) {
    const bits = toFixedBinary(value, bitWidth)
    let currentNode = root

    for (const bitCharacter of bits) {
      const bit = Number(bitCharacter) as 0 | 1
      const branch = bit === 0 ? 'zero' : 'one'

      if (!currentNode[branch]) {
        currentNode[branch] = createNode(
          bit,
          `binary-trie-node-${nextNodeId++}`,
        )
      }

      currentNode = currentNode[branch] as BinaryTrieNode
    }

    currentNode.storedValue = value
  }

  return root
}

/** Recorre el trie usando un bit del objetivo en cada nivel. */
export function createBinaryTrieSearchSteps(
  root: BinaryTrieNode,
  target: number,
  bitWidth: number,
): BinaryTrieSearchStep[] {
  const bits = toFixedBinary(target, bitWidth)
  const visitedNodeIds = [root.id]
  const steps: BinaryTrieSearchStep[] = [
    {
      visitedNodeIds: [...visitedNodeIds],
      activeNodeId: root.id,
      status: 'ready',
      message: `Buscaremos ${target}, representado como ${bits}.`,
    },
  ]

  let currentNode = root

  for (let index = 0; index < bits.length; index += 1) {
    const bit = Number(bits[index]) as 0 | 1
    const nextNode = bit === 0 ? currentNode.zero : currentNode.one

    if (!nextNode) {
      steps.push({
        visitedNodeIds: [...visitedNodeIds],
        activeNodeId: null,
        status: 'not-found',
        message: `No existe la rama ${bit} en el nivel ${index + 1}. La clave no está almacenada.`,
      })
      return steps
    }

    currentNode = nextNode
    visitedNodeIds.push(currentNode.id)
    const isLastBit = index === bits.length - 1

    steps.push({
      visitedNodeIds: [...visitedNodeIds],
      activeNodeId: currentNode.id,
      status: isLastBit && currentNode.storedValue === target
        ? 'found'
        : 'checking',
      message: isLastBit
        ? currentNode.storedValue === target
          ? `La ruta termina en una hoja que almacena ${target}.`
          : 'La ruta existe, pero no termina en la clave buscada.'
        : `Bit ${index + 1}: seguimos la rama ${bit}.`,
    })
  }

  if (currentNode.storedValue !== target) {
    steps.push({
      visitedNodeIds: [...visitedNodeIds],
      activeNodeId: currentNode.id,
      status: 'not-found',
      message: `La ruta binaria existe, pero ${target} no está marcado como clave almacenada.`,
    })
  }

  return steps
}

export function validateBinaryTrieValues(values: number[], bitWidth: number) {
  const maximumValue = 2 ** bitWidth - 1

  if (values.some((value) => !Number.isInteger(value) || value < 0)) {
    throw new Error('El trie binario solo acepta enteros mayores o iguales a cero.')
  }

  if (values.some((value) => value > maximumValue)) {
    throw new Error(
      `Con ${bitWidth} bits, el valor máximo permitido es ${maximumValue}.`,
    )
  }
}
