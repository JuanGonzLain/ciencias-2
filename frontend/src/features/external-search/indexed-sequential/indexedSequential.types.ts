// Define los bloques, el índice y los pasos de la búsqueda secuencial indexada.
export interface IndexedBlock {
  id: number
  values: number[]
}

export interface SparseIndexEntry {
  key: number
  blockId: number
}

export type IndexedSequentialStatus =
  | 'ready'
  | 'index-check'
  | 'block-selected'
  | 'record-check'
  | 'found'
  | 'not-found'

export interface IndexedSequentialStep {
  activeIndexPosition: number | null
  activeBlockId: number | null
  activeRecordPosition: number | null
  visitedIndexPositions: number[]
  visitedRecordPositions: number[]
  status: IndexedSequentialStatus
  message: string
}

export interface IndexedSequentialStructure {
  sortedValues: number[]
  blocks: IndexedBlock[]
  index: SparseIndexEntry[]
}
