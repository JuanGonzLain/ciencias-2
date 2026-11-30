// Pruebas de creación, validación y utilidades básicas para grafos.
import { describe, expect, it } from 'vitest'
import { edgeKey, hasDirectedCycle, hasParallelEdges, validateGraphData } from './graphUtils'
import type { Edge, Vertex } from './graphTypes'

const vertices: Vertex[] = [
  { id: 1, x: 100, y: 100 },
  { id: 2, x: 200, y: 100 },
  { id: 3, x: 300, y: 100 },
]

describe('directed edge identity', () => {
  it('distinguishes reverse directed edges but merges them when undirected', () => {
    expect(edgeKey(1, 2, true)).not.toBe(edgeKey(2, 1, true))
    expect(edgeKey(1, 2, false)).toBe(edgeKey(2, 1, false))
  })

  it('detects parallel edges according to the graph direction mode', () => {
    const reverseEdges: Edge[] = [
      { source: 1, target: 2 },
      { source: 2, target: 1 },
    ]

    expect(hasParallelEdges(reverseEdges, true)).toBe(false)
    expect(hasParallelEdges(reverseEdges, false)).toBe(true)
    expect(hasParallelEdges([
      { source: 1, target: 2 },
      { source: 1, target: 2 },
    ], true)).toBe(true)
  })
})

describe('graph import direction', () => {
  it('treats legacy DAG JSON as directed', () => {
    const graph = validateGraphData({
      vertices,
      edges: [{ source: 1, target: 2 }],
      isDag: true,
    })

    expect(graph.directed).toBe(true)
    expect(graph).not.toHaveProperty('isDag')
  })

  it('rejects cyclic directed imports but permits undirected cycles', () => {
    const cycle = [
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 1 },
    ]

    expect(() => validateGraphData({ vertices, edges: cycle, directed: true }))
      .toThrow(/ciclo/)
    expect(validateGraphData({ vertices, edges: cycle, directed: false }).directed).toBe(false)
  })

  it('validates legacy DAG and directed flag types', () => {
    expect(() => validateGraphData({ vertices, edges: [], directed: 'yes' }))
      .toThrow(/directed/)
    expect(() => validateGraphData({ vertices, edges: [], isDag: 'yes' }))
      .toThrow(/isDag/)
  })
})

describe('directed cycle detection', () => {
  it('detects a cycle but permits acyclic edge sets', () => {
    expect(hasDirectedCycle([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 1 },
    ])).toBe(true)
    expect(hasDirectedCycle([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
    ])).toBe(false)
  })
})
