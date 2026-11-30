// Define la configuración, los estados y las estructuras del índice de totales.
export type TotalsStatus = 'ready' | 'hashing' | 'index-loaded' | 'leaf-loaded' | 'scanning' | 'inserted' | 'found' | 'not-found' | 'expanded'

export interface TotalsLeaf { id: string; bucket: number; values: number[] }
export interface TotalsIndexEntry { bucket: number; leafId: string }
export interface TotalsConfiguration { values: number[]; target: number | null; columns: number; rows: number; expansionPercentage: number }
export interface TotalsStep {
  indexEntries: TotalsIndexEntry[]
  leaves: TotalsLeaf[]
  currentValue: number | null
  hashIndex: number | null
  activeLeafId: string | null
  activeValuePosition: number | null
  columns: number
  rows: number
  expansionPercentage: number
  activeOccupancy: number | null
  status: TotalsStatus
  message: string
}
