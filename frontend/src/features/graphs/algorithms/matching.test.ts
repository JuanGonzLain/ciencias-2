// Pruebas de los algoritmos de emparejamiento máximo.
import { describe, expect, it } from 'vitest'
import type { GraphInput } from '../editor/graphTypes'
import { maximumMatching } from './matching'

function graph(
  edges: GraphInput['edges'],
  count: number,
  directed = false,
): GraphInput {
  return {
    vertices: Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      x: 100 + index * 10,
      y: 100,
    })),
    edges,
    directed,
  }
}

describe('maximum matching', () => {
  it('uses augmenting paths for bipartite graphs and verifies Gallai and König', () => {
    const square = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 4 },
      { source: 4, target: 1 },
    ], 4)
    const result = maximumMatching(square)

    expect(result.summary[0]).toContain('α′(G) = 2')
    expect(result.summary.some((line) => line.includes('α(G) = 2; β(G) = n − α(G) = 2'))).toBe(true)
    expect(result.summary.some((line) => line.includes('α′ + β′ = n: se cumple'))).toBe(true)
    expect(result.summary.some((line) => line.includes('König α′(G) = β(G): se cumple'))).toBe(true)
    expect([...result.edgeStyles.values()]).toHaveLength(2)
  })

  it('uses exact matching for general graphs and computes their vertex-cover relation', () => {
    const triangle = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 1 },
    ], 3)
    const result = maximumMatching(triangle)

    expect(result.summary[0]).toContain('α′(G) = 1')
    expect(result.summary.some((line) => line.includes('α(G) = 1; β(G) = n − α(G) = 2'))).toBe(true)
    expect(result.summary.some((line) => line.includes('β′(G) = n − α′(G) = 2'))).toBe(true)
    expect(result.summary.at(-1)).toContain('no es bipartito')
  })

  it('reports that no edge cover exists when isolated vertices are present', () => {
    const result = maximumMatching(graph([
      { source: 1, target: 2 },
    ], 3))

    expect(result.summary.some((line) => line.includes('No existe recubrimiento por aristas'))).toBe(true)
    expect(result.summary.some((line) => line.includes('König'))).toBe(true)
  })

  it('collapses parallel and reverse directed edges on the simple underlying graph', () => {
    const result = maximumMatching(graph([
      { source: 1, target: 2 },
      { source: 2, target: 1 },
      { source: 1, target: 2 },
    ], 2, true))

    expect(result.edgeStyles.size).toBe(1)
    expect(result.summary[0]).toContain('α′(G) = 1')
    expect(result.summary.some((line) => line.includes('König α′(G) = β(G): se cumple'))).toBe(true)
  })

  it('warns when a general graph exceeds the exact matching limit', () => {
    const triangleWithIsolates = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 1 },
    ], 21)
    expect(maximumMatching(triangleWithIsolates).summary[0]).toContain('limitado a 20')
  })
})
