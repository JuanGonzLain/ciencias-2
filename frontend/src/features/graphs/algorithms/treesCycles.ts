// Construye árboles de expansión y analiza circuitos y cortes fundamentales.
import type { GraphInput, ResultOverlay, SpanningForest } from '../editor/graphTypes'
import { DisjointSet } from './algorithmUtils'

function emptyOverlay(): ResultOverlay {
  return {
    nodeStyles: new Map(),
    edgeStyles: new Map(),
    summary: [],
  }
}

function buildSpanningForest(input: GraphInput, edgeOrder: number[]): SpanningForest {
  const disjointSet = new DisjointSet(input.vertices.map(({ id }) => id))
  const branchIndices: number[] = []
  for (const edgeIndex of edgeOrder) {
    const edge = input.edges[edgeIndex]
    if (edge && disjointSet.union(edge.source, edge.target)) branchIndices.push(edgeIndex)
  }
  const branchSet = new Set(branchIndices)
  const chordIndices = input.edges
    .map((_, index) => index)
    .filter((index) => !branchSet.has(index))
  const componentCount = disjointSet.componentCount()
  return {
    branchIndices,
    chordIndices,
    componentCount,
    rank: input.vertices.length - componentCount,
    nullity: input.edges.length - input.vertices.length + componentCount,
  }
}

export function createSpanningForest(input: GraphInput): SpanningForest {
  return buildSpanningForest(input, input.edges.map((_, index) => index))
}

export function generateRandomSpanningForest(input: GraphInput, seed: number): SpanningForest {
  const edgeOrder = input.edges.map((_, index) => index)
  let state = (seed >>> 0) || 0x6d2b79f5
  for (let index = edgeOrder.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const swapIndex = Math.floor((state / 0x100000000) * (index + 1))
    const currentIndex = edgeOrder[index]
    edgeOrder[index] = edgeOrder[swapIndex]
    edgeOrder[swapIndex] = currentIndex
  }
  return buildSpanningForest(input, edgeOrder)
}

export function spanningForestResult(
  input: GraphInput,
  forest: SpanningForest,
): ResultOverlay {
  const edgeStyles = new Map<number, 'tree' | 'chord'>()
  for (const edgeIndex of forest.branchIndices) edgeStyles.set(edgeIndex, 'tree')
  for (const edgeIndex of forest.chordIndices) edgeStyles.set(edgeIndex, 'chord')
  const structure = forest.componentCount !== 1 ? 'Bosque generador' : 'Árbol generador'

  return {
    ...emptyOverlay(),
    edgeStyles,
    summary: [
      `${structure}: n=${input.vertices.length}, m=${input.edges.length}.`,
      `Ramas: ${forest.branchIndices.length}; cuerdas: ${forest.chordIndices.length}; rango: ${forest.rank}; nulidad: ${forest.nullity}; componentes: ${forest.componentCount}.`,
    ],
  }
}

function getTreePath(
  input: GraphInput,
  forest: SpanningForest,
  source: number,
  target: number,
): number[] {
  const adjacency = new Map(input.vertices.map(({ id }) => [id, [] as Array<{ id: number; edgeIndex: number }>]))
  for (const edgeIndex of forest.branchIndices) {
    const edge = input.edges[edgeIndex]
    if (!edge) continue
    adjacency.get(edge.source)?.push({ id: edge.target, edgeIndex })
    adjacency.get(edge.target)?.push({ id: edge.source, edgeIndex })
  }

  const previous = new Map<number, { id: number; edgeIndex: number }>()
  const visited = new Set([source])
  const queue = [source]
  for (let index = 0; index < queue.length && !visited.has(target); index += 1) {
    const current = queue[index]
    for (const neighbor of adjacency.get(current) ?? []) {
      if (visited.has(neighbor.id)) continue
      visited.add(neighbor.id)
      previous.set(neighbor.id, { id: current, edgeIndex: neighbor.edgeIndex })
      queue.push(neighbor.id)
    }
  }
  if (!visited.has(target)) return []

  const path: number[] = []
  let current = target
  while (current !== source) {
    const step = previous.get(current)
    if (!step) return []
    path.push(step.edgeIndex)
    current = step.id
  }
  return path
}

function createFundamentalCircuit(input: GraphInput, forest: SpanningForest, chordIndex: number): number[] {
  const chord = input.edges[chordIndex]
  if (!chord || !forest.chordIndices.includes(chordIndex)) return []
  const path = getTreePath(input, forest, chord.source, chord.target)
  return path.length > 0 || chord.source === chord.target
    ? [...path, chordIndex]
    : []
}

