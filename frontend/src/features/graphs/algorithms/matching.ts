// Calcula emparejamientos máximos y cubiertas asociadas en grafos.
import { maximumIndependentSet } from './setsColoring'
import type { GraphInput, ResultOverlay } from '../editor/graphTypes'

const MAX_GENERAL_MATCHING_VERTEX_COUNT = 20

interface SimpleGraph {
  ids: number[]
  adjacency: Set<number>[]
  edgeIndexByPair: Map<string, number>
}

interface MatchingPair {
  left: number
  right: number
  edgeIndex: number
}

interface Bipartition {
  colors: number[]
  left: number[]
  right: number[]
}

function pairKey(left: number, right: number): string {
  return left < right ? `${left}:${right}` : `${right}:${left}`
}

function createSimpleGraph(input: GraphInput): SimpleGraph {
  const ids = input.vertices.map(({ id }) => id)
  const indexById = new Map(ids.map((id, index) => [id, index]))
  const adjacency = ids.map(() => new Set<number>())
  const edgeIndexByPair = new Map<string, number>()

  input.edges.forEach((edge, edgeIndex) => {
    const source = indexById.get(edge.source)
    const target = indexById.get(edge.target)
    if (source === undefined || target === undefined || source === target) return
    const key = pairKey(source, target)
    if (!edgeIndexByPair.has(key)) edgeIndexByPair.set(key, edgeIndex)
    adjacency[source].add(target)
    adjacency[target].add(source)
  })

  return { ids, adjacency, edgeIndexByPair }
}

function findBipartition(adjacency: Set<number>[]): Bipartition | null {
  const colors = Array(adjacency.length).fill(-1) as number[]
  for (let start = 0; start < adjacency.length; start += 1) {
    if (colors[start] !== -1) continue
    colors[start] = 0
    const queue = [start]
    for (let index = 0; index < queue.length; index += 1) {
      const current = queue[index]
      for (const neighbor of adjacency[current]) {
        if (colors[neighbor] === -1) {
          colors[neighbor] = 1 - colors[current]
          queue.push(neighbor)
        } else if (colors[neighbor] === colors[current]) {
          return null
        }
      }
    }
  }

  return {
    colors,
    left: colors.flatMap((color, index) => color === 0 ? [index] : []),
    right: colors.flatMap((color, index) => color === 1 ? [index] : []),
  }
}

function findBipartiteMatching(
  adjacency: Set<number>[],
  bipartition: Bipartition,
  edgeIndexByPair: Map<string, number>,
): MatchingPair[] {
  const matchedRight = Array(adjacency.length).fill(-1) as number[]

  function augment(left: number, visitedRight: Set<number>): boolean {
    for (const right of adjacency[left]) {
      if (bipartition.colors[right] !== 1 || visitedRight.has(right)) continue
      visitedRight.add(right)
      const previousLeft = matchedRight[right]
      if (previousLeft === -1 || augment(previousLeft, visitedRight)) {
        matchedRight[right] = left
        return true
      }
    }
    return false
  }

  for (const left of bipartition.left) augment(left, new Set<number>())

  return matchedRight.flatMap((left, right) => {
    if (left === -1) return []
    const edgeIndex = edgeIndexByPair.get(pairKey(left, right))
    return edgeIndex === undefined ? [] : [{ left, right, edgeIndex }]
  })
}

function findGeneralMatching(
  adjacency: Set<number>[],
  edgeIndexByPair: Map<string, number>,
): MatchingPair[] {
  const vertexCount = adjacency.length
  const stateCount = 1 << vertexCount
  const memo = new Int8Array(stateCount).fill(-1)
  const decision = new Int8Array(stateCount).fill(-2)
  memo[0] = 0

  function solve(mask: number): number {
    if (memo[mask] !== -1) return memo[mask]
    let first = 0
    while ((mask & (1 << first)) === 0) first += 1
    const withoutFirst = mask & ~(1 << first)
    let best = solve(withoutFirst)
    decision[mask] = -1

    for (const neighbor of adjacency[first]) {
      if (neighbor <= first || (withoutFirst & (1 << neighbor)) === 0) continue
      const candidate = 1 + solve(withoutFirst & ~(1 << neighbor))
      if (candidate > best) {
        best = candidate
        decision[mask] = neighbor
      }
    }
    memo[mask] = best
    return best
  }

  const pairs: MatchingPair[] = []
  let mask = stateCount - 1
  solve(mask)
  while (mask !== 0) {
    let first = 0
    while ((mask & (1 << first)) === 0) first += 1
    const neighbor = decision[mask]
    if (neighbor >= 0) {
      const edgeIndex = edgeIndexByPair.get(pairKey(first, neighbor))
      if (edgeIndex !== undefined) pairs.push({ left: first, right: neighbor, edgeIndex })
      mask &= ~(1 << neighbor)
    }
    mask &= ~(1 << first)
  }
  return pairs
}

