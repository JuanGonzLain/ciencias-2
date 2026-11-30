// Pruebas de operaciones sobre grafos y construcción de matrices.
import { describe, expect, it } from 'vitest'
import type { GraphInput, GraphOperationResult } from '../editor/graphTypes'
import {
  adjacencyMatrix,
  binaryGraphOperation,
  complementGraph,
  contractEdge,
  incidenceMatrix,
  lineGraph,
  removeEdge,
  removeVertex,
} from './operationsMatrices'

function graph(
  edges: GraphInput['edges'],
  ids: number[],
  directed = false,
): GraphInput {
  return {
    vertices: ids.map((id, index) => ({ id, x: 100 + index * 100, y: 120 })),
    edges,
    directed,
  }
}

function unwrap(result: GraphOperationResult) {
  if ('error' in result) throw new Error(result.error)
  return result.graph
}

describe('single graph operations', () => {
  it('builds a simple undirected complement, collapsing parallel and reverse edges', () => {
    const result = unwrap(complementGraph(graph([
      { source: 1, target: 2, label: '5' },
      { source: 2, target: 1, label: '6' },
      { source: 3, target: 4 },
    ], [1, 2, 3, 4], true)))

    expect(result.edges).toEqual([
      { source: 1, target: 3 },
      { source: 1, target: 4 },
      { source: 2, target: 3 },
      { source: 2, target: 4 },
    ])
    expect(result.vertices.map(({ id }) => id)).toEqual([1, 2, 3, 4])
  })

  it('creates line-graph vertices from simple edges and enforces the vertex cap', () => {
    const result = unwrap(lineGraph(graph([
      { source: 1, target: 2, label: '2' },
      { source: 2, target: 3 },
      { source: 1, target: 2 },
    ], [1, 2, 3])))
    expect(result.vertices.map(({ id }) => id)).toEqual([1, 2])
    expect(result.edges).toEqual([{ source: 1, target: 2 }])

    const completeNine = graph(
      Array.from({ length: 9 }, (_, source) => (
        Array.from({ length: 9 - source - 1 }, (__, offset) => ({
          source: source + 1,
          target: source + offset + 2,
        }))
      )).flat(),
      Array.from({ length: 9 }, (_, index) => index + 1),
    )
    const oversizedLineGraph = lineGraph(completeNine)
    expect(oversizedLineGraph).toHaveProperty('error')
    expect('error' in oversizedLineGraph ? oversizedLineGraph.error : '')
      .toContain('máximo permitido es 30')
  })

  it('removes exact edges and vertices while preserving surviving labels and parallel edges', () => {
    const input = graph([
      { source: 1, target: 2, label: 'primera' },
      { source: 1, target: 2, label: 'segunda' },
      { source: 2, target: 3, label: 'tercera' },
    ], [1, 2, 3])
    expect(unwrap(removeEdge(input, 0)).edges).toEqual([
      { source: 1, target: 2, label: 'segunda' },
      { source: 2, target: 3, label: 'tercera' },
    ])
    expect(unwrap(removeVertex(input, 2))).toEqual({
      vertices: [
        { id: 1, x: 100, y: 120 },
        { id: 3, x: 300, y: 120 },
      ],
      edges: [],
    })
  })

  it('contracts one edge, removes resulting loops, and preserves surviving parallel labels', () => {
    const input = graph([
      { source: 1, target: 2, label: 'contraer' },
      { source: 2, target: 1, label: 'lazo resultante' },
      { source: 2, target: 3, label: 'desde 2' },
      { source: 1, target: 3, label: 'desde 1' },
    ], [1, 2, 3], true)
    const result = unwrap(contractEdge(input, 0))

    expect(result.vertices).toHaveLength(2)
    expect(result.vertices[0]).toEqual({ id: 1, x: 150, y: 120 })
    expect(result.edges).toEqual([
      { source: 1, target: 3, label: 'desde 2' },
      { source: 1, target: 3, label: 'desde 1' },
    ])
  })
})

