// Construye niveles de índices y localiza registros en bloques ordenados.
import type { MultilevelStructure } from './multilevelBlock.types'

/** Construye bloques ordenados y niveles de índice cada vez más pequeños. */
export function buildMultilevelStructure(
  values: number[],
  blockSize: number,
  fanOut: number,
): MultilevelStructure {
  if (values.length === 0) return { blocks: [], levels: [] }

  const sortedValues = [...values].sort((a, b) => a - b)
  const blocks = Array.from(
    { length: Math.ceil(sortedValues.length / blockSize) },
    (_, index) => sortedValues.slice(index * blockSize, (index + 1) * blockSize),
  )
  const levels = [blocks.map((block) => block[0])]

  while (levels.at(-1)!.length > fanOut) {
    const lowerLevel = levels.at(-1)!
    levels.push(lowerLevel.filter((_, index) => index % fanOut === 0))
  }

  return { blocks, levels: levels.reverse() }
}

/** Localiza el bloque cuya última clave puede contener el objetivo. */
export function findCandidateBlock(structure: MultilevelStructure, target: number) {
  const candidate = structure.blocks.findIndex(
    (block) => target <= block.at(-1)!,
  )

  return Math.max(0, candidate)
}
