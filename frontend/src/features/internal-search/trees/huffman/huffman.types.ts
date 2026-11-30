// Define los tipos de nodos, pasos y resultados del árbol de Huffman.
export interface HuffmanNode {
  id: string
  character: string | null
  frequency: number
  left: HuffmanNode | null
  right: HuffmanNode | null
}

export interface HuffmanStep {
  activeNodeIds: string[]
  message: string
}

export interface HuffmanResult {
  root: HuffmanNode
  frequencies: Array<{ character: string; frequency: number }>
  codes: Record<string, string>
  encodedText: string
  steps: HuffmanStep[]
}
