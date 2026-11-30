// Define los modos, estados y pasos de la búsqueda por residuos múltiples.
export type MultipleResidueMode = 'double-hashing' | 'partitioned'
export type MultipleResidueAction = 'insert' | 'search' | 'delete'
export type MultipleResidueStatus = 'ready' | 'probing' | 'inserted' | 'searched' | 'deleted' | 'not-found' | 'duplicate' | 'full'

export type MultipleResidueKey = number | number[]
export type MultipleResidueCell = MultipleResidueKey | null

export interface MultipleResidueConfiguration {
  mode: MultipleResidueMode
  bucketCount: number
  secondaryModulus: number
  blockModuli: number[]
  blockWeights: number[]
}

export interface MultipleResidueStep {
  cells: MultipleResidueCell[]
  tombstones: boolean[]
  currentKey: MultipleResidueKey | null
  baseIndex: number | null
  stepSize: number | null
  residues: number[]
  probedIndices: number[]
  activeIndex: number | null
  status: MultipleResidueStatus
  message: string
}
