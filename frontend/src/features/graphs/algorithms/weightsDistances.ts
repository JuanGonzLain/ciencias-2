// Calcula rutas, distancias, excentricidades y bosques de expansión ponderados.
import type { Edge, GraphInput, ResultOverlay, Vertex } from '../editor/graphTypes'
import { DisjointSet } from './algorithmUtils'

export type WeightedGraphInput = GraphInput

interface WeightedEdge extends Edge {
  index: number
  weight: number
}

interface Arc {
  source: number
  target: number
  weight: number
  edgeIndex: number
}

const emptyStyles = () => ({
  nodeStyles: new Map<number, { colorIndex?: number; tag?: string }>(),
  edgeStyles: new Map<number, 'highlight' | 'tree' | 'chord' | 'cut' | 'matched'>(),
})

function formatNumber(value: number): string {
  if (value === Number.POSITIVE_INFINITY) return '∞'
  if (value === Number.NEGATIVE_INFINITY) return '−∞'
  const rounded = Number(value.toFixed(10))
  return new Intl.NumberFormat('es', { maximumFractionDigits: 10 }).format(rounded)
}

function parseWeights(input: WeightedGraphInput): WeightedEdge[] | ResultOverlay {
  const weightedEdges: WeightedEdge[] = []
  const offending: string[] = []

  input.edges.forEach((edge, index) => {
    const rawLabel = edge.label?.trim() ?? ''
    const weight = Number(rawLabel.replace(',', '.'))
    if (rawLabel === '' || !Number.isFinite(weight)) {
      offending.push(`#${index + 1} (${edge.source}–${edge.target})`)
      return
    }
    weightedEdges.push({ ...edge, index, weight })
  })

  if (offending.length > 0) {
    return {
      ...emptyStyles(),
      summary: [`Se requieren etiquetas numéricas en todas las aristas. Revisa: ${offending.join(', ')}.`],
    }
  }
  return weightedEdges
}

function isResultOverlay(value: WeightedEdge[] | ResultOverlay): value is ResultOverlay {
  return !Array.isArray(value)
}

function createArcs(edges: WeightedEdge[], directed: boolean): Arc[] {
  const arcs: Arc[] = []
  for (const edge of edges) {
    arcs.push({
      source: edge.source,
      target: edge.target,
      weight: edge.weight,
      edgeIndex: edge.index,
    })
    if (!directed) {
      arcs.push({
        source: edge.target,
        target: edge.source,
        weight: edge.weight,
        edgeIndex: edge.index,
      })
    }
  }
  return arcs
}

export function minimumSpanningForest(
  input: WeightedGraphInput,
  maximize = false,
): ResultOverlay {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return parsed

  const disjointSet = new DisjointSet(input.vertices.map(({ id }) => id))
  const orderedEdges = [...parsed].sort((left, right) => (
    (maximize ? right.weight - left.weight : left.weight - right.weight)
    || left.index - right.index
  ))
  const edgeStyles = new Map<number, 'tree' | 'chord'>(
    parsed.map(({ index }) => [index, 'chord']),
  )
  let totalWeight = 0
  let branches = 0

  for (const edge of orderedEdges) {
    if (!disjointSet.union(edge.source, edge.target)) continue
    edgeStyles.set(edge.index, 'tree')
    totalWeight += edge.weight
    branches += 1
  }

  const components = disjointSet.componentCount()
  const rank = input.vertices.length - components
  const nullity = input.edges.length - input.vertices.length + components
  const kind = maximize ? 'máximo' : 'mínimo'
  const structure = components <= 1 ? 'Árbol de expansión' : 'Bosque de expansión'

  return {
    ...emptyStyles(),
    edgeStyles,
    summary: [
      `${structure} ${kind}; peso total: ${formatNumber(totalWeight)}.`,
      `Vértices: ${input.vertices.length}; aristas: ${input.edges.length}; ramas: ${branches}; cuerdas: ${input.edges.length - branches}; rango: ${rank}; nulidad: ${nullity}; componentes: ${components}.`,
    ],
  }
}

