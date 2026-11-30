// Define los nodos, estados y pasos utilizados por el trie binario.
export interface BinaryTrieNode {
  id: string
  bit: 0 | 1 | null
  zero: BinaryTrieNode | null
  one: BinaryTrieNode | null
  storedValue: number | null
}

export type BinaryTrieSearchStatus = 'ready' | 'checking' | 'found' | 'not-found'

export interface BinaryTrieSearchStep {
  visitedNodeIds: string[]
  activeNodeId: string | null
  status: BinaryTrieSearchStatus
  message: string
}
