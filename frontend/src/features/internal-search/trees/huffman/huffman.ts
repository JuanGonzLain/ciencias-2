import type { HuffmanNode, HuffmanResult, HuffmanStep } from './huffman.types'

function characterLabel(character: string) {
  return character === ' ' ? 'espacio' : character
}

/** Construye el árbol combinando repetidamente los dos nodos menos frecuentes. */
export function buildHuffmanTree(text: string): HuffmanResult {
  const frequencyMap = new Map<string, number>()

  for (const character of text) {
    frequencyMap.set(character, (frequencyMap.get(character) ?? 0) + 1)
  }

  const frequencies = [...frequencyMap.entries()]
    .map(([character, frequency]) => ({ character, frequency }))
    .sort((first, second) => first.frequency - second.frequency)

  let nextNodeId = 0
  const queue: HuffmanNode[] = frequencies.map(({ character, frequency }) => ({
    id: `huffman-node-${nextNodeId++}`,
    character,
    frequency,
    left: null,
    right: null,
  }))

  const steps: HuffmanStep[] = [{
    activeNodeIds: queue.map((node) => node.id),
    message: 'Creamos una hoja por cada carácter y la ordenamos por frecuencia.',
  }]

  if (queue.length === 1) {
    const root = queue[0]
    return {
      root,
      frequencies,
      codes: { [root.character as string]: '0' },
      encodedText: '0'.repeat(text.length),
      steps,
    }
  }

  while (queue.length > 1) {
    queue.sort((first, second) => first.frequency - second.frequency)
    const left = queue.shift() as HuffmanNode
    const right = queue.shift() as HuffmanNode
    const parent: HuffmanNode = {
      id: `huffman-node-${nextNodeId++}`,
      character: null,
      frequency: left.frequency + right.frequency,
      left,
      right,
    }

    queue.push(parent)
    steps.push({
      activeNodeIds: [left.id, right.id, parent.id],
      message: `Combinamos ${characterLabel(left.character ?? 'grupo')} (${left.frequency}) y ${characterLabel(right.character ?? 'grupo')} (${right.frequency}).`,
    })
  }

  const root = queue[0]
  const codes: Record<string, string> = {}

  function assignCodes(node: HuffmanNode, prefix: string) {
    if (node.character !== null) {
      codes[node.character] = prefix || '0'
      return
    }

    if (node.left) assignCodes(node.left, `${prefix}0`)
    if (node.right) assignCodes(node.right, `${prefix}1`)
  }

  assignCodes(root, '')

  return {
    root,
    frequencies,
    codes,
    encodedText: [...text].map((character) => codes[character]).join(''),
    steps,
  }
}
