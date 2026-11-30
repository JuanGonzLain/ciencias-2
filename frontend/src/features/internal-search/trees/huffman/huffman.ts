// Construye el árbol de Huffman y genera los códigos binarios del texto.
import type { HuffmanNode, HuffmanResult, HuffmanStep } from './huffman.types'

// Convierte el carácter de un nodo en una etiqueta legible para los pasos.
function characterLabel(character: string) {
  return character === ' ' ? 'espacio' : character
}

/**
 * Construye el árbol de Huffman y genera la codificación del texto.
 *
 * La frecuencia de cada carácter representa su peso. El algoritmo voraz toma
 * siempre los dos pesos menores y los combina en un nuevo nodo cuyo peso es
 * la suma de ambos. Repetir esta operación minimiza la suma ponderada de las
 * longitudes de los códigos, que es el objetivo de la codificación de Huffman.
 */
export function buildHuffmanTree(text: string): HuffmanResult {
  // La tabla de frecuencias permite calcular cuántas veces aparece cada
  // símbolo y, por tanto, qué tan corto puede ser su código.
  const frequencyMap = new Map<string, number>()

  for (const character of text) {
    frequencyMap.set(character, (frequencyMap.get(character) ?? 0) + 1)
  }

  const frequencies = [...frequencyMap.entries()]
    .map(([character, frequency]) => ({ character, frequency }))
    .sort((first, second) => first.frequency - second.frequency)

  // La cola contiene las hojas y, después, los subárboles que se van creando.
  // El orden se actualiza antes de cada combinación para elegir los dos pesos
  // mínimos, como exige el algoritmo voraz.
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

  // Con un único símbolo no hay decisiones de izquierda o derecha. Se usa 0
  // como código válido y se repite una vez por cada aparición del carácter.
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

  // Recorrer izquierda/derecha equivale a agregar 0/1 al prefijo. Al llegar a
  // una hoja, el prefijo es el código binario único de ese carácter.
  function assignCodes(node: HuffmanNode, prefix: string) {
    if (node.character !== null) {
      codes[node.character] = prefix || '0'
      return
    }

    if (node.left) assignCodes(node.left, `${prefix}0`)
    if (node.right) assignCodes(node.right, `${prefix}1`)
  }

  assignCodes(root, '')

  // La longitud total del mensaje comprimido es la suma de la longitud del
  // código de cada carácter: Σ frecuencia(c) × longitud(c).
  return {
    root,
    frequencies,
    codes,
    encodedText: [...text].map((character) => codes[character]).join(''),
    steps,
  }
}
