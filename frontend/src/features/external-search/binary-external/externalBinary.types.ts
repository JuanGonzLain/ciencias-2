// Define las fases y los pasos de la búsqueda binaria externa.
export type ExternalBinaryPhase = 'ready' | 'index' | 'block' | 'found' | 'not-found'

export interface ExternalBinaryStep {
  phase: ExternalBinaryPhase
  indexLow: number | null
  indexHigh: number | null
  indexMiddle: number | null
  selectedBlockId: number | null
  recordLow: number | null
  recordHigh: number | null
  recordMiddle: number | null
  message: string
}
