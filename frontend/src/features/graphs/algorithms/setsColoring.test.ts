// Pruebas de conjuntos independientes, dominación y coloreado de grafos.
import { describe, expect, it } from 'vitest'
import type { GraphInput } from '../editor/graphTypes'
import {
  chromaticPolynomial,
  exactColoring,
  exactColoringSteps,
  maximalIndependentSet,
  maximumIndependentSet,
  minimumDominatingSet,
} from './setsColoring'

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

describe('independent and dominating sets', () => {
  it('distinguishes a maximal set built greedily from a maximum set', () => {
    const star = graph([
      { source: 1, target: 2 },
      { source: 1, target: 3 },
      { source: 1, target: 4 },
    ], 4)

    const maximal = maximalIndependentSet(star)
    const maximum = maximumIndependentSet(star)

    expect(maximal.summary[0]).toContain('{1}')
    expect(maximum.summary[0]).toContain('α(G) = 3')
    expect(maximum.summary[1]).toContain('no necesariamente es máximo')
  })

  it('uses the simple undirected underlying graph and finds a minimum dominating set', () => {
    const input = graph([
      { source: 1, target: 2 },
      { source: 2, target: 1 },
      { source: 2, target: 3 },
    ], 3, true)
    const independent = maximumIndependentSet(input)
    const dominating = minimumDominatingSet(input)

    expect(independent.summary[0]).toContain('α(G) = 2')
    expect(dominating.summary[0]).toContain('γ(G) = 1')
    expect(dominating.nodeStyles.get(2)).toEqual({ colorIndex: 1, tag: 'D' })
  })

  it('warns when exact set algorithms exceed their vertex limit', () => {
    const largeGraph = graph([], 16)
    expect(maximumIndependentSet(largeGraph).summary[0]).toContain('limitado a 15')
    expect(minimumDominatingSet(largeGraph).summary[0]).toContain('limitado a 15')
  })
})

describe('coloring and chromatic polynomial', () => {
  it('finds an exact triangle coloring with independent color classes', () => {
    const triangle = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 1, target: 3 },
    ], 3)
    const result = exactColoring(triangle)

    expect(result.summary[0]).toContain('χ(G) = 3')
    expect(result.table?.rows).toHaveLength(3)
    expect(result.nodeStyles.get(1)?.tag).toMatch(/^c=/)
  })

  it('uses two colors for a bipartite path', () => {
    const path = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 4 },
    ], 4)
    const result = exactColoring(path)

    expect(result.summary[0]).toContain('χ(G) = 2')
    for (const edge of path.edges) {
      expect(result.nodeStyles.get(edge.source)?.colorIndex)
        .not.toBe(result.nodeStyles.get(edge.target)?.colorIndex)
    }
  })

  it('reveals the exact coloring one vertex at a time', () => {
    const triangle = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 1, target: 3 },
    ], 3)
    const steps = exactColoringSteps(triangle)

    expect(steps).toHaveLength(3)
    expect(steps.map((step) => step.nodeStyles.size)).toEqual([1, 2, 3])
    expect(steps.at(-1)?.summary[1]).toContain('χ(G) = 3')
  })

  it('computes chromatic polynomials and applies the lower size cap', () => {
    const triangle = graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 1, target: 3 },
    ], 3)
    expect(chromaticPolynomial(triangle).summary[0]).toContain('x^3 − 3x^2 + 2x')
    expect(chromaticPolynomial(graph([], 11)).summary[0]).toContain('limitado a 10')
    expect(exactColoring(graph([], 16)).summary[0]).toContain('limitado a 15')
  })
})