export function minimumSpanningForestSteps(
  input: WeightedGraphInput,
  maximize = false,
): ResultOverlay[] {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return [parsed]

  const disjointSet = new DisjointSet(input.vertices.map(({ id }) => id))
  const orderedEdges = [...parsed].sort((left, right) => (
    (maximize ? right.weight - left.weight : left.weight - right.weight)
    || left.index - right.index
  ))
  const steps: ResultOverlay[] = [{
    ...emptyStyles(),
    summary: [`Inicio de Kruskal ${maximize ? 'máximo' : 'mínimo'}: aristas ordenadas por peso.`],
  }]
  let totalWeight = 0
  let branches = 0

  for (const [stepIndex, edge] of orderedEdges.entries()) {
    const isBranch = disjointSet.union(edge.source, edge.target)
    const style = isBranch ? 'tree' : 'chord'
    if (isBranch) {
      totalWeight += edge.weight
      branches += 1
    }
    steps.push({
      ...emptyStyles(),
      edgeStyles: new Map([[edge.index, style]]),
      summary: [
        `Paso ${stepIndex + 1} de ${orderedEdges.length}: arista #${edge.index + 1} (${formatNumber(edge.weight)}) ${isBranch ? 'aceptada como rama' : 'descartada como cuerda'}.`,
      ],
    })
  }

  const components = disjointSet.componentCount()
  const rank = input.vertices.length - components
  const nullity = input.edges.length - input.vertices.length + components
  const structure = components <= 1 ? 'Árbol de expansión' : 'Bosque de expansión'
  const summary = [
    `${structure} ${maximize ? 'máximo' : 'mínimo'} de Kruskal; peso total: ${formatNumber(totalWeight)}.`,
    `Vértices: ${input.vertices.length}; aristas: ${input.edges.length}; ramas: ${branches}; cuerdas: ${input.edges.length - branches}; rango: ${rank}; nulidad: ${nullity}; componentes: ${components}.`,
  ]
  steps[steps.length - 1].summary.push(...summary)
  return steps
}

function initializeDistances(vertices: Vertex[], source: number) {
  const distances = new Map(vertices.map(({ id }) => [id, Number.POSITIVE_INFINITY]))
  const previousEdges = new Map<number, number>()
  if (distances.has(source)) distances.set(source, 0)
  return { distances, previousEdges }
}

function shortestPathStyles(
  vertices: Vertex[],
  distances: Map<number, number>,
  previousEdges: Map<number, number>,
): ResultOverlay {
  const { nodeStyles, edgeStyles } = emptyStyles()
  for (const vertex of vertices) {
    nodeStyles.set(vertex.id, { tag: `d=${formatNumber(distances.get(vertex.id) ?? Infinity)}` })
  }
  for (const edgeIndex of previousEdges.values()) edgeStyles.set(edgeIndex, 'highlight')

  return { nodeStyles, edgeStyles, summary: [] }
}

function reconstructPath(
  source: number,
  target: number,
  previousEdges: Map<number, number>,
  edgeByIndex: Map<number, WeightedEdge>,
): number[] {
  const path: number[] = []
  const visited = new Set<number>()
  let current = target
  while (current !== source && !visited.has(current)) {
    visited.add(current)
    const edgeIndex = previousEdges.get(current)
    const edge = edgeIndex === undefined ? undefined : edgeByIndex.get(edgeIndex)
    if (edgeIndex === undefined || !edge) return []
    path.push(edgeIndex)
    current = edge.source === current ? edge.target : edge.source
  }
  return current === source ? path.reverse() : []
}

function createRouteResult(
  input: WeightedGraphInput,
  distances: Map<number, number>,
  previousEdges: Map<number, number>,
  source: number,
  target: number | undefined,
  edgeByIndex: Map<number, WeightedEdge>,
  algorithmName: string,
): ResultOverlay {
  const overlay = shortestPathStyles(input.vertices, distances, previousEdges)
  if (target !== undefined) {
    const path = reconstructPath(source, target, previousEdges, edgeByIndex)
    overlay.edgeStyles.clear()
    for (const edgeIndex of path) overlay.edgeStyles.set(edgeIndex, 'highlight')
    const targetDistance = distances.get(target)
    overlay.summary = Number.isFinite(targetDistance)
      ? [`${algorithmName}: distancia de ${source} a ${target} = ${formatNumber(targetDistance!)}; aristas del camino: ${path.length}.`]
      : [`${algorithmName}: no existe un camino de ${source} a ${target}.`]
  } else {
    overlay.summary = [
      `${algorithmName}: distancias mínimas desde el vértice ${source}.`,
      `Vértices alcanzables: ${[...distances].filter(([, distance]) => Number.isFinite(distance)).length} de ${input.vertices.length}.`,
    ]
  }
  return overlay
}