function minimumBipartiteVertexCover(
  adjacency: Set<number>[],
  bipartition: Bipartition,
  matching: MatchingPair[],
): Set<number> {
  const matchedRight = new Map(matching.map(({ left, right }) => [right, left]))
  const matchedLeft = new Map(matching.map(({ left, right }) => [left, right]))
  const reachedLeft = new Set(bipartition.left.filter((left) => !matchedLeft.has(left)))
  const reachedRight = new Set<number>()
  const queue = [...reachedLeft]

  for (let index = 0; index < queue.length; index += 1) {
    const left = queue[index]
    for (const right of adjacency[left]) {
      if (matchedLeft.get(left) === right || reachedRight.has(right)) continue
      reachedRight.add(right)
      const nextLeft = matchedRight.get(right)
      if (nextLeft !== undefined && !reachedLeft.has(nextLeft)) {
        reachedLeft.add(nextLeft)
        queue.push(nextLeft)
      }
    }
  }

  return new Set([
    ...bipartition.left.filter((left) => !reachedLeft.has(left)),
    ...bipartition.right.filter((right) => reachedRight.has(right)),
  ])
}

function buildResult(
  input: GraphInput,
  graph: SimpleGraph,
  matching: MatchingPair[],
  bipartition: Bipartition | null,
): ResultOverlay {
  const matchingSize = matching.length
  const isolated = graph.adjacency.flatMap((neighbors, index) => neighbors.size === 0 ? [index] : [])
  const edgeCoverExists = isolated.length === 0
  const edgeStyles = new Map(matching.map(({ edgeIndex }) => [edgeIndex, 'matched' as const]))
  const nodeStyles = new Map<number, { colorIndex: number; tag: string }>()
  const summary = [
    `Emparejamiento máximo: α′(G) = ${matchingSize}; aristas ${matching.length > 0 ? matching.map(({ edgeIndex }) => `#${edgeIndex + 1}`).join(', ') : '∅'}.`,
  ]
  const rows: Array<Array<string | number>> = [['α′(G)', matchingSize]]

  let alpha: number | null = null
  let beta: number | null = null
  let independentIndices: Set<number> | null = null
  let coverIndices: Set<number> | null = null

  if (bipartition) {
    coverIndices = minimumBipartiteVertexCover(graph.adjacency, bipartition, matching)
    independentIndices = new Set(graph.ids.map((_, index) => index).filter((index) => !coverIndices?.has(index)))
    beta = coverIndices.size
    alpha = graph.ids.length - beta
  } else if (graph.ids.length <= 15) {
    const independentResult = maximumIndependentSet(input)
    const independentIds = new Set(independentResult.nodeStyles.keys())
    independentIndices = new Set(
      graph.ids.flatMap((id, index) => independentIds.has(id) ? [index] : []),
    )
    coverIndices = new Set(graph.ids.map((_, index) => index).filter((index) => !independentIndices?.has(index)))
    alpha = independentIndices.size
    beta = graph.ids.length - alpha
  }

  if (alpha !== null && beta !== null && independentIndices && coverIndices) {
    summary.push(`α(G) = ${alpha}; β(G) = n − α(G) = ${beta}; comprobación de Gallai α + β = n: ${alpha + beta === graph.ids.length ? 'se cumple' : 'no se cumple'}.`)
    rows.push(['α(G)', alpha], ['β(G)', beta])
    for (const index of independentIndices) nodeStyles.set(graph.ids[index], { colorIndex: 2, tag: 'I' })
    for (const index of coverIndices) nodeStyles.set(graph.ids[index], { colorIndex: 1, tag: 'C' })
  } else if (!bipartition) {
    summary.push(`El grafo no es bipartito; α(G) y β(G) se muestran solo hasta 15 vértices (actualmente ${graph.ids.length}).`)
  }

  if (edgeCoverExists) {
    const edgeCoverSize = graph.ids.length - matchingSize
    summary.push(`β′(G) = n − α′(G) = ${edgeCoverSize}; comprobación de Gallai α′ + β′ = n: ${matchingSize + edgeCoverSize === graph.ids.length ? 'se cumple' : 'no se cumple'}.`)
    rows.push(['β′(G)', edgeCoverSize])
  } else {
    summary.push(`No existe recubrimiento por aristas: hay vértices aislados ${isolated.map((index) => graph.ids[index]).join(', ')}; β′(G) no está definido.`)
  }

  if (bipartition) {
    summary.push(`Grafo bipartito; comprobación de König α′(G) = β(G): ${matchingSize === beta ? 'se cumple' : 'no se cumple'}.`)
  } else {
    summary.push('El grafo no es bipartito; no se aplica la comprobación de König.')
  }

  return { nodeStyles, edgeStyles, summary, table: { headers: ['Parámetro', 'Valor'], rows } }
}

export function maximumMatching(input: GraphInput): ResultOverlay {
  const graph = createSimpleGraph(input)
  const bipartition = findBipartition(graph.adjacency)
  if (!bipartition && graph.ids.length > MAX_GENERAL_MATCHING_VERTEX_COUNT) {
    return {
      nodeStyles: new Map(),
      edgeStyles: new Map(),
      summary: [`El emparejamiento exacto en grafos generales está limitado a ${MAX_GENERAL_MATCHING_VERTEX_COUNT} vértices; el grafo no es bipartito y tiene ${graph.ids.length}.`],
    }
  }

  const matching = bipartition
    ? findBipartiteMatching(graph.adjacency, bipartition, graph.edgeIndexByPair)
    : findGeneralMatching(graph.adjacency, graph.edgeIndexByPair)
  return buildResult(input, graph, matching, bipartition)
}
