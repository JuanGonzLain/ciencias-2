// Define los estados, entradas y pasos de la búsqueda binaria.
export type BinarySearchStatus = 'ready' | 'checking' | 'found' | 'not-found'

export interface BinarySearchInput {
  values: number[]
  target: number
}

export interface BinarySearchStep {
  low: number
  high: number
  middle: number | null
  status: BinarySearchStatus
  message: string
}
