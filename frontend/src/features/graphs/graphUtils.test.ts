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

describe('directed cycle validation', () => {
  it('detects a cycle and permits an acyclic directed graph', () => {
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

  it('defaults legacy DAG JSON to directed mode', () => {
    const graph = validateGraphData({
      vertices,
      edges: [{ source: 1, target: 2 }],
      isDag: true,
    })

    expect(graph.isDag).toBe(true)
    expect(graph.directed).toBe(true)
  })

  it('rejects cyclic DAG imports and invalid directed flags', () => {
    expect(() => validateGraphData({
      vertices,
      edges: [
        { source: 1, target: 2 },
        { source: 2, target: 1 },
      ],
      isDag: true,
    })).toThrow(/contiene un ciclo/)

    expect(() => validateGraphData({ vertices, edges: [], directed: 'yes' }))
      .toThrow(/directed/)
  })
})