export function fundamentalCircuit(
  input: GraphInput,
  forest: SpanningForest,
  chordIndex: number,
): ResultOverlay {
  const cycle = createFundamentalCircuit(input, forest, chordIndex)
  if (cycle.length === 0) {
    return {
      ...emptyOverlay(),
      summary: [`La arista #${chordIndex + 1} no es una cuerda del bosque generador actual.`],
    }
  }
  return {
    ...emptyOverlay(),
    edgeStyles: new Map(cycle.map((edgeIndex) => [edgeIndex, 'highlight'])),
    summary: [`Circuito fundamental de la cuerda #${chordIndex + 1}: ${cycle.map((index) => `#${index + 1}`).join(', ')}.`],
  }
}

function treeSide(
  input: GraphInput,
  forest: SpanningForest,
  start: number,
  removedBranch: number,
): Set<number> {
  const adjacency = new Map(input.vertices.map(({ id }) => [id, [] as number[]]))
  for (const edgeIndex of forest.branchIndices) {
    if (edgeIndex === removedBranch) continue
    const edge = input.edges[edgeIndex]
    if (!edge) continue
    adjacency.get(edge.source)?.push(edge.target)
    adjacency.get(edge.target)?.push(edge.source)
  }

  const side = new Set([start])
  const queue = [start]
  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index]
    for (const neighbor of adjacency.get(current) ?? []) {
      if (side.has(neighbor)) continue
      side.add(neighbor)
      queue.push(neighbor)
    }
  }
  return side
}

function createFundamentalCutSet(
  input: GraphInput,
  forest: SpanningForest,
  branchIndex: number,
): { sideOne: Set<number>; sideTwo: Set<number>; cutSet: number[] } | null {
  const branch = input.edges[branchIndex]
  if (!branch || !forest.branchIndices.includes(branchIndex)) return null

  const sideOne = treeSide(input, forest, branch.source, branchIndex)
  const sideTwo = treeSide(input, forest, branch.target, branchIndex)
  const cutSet = input.edges.flatMap((edge, index) => (
    (sideOne.has(edge.source) && sideTwo.has(edge.target))
      || (sideOne.has(edge.target) && sideTwo.has(edge.source))
      ? [index]
      : []
  ))
  return { sideOne, sideTwo, cutSet }
}

export function fundamentalCutSet(
  input: GraphInput,
  forest: SpanningForest,
  branchIndex: number,
): ResultOverlay {
  const result = createFundamentalCutSet(input, forest, branchIndex)
  if (!result) {
    return {
      ...emptyOverlay(),
      summary: [`La arista #${branchIndex + 1} no es una rama del bosque generador actual.`],
    }
  }

  const nodeStyles = new Map<number, { colorIndex: number; tag: string }>()
  for (const id of result.sideOne) nodeStyles.set(id, { colorIndex: 0, tag: 'S1' })
  for (const id of result.sideTwo) nodeStyles.set(id, { colorIndex: 1, tag: 'S2' })
  return {
    nodeStyles,
    edgeStyles: new Map(result.cutSet.map((edgeIndex) => [edgeIndex, 'cut'])),
    summary: [`Corte fundamental de la rama #${branchIndex + 1}: ${result.cutSet.map((index) => `#${index + 1}`).join(', ')}. Las dos partes del árbol están etiquetadas S1 y S2.`],
  }
}

export function fundamentalCircuitMatrix(
  input: GraphInput,
  forest: SpanningForest,
): ResultOverlay {
  const rows = forest.chordIndices.map((chordIndex) => {
    const cycle = new Set(createFundamentalCircuit(input, forest, chordIndex))
    return [`C#${chordIndex + 1}`, ...input.edges.map((_, index) => cycle.has(index) ? 1 : 0)]
  })
  return {
    ...emptyOverlay(),
    summary: [`Matriz de circuitos fundamentales: ${forest.chordIndices.length} cuerdas y ${input.edges.length} aristas.`],
    table: {
      headers: ['Cuerda', ...input.edges.map((_, index) => `e${index + 1}`)],
      rows,
    },
  }
}

export function fundamentalCutSetMatrix(
  input: GraphInput,
  forest: SpanningForest,
): ResultOverlay {
  const rows = forest.branchIndices.map((branchIndex) => {
    const cutSet = new Set(createFundamentalCutSet(input, forest, branchIndex)?.cutSet ?? [])
    return [`R#${branchIndex + 1}`, ...input.edges.map((_, index) => cutSet.has(index) ? 1 : 0)]
  })
  return {
    ...emptyOverlay(),
    summary: [`Matriz de cortes fundamentales: ${forest.branchIndices.length} ramas y ${input.edges.length} aristas.`],
    table: {
      headers: ['Rama', ...input.edges.map((_, index) => `e${index + 1}`)],
      rows,
    },
  }
}

export function spanningTreeDistance(treeA: number[], treeB: number[]): number {
  const treeBEdges = new Set(treeB)
  return treeA.filter((edgeIndex) => !treeBEdges.has(edgeIndex)).length
}