describe('binary operations', () => {
  const graphA = graph([
    { source: 1, target: 2, label: 'A' },
    { source: 2, target: 1, label: 'paralela' },
    { source: 2, target: 3 },
  ], [1, 2, 3])
  const graphB = graph([
    { source: 2, target: 3, label: 'B' },
    { source: 3, target: 4 },
  ], [2, 3, 4])

  it('uses set semantics and identifies vertices by id', () => {
    expect(unwrap(binaryGraphOperation('union', graphA, graphB)).edges).toEqual([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 3, target: 4 },
    ])
    expect(unwrap(binaryGraphOperation('intersection', graphA, graphB))).toEqual({
      vertices: [
        { id: 2, x: 200, y: 120 },
        { id: 3, x: 300, y: 120 },
      ],
      edges: [{ source: 2, target: 3 }],
    })
    expect(unwrap(binaryGraphOperation('ring-sum', graphA, graphB)).edges).toEqual([
      { source: 1, target: 2 },
      { source: 3, target: 4 },
    ])
  })

  it('relabels join and Cartesian-product vertices', () => {
    const joined = unwrap(binaryGraphOperation(
      'join',
      graph([{ source: 10, target: 20 }], [10, 20]),
      graph([], [10]),
    ))
    expect(joined.vertices.map(({ id }) => id)).toEqual([1, 2, 3])
    expect(joined.edges).toEqual([
      { source: 1, target: 2 },
      { source: 1, target: 3 },
      { source: 2, target: 3 },
    ])

    const product = unwrap(binaryGraphOperation(
      'cartesian',
      graph([{ source: 1, target: 2 }], [1, 2]),
      graph([{ source: 5, target: 6 }], [5, 6]),
    ))
    expect(product.vertices.map(({ id }) => id)).toEqual([1, 2, 3, 4])
    expect(product.edges).toHaveLength(4)
  })

  it('blocks unions and products that exceed the vertex limit', () => {
    const idsA = Array.from({ length: 30 }, (_, index) => index + 1)
    const union = binaryGraphOperation('union', graph([], idsA), graph([], [31]))
    expect('error' in union ? union.error : '').toContain('máximo permitido es 30')

    const join = binaryGraphOperation('join', graph([], idsA), graph([], [31]))
    expect('error' in join ? join.error : '').toContain('máximo permitido es 30')

    const sixVertices = Array.from({ length: 6 }, (_, index) => index + 1)
    const product = binaryGraphOperation('cartesian', graph([], sixVertices), graph([], sixVertices))
    expect('error' in product ? product.error : '').toContain('máximo permitido es 30')
  })
})

describe('graph matrices', () => {
  it('counts parallel edges in adjacency matrices', () => {
    const result = adjacencyMatrix(graph([
      { source: 1, target: 2 },
      { source: 1, target: 2 },
    ], [1, 2]))

    expect(result.table).toEqual({
      headers: ['Vértice', '1', '2'],
      rows: [
        [1, 0, 2],
        [2, 2, 0],
      ],
    })

    const directed = adjacencyMatrix(graph([
      { source: 1, target: 2 },
      { source: 1, target: 2 },
      { source: 2, target: 1 },
    ], [1, 2], true))
    expect(directed.table?.rows).toEqual([
      [1, 0, 2],
      [2, 1, 0],
    ])
  })

  it('uses signed directed incidence and unsigned undirected incidence', () => {
    const directed = incidenceMatrix(graph([
      { source: 1, target: 2 },
      { source: 2, target: 1 },
    ], [1, 2], true))
    expect(directed.table?.rows).toEqual([
      [1, -1, 1],
      [2, 1, -1],
    ])

    const undirected = incidenceMatrix(graph([
      { source: 1, target: 2 },
      { source: 1, target: 2 },
    ], [1, 2]))
    expect(undirected.table?.rows).toEqual([
      [1, 1, 1],
      [2, 1, 1],
    ])
  })
})