function createRouteStep(
  input: WeightedGraphInput,
  distances: Map<number, number>,
  previousEdges: Map<number, number>,
  source: number,
  target: number | undefined,
  edgeByIndex: Map<number, WeightedEdge>,
  stepSummary: string,
): ResultOverlay {
  const overlay = shortestPathStyles(input.vertices, distances, previousEdges)
  if (target !== undefined) {
    overlay.edgeStyles.clear()
    if (Number.isFinite(distances.get(target))) {
      for (const edgeIndex of reconstructPath(source, target, previousEdges, edgeByIndex)) {
        overlay.edgeStyles.set(edgeIndex, 'highlight')
      }
    }
  }
  overlay.summary = [stepSummary]
  return overlay
}

export function dijkstra(
  input: WeightedGraphInput,
  source: number,
  target?: number,
): ResultOverlay {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return parsed
  if (!input.vertices.some(({ id }) => id === source)) {
    return { ...emptyStyles(), summary: [`El vértice origen ${source} no existe.`] }
  }

  const negativeEdges = parsed.filter(({ weight }) => weight < 0)
  if (negativeEdges.length > 0) {
    const edges = negativeEdges.map(({ index, source: from, target: to }) => `#${index + 1} (${from}–${to})`)
    const suggestion = input.directed
      ? 'Usa Bellman-Ford para trabajar con pesos negativos.'
      : 'En un grafo no dirigido producen ciclos negativos; usa Bellman-Ford para comprobarlo.'
    return {
      ...emptyStyles(),
      summary: [`Dijkstra no admite pesos negativos (${edges.join(', ')}). ${suggestion}`],
    }
  }

  const arcs = createArcs(parsed, input.directed)
  const outgoing = new Map<number, Arc[]>()
  for (const arc of arcs) {
    const neighbors = outgoing.get(arc.source) ?? []
    neighbors.push(arc)
    outgoing.set(arc.source, neighbors)
  }

  const { distances, previousEdges } = initializeDistances(input.vertices, source)
  const pending = new Set(input.vertices.map(({ id }) => id))
  while (pending.size > 0) {
    let current: number | undefined
    let bestDistance = Number.POSITIVE_INFINITY
    for (const id of pending) {
      const distance = distances.get(id) ?? Number.POSITIVE_INFINITY
      if (distance < bestDistance) {
        current = id
        bestDistance = distance
      }
    }
    if (current === undefined) break
    pending.delete(current)
    for (const arc of outgoing.get(current) ?? []) {
      if (!pending.has(arc.target)) continue
      const candidate = bestDistance + arc.weight
      if (candidate < (distances.get(arc.target) ?? Number.POSITIVE_INFINITY)) {
        distances.set(arc.target, candidate)
        previousEdges.set(arc.target, arc.edgeIndex)
      }
    }
  }

  return createRouteResult(
    input,
    distances,
    previousEdges,
    source,
    target,
    new Map(parsed.map((edge) => [edge.index, edge])),
    'Dijkstra',
  )
}

export function dijkstraSteps(
  input: WeightedGraphInput,
  source: number,
  target?: number,
): ResultOverlay[] {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return [parsed]
  if (!input.vertices.some(({ id }) => id === source)) {
    return [{ ...emptyStyles(), summary: [`El vértice origen ${source} no existe.`] }]
  }

  if (parsed.some(({ weight }) => weight < 0)) return [dijkstra(input, source, target)]

  const arcs = createArcs(parsed, input.directed)
  const outgoing = new Map<number, Arc[]>()
  for (const arc of arcs) {
    const neighbors = outgoing.get(arc.source) ?? []
    neighbors.push(arc)
    outgoing.set(arc.source, neighbors)
  }

  const edgeByIndex = new Map(parsed.map((edge) => [edge.index, edge]))
  const { distances, previousEdges } = initializeDistances(input.vertices, source)
  const steps = [createRouteStep(
    input,
    distances,
    previousEdges,
    source,
    target,
    edgeByIndex,
    `Inicio de Dijkstra desde el vértice ${source}.`,
  )]
  const pending = new Set(input.vertices.map(({ id }) => id))
  let settledCount = 0

  while (pending.size > 0) {
    let current: number | undefined
    let bestDistance = Number.POSITIVE_INFINITY
    for (const id of pending) {
      const distance = distances.get(id) ?? Number.POSITIVE_INFINITY
      if (distance < bestDistance) {
        current = id
        bestDistance = distance
      }
    }
    if (current === undefined) break

    pending.delete(current)
    settledCount += 1
    for (const arc of outgoing.get(current) ?? []) {
      if (!pending.has(arc.target)) continue
      const candidate = bestDistance + arc.weight
      if (candidate < (distances.get(arc.target) ?? Number.POSITIVE_INFINITY)) {
        distances.set(arc.target, candidate)
        previousEdges.set(arc.target, arc.edgeIndex)
      }
    }
    steps.push(createRouteStep(
      input,
      distances,
      previousEdges,
      source,
      target,
      edgeByIndex,
      `Paso ${settledCount}: se fijó la distancia de ${current} en ${formatNumber(bestDistance)}.`,
    ))
  }

  steps[steps.length - 1].summary.push(
    ...createRouteResult(input, distances, previousEdges, source, target, edgeByIndex, 'Dijkstra').summary,
  )
  return steps
}

