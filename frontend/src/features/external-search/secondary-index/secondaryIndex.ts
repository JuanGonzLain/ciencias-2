// Construye un índice secundario y simula la localización de sus registros.
import type { SecondaryIndexStructure, SecondaryRecord } from './secondaryIndex.types'

/** Construye un índice denso: cada clave secundaria conserva todas sus referencias. */
export function buildSecondaryIndex(keys: number[]): SecondaryIndexStructure {
  const records: SecondaryRecord[] = keys.map((secondaryKey, index) => ({ id: index + 1, secondaryKey }))
  const references = new Map<number, number[]>()

  for (const record of records) {
    const recordIds = references.get(record.secondaryKey) ?? []
    references.set(record.secondaryKey, [...recordIds, record.id])
  }

  const entries = [...references.entries()]
    .sort(([firstKey], [secondKey]) => firstKey - secondKey)
    .map(([key, recordIds]) => ({ key, recordIds }))

  return { records, entries }
}

export function searchSecondaryIndex(structure: SecondaryIndexStructure, target: number) {
  return structure.entries.find((entry) => entry.key === target)?.recordIds ?? []
}
