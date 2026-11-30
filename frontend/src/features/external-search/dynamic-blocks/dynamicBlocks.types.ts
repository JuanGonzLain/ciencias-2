// Define los tipos de hash, bloques y pasos del índice dinámico.
export type DynamicHashFunction = 'mod'
export type DynamicBlockStatus = 'ready' | 'hashing' | 'inserted' | 'overflow-created' | 'searching' | 'found' | 'not-found'

export interface DynamicBlock {
  id: string
  primaryIndex: number
  overflowLevel: number
  values: number[]
}

export interface DynamicBlocksConfiguration {
  values: number[]
  target: number
  primaryBucketCount: number
  blockCapacity: number
  hashFunction: DynamicHashFunction
}

export interface DynamicBlockStep {
  blocks: DynamicBlock[]
  currentValue: number | null
  hashIndex: number | null
  activeBlockId: string | null
  activeValuePosition: number | null
  status: DynamicBlockStatus
  message: string
}