export function bellmanFord(
  input: WeightedGraphInput,
  source: number,
  target?: number,
): ResultOverlay {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return parsed
  if (!input.vertices.some(({ id }) => id === source)) {
    return { ...emptyStyles(), summary: [`El vértice origen ${source} no existe.`] }
  }
  if (!input.directed && parsed.some(({ weight }) => weight < 0)) {
    return {
      ...emptyStyles(),
      summary: ['Bellman-Ford detecta un ciclo negativo: en un grafo no dirigido, cualquier arista de peso negativo forma un ciclo negativo al recorrerse en ambos sentidos.'],
    }
  }

  const arcs = createArcs(parsed, input.directed)
  const { distances, previousEdges } = initializeDistances(input.vertices, source)
  for (let iteration = 1; iteration < input.vertices.length; iteration += 1) {
    let changed = false
    for (const arc of arcs) {
      const fromDistance = distances.get(arc.source) ?? Number.POSITIVE_INFINITY
      if (!Number.isFinite(fromDistance)) continue
      const candidate = fromDistance + arc.weight
      if (candidate < (distances.get(arc.target) ?? Number.POSITIVE_INFINITY)) {
        distances.set(arc.target, candidate)
        previousEdges.set(arc.target, arc.edgeIndex)
        changed = true
      }
    }
    if (!changed) break
  }

  const hasReachableNegativeCycle = arcs.some((arc) => {
    const fromDistance = distances.get(arc.source) ?? Number.POSITIVE_INFINITY
    return Number.isFinite(fromDistance)
      && fromDistance + arc.weight < (distances.get(arc.target) ?? Number.POSITIVE_INFINITY)
  })
  if (hasReachableNegativeCycle) {
    return {
      ...emptyStyles(),
      summary: [`Bellman-Ford detectó un ciclo negativo alcanzable desde el vértice ${source}; las distancias mínimas no están definidas.`],
    }
  }

  return createRouteResult(
    input,
    distances,
    previousEdges,
    source,
    target,
    new Map(parsed.map((edge) => [edge.index, edge])),
    'Bellman-Ford',
  )
}

export function bellmanFordSteps(
  input: WeightedGraphInput,
  source: number,
  target?: number,
): ResultOverlay[] {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return [parsed]
  if (!input.vertices.some(({ id }) => id === source)) {
    return [{ ...emptyStyles(), summary: [`El vértice origen ${source} no existe.`] }]
  }
  if (!input.directed && parsed.some(({ weight }) => weight < 0)) {
    return [bellmanFord(input, source, target)]
  }

  const arcs = createArcs(parsed, input.directed)
  const edgeByIndex = new Map(parsed.map((edge) => [edge.index, edge]))
  const { distances, previousEdges } = initializeDistances(input.vertices, source)
  const steps = [createRouteStep(
    input,
    distances,
    previousEdges,
    source,
    target,
    edgeByIndex,
    `Inicio de Bellman-Ford desde el vértice ${source}.`,
  )]
  for (let iteration = 1; iteration < input.vertices.length; iteration += 1) {
    let changed = false
    for (const arc of arcs) {
      const fromDistance = distances.get(arc.source) ?? Number.POSITIVE_INFINITY
      if (!Number.isFinite(fromDistance)) continue
      const candidate = fromDistance + arc.weight
      if (candidate < (distances.get(arc.target) ?? Number.POSITIVE_INFINITY)) {
        distances.set(arc.target, candidate)
        previousEdges.set(arc.target, arc.edgeIndex)
        changed = true
      }
    }
    steps.push(createRouteStep(
      input,
      distances,
      previousEdges,
      source,
      target,
      edgeByIndex,
      `Iteración ${iteration}: ${changed ? 'se actualizaron distancias.' : 'no hubo cambios; el algoritmo converge.'}`,
    ))
    if (!changed) break
  }

  const hasReachableNegativeCycle = arcs.some((arc) => {
    const fromDistance = distances.get(arc.source) ?? Number.POSITIVE_INFINITY
    return Number.isFinite(fromDistance)
      && fromDistance + arc.weight < (distances.get(arc.target) ?? Number.POSITIVE_INFINITY)
  })
  if (hasReachableNegativeCycle) {
    steps.push({
      ...emptyStyles(),
      summary: [`Bellman-Ford detectó un ciclo negativo alcanzable desde ${source}; las distancias mínimas no están definidas.`],
    })
    return steps
  }

  steps[steps.length - 1].summary.push(
    ...createRouteResult(input, distances, previousEdges, source, target, edgeByIndex, 'Bellman-Ford').summary,
  )
  return steps
}

