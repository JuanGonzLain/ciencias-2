// Define los registros, entradas y pasos del índice secundario.
export interface SecondaryRecord { id: number; secondaryKey: number }
export interface SecondaryIndexEntry { key: number; recordIds: number[] }
export interface SecondaryIndexStructure { records: SecondaryRecord[]; entries: SecondaryIndexEntry[] }
