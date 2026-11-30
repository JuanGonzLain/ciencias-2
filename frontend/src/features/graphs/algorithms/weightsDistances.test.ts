// Pruebas de rutas mínimas, distancias y árboles ponderados.
import { describe, expect, it } from 'vitest'
import {
  bellmanFord,
  bellmanFordSteps,
  dijkstra,
  dijkstraSteps,
  eccentricities,
  floydWarshall,
  minimumSpanningForest,
  minimumSpanningForestSteps,
  type WeightedGraphInput,
} from './weightsDistances'

function graph(
  edges: WeightedGraphInput['edges'],
  directed = false,
  count = 3,
): WeightedGraphInput {
  return {
    vertices: Array.from({ length: count }, (_, index) => ({
      id: index + 1,
      x: 100 + index * 100,
      y: 100,
    })),
    edges,
    directed,
  }
}

describe('minimum spanning forests', () => {
  it('selects minimum and maximum trees by numeric edge labels', () => {
    const input = graph([
      { source: 1, target: 2, label: '1' },
      { source: 2, target: 3, label: '2' },
      { source: 1, target: 3, label: '4' },
    ])

    const minimum = minimumSpanningForest(input)
    const maximum = minimumSpanningForest(input, true)

    expect([...minimum.edgeStyles]).toEqual([[0, 'tree'], [1, 'tree'], [2, 'chord']])
    expect(minimum.summary[0]).toContain('peso total: 3')
    expect([...maximum.edgeStyles]).toEqual([[0, 'chord'], [1, 'tree'], [2, 'tree']])
    expect(maximum.summary[0]).toContain('peso total: 6')
  })

  it('returns a spanning forest for disconnected input and requires all weights', () => {
    const disconnected = minimumSpanningForest(graph([
      { source: 1, target: 2, label: '2' },
    ], false, 3))
    expect(disconnected.summary[1]).toContain('rango: 1')
    expect(disconnected.summary[1]).toContain('nulidad: 0')

    const missingWeight = minimumSpanningForest(graph([
      { source: 1, target: 2 },
      { source: 2, target: 3, label: '1' },
    ]))
    expect(missingWeight.summary[0]).toContain('#1 (1–2)')
  })

  it('exposes Kruskal decisions as edge deltas and a final summary', () => {
    const steps = minimumSpanningForestSteps(graph([
      { source: 1, target: 2, label: '1' },
      { source: 2, target: 3, label: '2' },
      { source: 1, target: 3, label: '4' },
    ]))

    expect(steps).toHaveLength(4)
    expect([...steps[1].edgeStyles]).toEqual([[0, 'tree']])
    expect([...steps[3].edgeStyles]).toEqual([[2, 'chord']])
    expect(steps[3].summary.join(' ')).toContain('peso total: 3')
  })
})

describe('shortest paths', () => {
  it('uses comma decimal labels and respects directed edges in Dijkstra', () => {
    const result = dijkstra(graph([
      { source: 1, target: 2, label: '1,5' },
      { source: 2, target: 3, label: '2' },
      { source: 1, target: 3, label: '5' },
    ], true), 1, 3)

    expect(result.summary[0]).toContain('distancia de 1 a 3 = 3,5')
    expect([...result.edgeStyles]).toEqual([[0, 'highlight'], [1, 'highlight']])
    expect(result.nodeStyles.get(3)?.tag).toBe('d=3,5')
  })

  it('refuses negative weights in Dijkstra and reports Bellman-Ford negative cycles', () => {
    const negativeUndirectedEdge = graph([{ source: 1, target: 2, label: '-1' }])
    expect(dijkstra(negativeUndirectedEdge, 1).summary[0]).toContain('Bellman-Ford')
    expect(bellmanFord(negativeUndirectedEdge, 1).summary[0]).toContain('ciclo negativo')

    const directedCycle = graph([
      { source: 1, target: 2, label: '1' },
      { source: 2, target: 3, label: '-3' },
      { source: 3, target: 1, label: '1' },
    ], true)
    expect(bellmanFord(directedCycle, 1).summary[0]).toContain('ciclo negativo alcanzable')
  })

  it('finds shortest paths through negative edges when there is no negative cycle', () => {
    const result = bellmanFord(graph([
      { source: 1, target: 2, label: '4' },
      { source: 2, target: 3, label: '-2' },
      { source: 1, target: 3, label: '5' },
    ], true), 1, 3)

    expect(result.summary[0]).toContain('distancia de 1 a 3 = 2')
    expect([...result.edgeStyles]).toEqual([[0, 'highlight'], [1, 'highlight']])
  })

  it('provides Dijkstra and Bellman-Ford distance snapshots through completion', () => {
    const input = graph([
      { source: 1, target: 2, label: '1' },
      { source: 2, target: 3, label: '2' },
      { source: 1, target: 3, label: '5' },
    ])
    const dijkstraSequence = dijkstraSteps(input, 1, 3)
    const bellmanFordSequence = bellmanFordSteps(input, 1, 3)

    expect(dijkstraSequence.length).toBeGreaterThan(1)
    expect(dijkstraSequence.at(-1)?.summary.join(' ')).toContain('distancia de 1 a 3 = 3')
    expect([...dijkstraSequence.at(-1)!.edgeStyles]).toEqual([
      [0, 'highlight'],
      [1, 'highlight'],
    ])
    expect(bellmanFordSequence.at(-1)?.summary.join(' ')).toContain('distancia de 1 a 3 = 3')
  })
})

describe('graph distances', () => {
  it('computes eccentricities, radius, diameter and center on connected graphs', () => {
    const result = eccentricities(graph([
      { source: 1, target: 2 },
      { source: 2, target: 3 },
    ]))

    expect(result.summary[1]).toContain('Radio: 1; diámetro: 2; centro: 2')
    expect(result.nodeStyles.get(2)).toEqual({ tag: 'e=1', colorIndex: 2 })
    expect(result.table?.rows).toEqual([[1, 2, 'No'], [2, 1, 'Sí'], [3, 2, 'No']])
  })

  it('rejects disconnected eccentricity requests and computes directed Floyd-Warshall', () => {
    expect(eccentricities(graph([{ source: 1, target: 2 }])).summary[0]).toContain('no es conexo')

    const result = floydWarshall(graph([
      { source: 1, target: 2, label: '2' },
      { source: 2, target: 3, label: '-1' },
      { source: 1, target: 3, label: '5' },
    ], true))
    expect(result.table?.rows).toEqual([
      [1, '0', '2', '1'],
      [2, '∞', '0', '-1'],
      [3, '∞', '∞', '0'],
    ])
  })

  it('reports negative cycles in Floyd-Warshall', () => {
    const result = floydWarshall(graph([
      { source: 1, target: 2, label: '-2' },
      { source: 2, target: 1, label: '1' },
    ], true))
    expect(result.summary[0]).toContain('ciclo negativo')
    expect(result.table).toBeUndefined()
  })
})