export function eccentricities(input: WeightedGraphInput): ResultOverlay {
  const ids = input.vertices.map(({ id }) => id)
  if (ids.length === 0) {
    return { ...emptyStyles(), summary: ['Agrega al menos un vértice para calcular las excentricidades.'] }
  }

  const adjacency = new Map(ids.map((id) => [id, new Set<number>()]))
  for (const edge of input.edges) {
    adjacency.get(edge.source)?.add(edge.target)
    adjacency.get(edge.target)?.add(edge.source)
  }

  const eccentricity = new Map<number, number>()
  for (const source of ids) {
    const distances = new Map<number, number>([[source, 0]])
    const queue = [source]
    for (let index = 0; index < queue.length; index += 1) {
      const current = queue[index]
      for (const neighbor of adjacency.get(current) ?? []) {
        if (distances.has(neighbor)) continue
        distances.set(neighbor, (distances.get(current) ?? 0) + 1)
        queue.push(neighbor)
      }
    }
    if (distances.size !== ids.length) {
      return {
        ...emptyStyles(),
        summary: ['Las excentricidades, el radio, el diámetro y el centro requieren un grafo conexo. El grafo subyacente no es conexo.'],
      }
    }
    eccentricity.set(source, Math.max(...distances.values()))
  }

  const radius = Math.min(...eccentricity.values())
  const diameter = Math.max(...eccentricity.values())
  const centers = [...eccentricity]
    .filter(([, value]) => value === radius)
    .map(([id]) => id)
  const { nodeStyles } = emptyStyles()
  for (const [id, value] of eccentricity) {
    nodeStyles.set(id, {
      tag: `e=${value}`,
      ...(value === radius ? { colorIndex: 2 } : {}),
    })
  }

  return {
    ...emptyStyles(),
    nodeStyles,
    summary: [
      `Excentricidades: ${[...eccentricity].map(([id, value]) => `v${id}=${value}`).join(', ')}.`,
      `Radio: ${radius}; diámetro: ${diameter}; centro: ${centers.join(', ')}.`,
      `Comprobación radio ≤ diámetro ≤ 2·radio: ${radius <= diameter && diameter <= 2 * radius ? 'se cumple' : 'no se cumple'}.`,
    ],
    table: {
      headers: ['Vértice', 'Excentricidad', 'Centro'],
      rows: [...eccentricity].map(([id, value]) => [id, value, value === radius ? 'Sí' : 'No']),
    },
  }
}

export function floydWarshall(input: WeightedGraphInput): ResultOverlay {
  const parsed = parseWeights(input)
  if (isResultOverlay(parsed)) return parsed

  const ids = input.vertices.map(({ id }) => id)
  const indexById = new Map(ids.map((id, index) => [id, index]))
  const distances = ids.map((_, row) => ids.map((__, column) => row === column ? 0 : Infinity))
  for (const edge of parsed) {
    const source = indexById.get(edge.source)
    const target = indexById.get(edge.target)
    if (source === undefined || target === undefined) continue
    distances[source][target] = Math.min(distances[source][target], edge.weight)
    if (!input.directed) {
      distances[target][source] = Math.min(distances[target][source], edge.weight)
    }
  }

  for (let intermediate = 0; intermediate < ids.length; intermediate += 1) {
    for (let source = 0; source < ids.length; source += 1) {
      for (let target = 0; target < ids.length; target += 1) {
        const candidate = distances[source][intermediate] + distances[intermediate][target]
        if (candidate < distances[source][target]) distances[source][target] = candidate
      }
    }
  }

  if (distances.some((row, index) => row[index] < 0)) {
    return {
      ...emptyStyles(),
      summary: ['Floyd-Warshall detectó un ciclo negativo; las distancias mínimas no están definidas.'],
    }
  }

  return {
    ...emptyStyles(),
    summary: [`Matriz de distancias mínimas calculada con Floyd-Warshall para ${ids.length} vértices.`],
    table: {
      headers: ['Vértice', ...ids.map(String)],
      rows: ids.map((id, row) => [
        id,
        ...distances[row].map(formatNumber),
      ]),
    },
  }
}
