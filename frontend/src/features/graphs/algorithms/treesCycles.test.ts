// Pruebas de árboles de expansión, ciclos y cortes fundamentales.
import { describe, expect, it } from 'vitest'
import type { GraphInput } from '../editor/graphTypes'
import {
  createSpanningForest,
  fundamentalCircuit,
  fundamentalCircuitMatrix,
  fundamentalCutSet,
  fundamentalCutSetMatrix,
  generateRandomSpanningForest,
  spanningForestResult,
  spanningTreeDistance,
} from './treesCycles'

function graph(
  edges: GraphInput['edges'],
  count = 3,
): GraphInput {
  return {
    vertices: Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      x: 100 + index * 100,
      y: 100,
    })),
    edges,
    directed: false,
  }
}

describe('spanning forests and fundamental structures', () => {
  const triangle = graph([
    { source: 1, target: 2 },
    { source: 2, target: 3 },
    { source: 1, target: 3 },
  ])
  const forest = createSpanningForest(triangle)

  it('classifies branches and chords and reports rank and nullity', () => {
    expect(forest).toEqual({
      branchIndices: [0, 1],
      chordIndices: [2],
      componentCount: 1,
      rank: 2,
      nullity: 1,
    })
    expect([...spanningForestResult(triangle, forest).edgeStyles]).toEqual([
      [0, 'tree'],
      [1, 'tree'],
      [2, 'chord'],
    ])
  })

  it('highlights a chord circuit and a branch cut set with both tree sides', () => {
    const circuit = fundamentalCircuit(triangle, forest, 2)
    expect([...circuit.edgeStyles.keys()].sort((left, right) => left - right)).toEqual([0, 1, 2])

    const cut = fundamentalCutSet(triangle, forest, 0)
    expect([...cut.edgeStyles]).toEqual([[0, 'cut'], [2, 'cut']])
    expect(cut.nodeStyles.get(1)).toEqual({ colorIndex: 0, tag: 'S1' })
    expect(cut.nodeStyles.get(2)).toEqual({ colorIndex: 1, tag: 'S2' })
  })

  it('builds fundamental circuit and cut-set matrices', () => {
    expect(fundamentalCircuitMatrix(triangle, forest).table).toEqual({
      headers: ['Cuerda', 'e1', 'e2', 'e3'],
      rows: [['C#3', 1, 1, 1]],
    })
    expect(fundamentalCutSetMatrix(triangle, forest).table).toEqual({
      headers: ['Rama', 'e1', 'e2', 'e3'],
      rows: [
        ['R#1', 1, 0, 1],
        ['R#2', 0, 1, 1],
      ],
    })
  })

  it('treats parallel edges as chords and supports disconnected spanning forests', () => {
    const parallel = createSpanningForest(graph([
      { source: 1, target: 2 },
      { source: 1, target: 2 },
    ], 2))
    expect(parallel.branchIndices).toEqual([0])
    expect(parallel.chordIndices).toEqual([1])
    expect([...fundamentalCircuit(graph([
      { source: 1, target: 2 },
      { source: 1, target: 2 },
    ], 2), parallel, 1).edgeStyles]).toEqual([[0, 'highlight'], [1, 'highlight']])

    const disconnected = createSpanningForest(graph([
      { source: 1, target: 2 },
    ]))
    expect(disconnected.componentCount).toBe(2)
    expect(disconnected.rank).toBe(1)
    expect(disconnected.nullity).toBe(0)
  })
})

describe('spanning tree comparisons', () => {
  it('generates deterministic shuffled-Kruskal forests and calculates A minus B', () => {
    const input = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 1, target: 3 },
    ])
    const treeA = createSpanningForest(input)
    const treeB = generateRandomSpanningForest(input, 17)
    expect(generateRandomSpanningForest(input, 17)).toEqual(treeB)
    expect(treeB.branchIndices).toHaveLength(2)
    expect(treeB.branchIndices).not.toEqual(treeA.branchIndices)
    expect(spanningTreeDistance(treeA.branchIndices, treeB.branchIndices)).toBe(1)
    expect(spanningTreeDistance([0, 1], [1, 2])).toBe(1)
  })
})
