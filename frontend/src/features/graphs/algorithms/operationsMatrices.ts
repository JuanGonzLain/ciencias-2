// Implementa operaciones entre grafos y genera matrices de adyacencia e incidencia.
import { createVertices, MAX_VERTEX_COUNT } from '../editor/graphUtils'
import type {
  Edge,
  GraphInput,
  GraphOperationResult,
  GraphResult,
  ResultOverlay,
  Vertex,
} from '../editor/graphTypes'

export type BinaryGraphOperation = 'union' | 'intersection' | 'ring-sum' | 'join' | 'cartesian'

function success(graph: GraphResult): GraphOperationResult {
  return { graph }
}

function failure(error: string): GraphOperationResult {
  return { error }
}

function cloneVertices(vertices: Vertex[]): Vertex[] {
  return vertices.map((vertex) => ({ ...vertex }))
}

function edgeKey(source: number, target: number): string {
  return source < target ? `${source}:${target}` : `${target}:${source}`
}

function simpleEdges(input: GraphInput): Edge[] {
  const found = new Map<string, Edge>()
  for (const edge of input.edges) {
    if (edge.source === edge.target) continue
    const source = Math.min(edge.source, edge.target)
    const target = Math.max(edge.source, edge.target)
    const key = edgeKey(source, target)
    if (!found.has(key)) found.set(key, { source, target })
  }
  return [...found.values()]
}

export function complementGraph(input: GraphInput): GraphOperationResult {
  const existing = new Set(simpleEdges(input).map(({ source, target }) => edgeKey(source, target)))
  const edges: Edge[] = []
  for (let source = 0; source < input.vertices.length; source += 1) {
    for (let target = source + 1; target < input.vertices.length; target += 1) {
      const sourceId = input.vertices[source].id
      const targetId = input.vertices[target].id
      if (!existing.has(edgeKey(sourceId, targetId))) {
        edges.push({ source: Math.min(sourceId, targetId), target: Math.max(sourceId, targetId) })
      }
    }
  }
  return success({ vertices: cloneVertices(input.vertices), edges })
}

export function lineGraph(input: GraphInput): GraphOperationResult {
  const originalEdges = simpleEdges(input)
  if (originalEdges.length > MAX_VERTEX_COUNT) {
    return failure(`El grafo lineal tendría ${originalEdges.length} vértices; el máximo permitido es ${MAX_VERTEX_COUNT}.`)
  }

  const vertices = createVertices(originalEdges.length)
  const edges: Edge[] = []
  for (let first = 0; first < originalEdges.length; first += 1) {
    for (let second = first + 1; second < originalEdges.length; second += 1) {
      const left = originalEdges[first]
      const right = originalEdges[second]
      if (
        left.source === right.source
        || left.source === right.target
        || left.target === right.source
        || left.target === right.target
      ) {
        edges.push({ source: first + 1, target: second + 1 })
      }
    }
  }
  return success({ vertices, edges })
}

export function removeVertex(input: GraphInput, vertexId: number): GraphOperationResult {
  if (!input.vertices.some(({ id }) => id === vertexId)) {
    return failure(`El vértice ${vertexId} no existe.`)
  }
  return success({
    vertices: input.vertices.filter(({ id }) => id !== vertexId).map((vertex) => ({ ...vertex })),
    edges: input.edges
      .filter((edge) => edge.source !== vertexId && edge.target !== vertexId)
      .map((edge) => ({ ...edge })),
  })
}

export function removeEdge(input: GraphInput, edgeIndex: number): GraphOperationResult {
  if (!input.edges[edgeIndex]) return failure(`La arista #${edgeIndex + 1} no existe.`)
  return success({
    vertices: cloneVertices(input.vertices),
    edges: input.edges.filter((_, index) => index !== edgeIndex).map((edge) => ({ ...edge })),
  })
}

export function contractEdge(input: GraphInput, edgeIndex: number): GraphOperationResult {
  const contractedEdge = input.edges[edgeIndex]
  if (!contractedEdge) return failure(`La arista #${edgeIndex + 1} no existe.`)

  const survivorId = contractedEdge.source
  const removedId = contractedEdge.target
  const survivor = input.vertices.find(({ id }) => id === survivorId)
  const removed = input.vertices.find(({ id }) => id === removedId)
  if (!survivor || !removed) return failure('No se pudieron encontrar los extremos de la arista.')

  const vertices = input.vertices
    .filter(({ id }) => id !== removedId)
    .map((vertex) => vertex.id === survivorId
      ? { ...vertex, x: (survivor.x + removed.x) / 2, y: (survivor.y + removed.y) / 2 }
      : { ...vertex })
  const edges = input.edges.flatMap((edge, index) => {
    if (index === edgeIndex) return []
    const source = edge.source === removedId ? survivorId : edge.source
    const target = edge.target === removedId ? survivorId : edge.target
    if (source === target) return []
    return [{ ...edge, source, target }]
  })
  return success({ vertices, edges })
}

function edgeMap(input: GraphInput): Map<string, Edge> {
  return new Map(
    simpleEdges(input).map((edge) => [edgeKey(edge.source, edge.target), edge]),
  )
}

function unionVertices(graphA: GraphInput, graphB: GraphInput): Vertex[] {
  const byId = new Map(graphA.vertices.map((vertex) => [vertex.id, { ...vertex }]))
  for (const vertex of graphB.vertices) {
    if (!byId.has(vertex.id)) byId.set(vertex.id, { ...vertex })
  }
  return [...byId.values()]
}

function vertexSetsOperation(
  operation: Extract<BinaryGraphOperation, 'union' | 'intersection' | 'ring-sum'>,
  graphA: GraphInput,
  graphB: GraphInput,
): GraphOperationResult {
  const vertices = operation === 'intersection'
    ? graphA.vertices.filter((vertex) => graphB.vertices.some(({ id }) => id === vertex.id)).map((vertex) => ({ ...vertex }))
    : unionVertices(graphA, graphB)
  if (vertices.length > MAX_VERTEX_COUNT) {
    return failure(`La operación produciría ${vertices.length} vértices; el máximo permitido es ${MAX_VERTEX_COUNT}.`)
  }

  const edgesA = edgeMap(graphA)
  const edgesB = edgeMap(graphB)
  let edges: Edge[]
  if (operation === 'union') {
    edges = [...edgesA.values(), ...[...edgesB].filter(([key]) => !edgesA.has(key)).map(([, edge]) => edge)]
  } else if (operation === 'intersection') {
    edges = [...edgesA].filter(([key]) => edgesB.has(key)).map(([, edge]) => edge)
  } else {
    edges = [
      ...[...edgesA].filter(([key]) => !edgesB.has(key)).map(([, edge]) => edge),
      ...[...edgesB].filter(([key]) => !edgesA.has(key)).map(([, edge]) => edge),
    ]
  }
  return success({
    vertices,
    edges: edges.map(({ source, target }) => ({ source, target })),
  })
}

function relabelledEdges(input: GraphInput, remap: Map<number, number>): Edge[] {
  return simpleEdges(input).flatMap(({ source, target }) => {
    const newSource = remap.get(source)
    const newTarget = remap.get(target)
    return newSource === undefined || newTarget === undefined
      ? []
      : [{ source: newSource, target: newTarget }]
  })
}

function joinGraphs(graphA: GraphInput, graphB: GraphInput): GraphOperationResult {
  const vertexCount = graphA.vertices.length + graphB.vertices.length
  if (vertexCount > MAX_VERTEX_COUNT) {
    return failure(`El join produciría ${vertexCount} vértices; el máximo permitido es ${MAX_VERTEX_COUNT}.`)
  }

  const remapA = new Map(graphA.vertices.map((vertex, index) => [vertex.id, index + 1]))
  const remapB = new Map(graphB.vertices.map((vertex, index) => [vertex.id, graphA.vertices.length + index + 1]))
  const edges = [
    ...relabelledEdges(graphA, remapA),
    ...relabelledEdges(graphB, remapB),
  ]
  for (const vertexA of graphA.vertices) {
    for (const vertexB of graphB.vertices) {
      const source = remapA.get(vertexA.id)
      const target = remapB.get(vertexB.id)
      if (source === undefined || target === undefined) {
        return failure('No se pudieron asignar identificadores a los vértices del join.')
      }
      edges.push({
        source,
        target,
      })
    }
  }
  return success({ vertices: createVertices(vertexCount), edges })
}

function cartesianProduct(graphA: GraphInput, graphB: GraphInput): GraphOperationResult {
  const vertexCount = graphA.vertices.length * graphB.vertices.length
  if (vertexCount > MAX_VERTEX_COUNT) {
    return failure(`El producto cartesiano produciría ${vertexCount} vértices; el máximo permitido es ${MAX_VERTEX_COUNT}.`)
  }

  const pairs = graphA.vertices.flatMap((vertexA) => (
    graphB.vertices.map((vertexB) => ({ vertexA, vertexB }))
  ))
  const idByPair = new Map(pairs.map(({ vertexA, vertexB }, index) => [
    `${vertexA.id}:${vertexB.id}`,
    index + 1,
  ]))
  const edges = new Map<string, Edge>()
  function addProductEdge(source: number | undefined, target: number | undefined) {
    if (source === undefined || target === undefined || source === target) return
    const key = edgeKey(source, target)
    if (!edges.has(key)) edges.set(key, { source: Math.min(source, target), target: Math.max(source, target) })
  }

  for (const edge of simpleEdges(graphA)) {
    for (const vertexB of graphB.vertices) {
      addProductEdge(
        idByPair.get(`${edge.source}:${vertexB.id}`),
        idByPair.get(`${edge.target}:${vertexB.id}`),
      )
    }
  }
  for (const edge of simpleEdges(graphB)) {
    for (const vertexA of graphA.vertices) {
      addProductEdge(
        idByPair.get(`${vertexA.id}:${edge.source}`),
        idByPair.get(`${vertexA.id}:${edge.target}`),
      )
    }
  }
  return {
    graph: {
      vertices: createVertices(vertexCount),
      edges: [...edges.values()],
    },
  }
}

export function binaryGraphOperation(
  operation: BinaryGraphOperation,
  graphA: GraphInput,
  graphB: GraphInput,
): GraphOperationResult {
  switch (operation) {
    case 'union':
    case 'intersection':
    case 'ring-sum':
      return vertexSetsOperation(operation, graphA, graphB)
    case 'join':
      return joinGraphs(graphA, graphB)
    case 'cartesian':
      return cartesianProduct(graphA, graphB)
  }
}

function emptyMatrixResult(summary: string, headers: Array<string | number>, rows: Array<Array<string | number>>): ResultOverlay {
  return {
    nodeStyles: new Map(),
    edgeStyles: new Map(),
    summary: [summary],
    table: {
      headers: headers.map(String),
      rows,
    },
  }
}

export function adjacencyMatrix(input: GraphInput): ResultOverlay {
  const ids = input.vertices.map(({ id }) => id)
  const indexById = new Map(ids.map((id, index) => [id, index]))
  const matrix = ids.map(() => ids.map(() => 0))
  for (const edge of input.edges) {
    const source = indexById.get(edge.source)
    const target = indexById.get(edge.target)
    if (source === undefined || target === undefined) continue
    matrix[source][target] += 1
    if (!input.directed) matrix[target][source] += 1
  }
  return emptyMatrixResult(
    `Matriz de adyacencia (${input.directed ? 'dirigida' : 'no dirigida'}); las entradas cuentan las aristas paralelas.`,
    ['Vértice', ...ids],
    ids.map((id, row) => [id, ...matrix[row]]),
  )
}

export function incidenceMatrix(input: GraphInput): ResultOverlay {
  const ids = input.vertices.map(({ id }) => id)
  const indexById = new Map(ids.map((id, index) => [id, index]))
  const matrix = ids.map(() => input.edges.map(() => 0))
  input.edges.forEach((edge, edgeIndex) => {
    const source = indexById.get(edge.source)
    const target = indexById.get(edge.target)
    if (source === undefined || target === undefined) return
    matrix[source][edgeIndex] = input.directed ? -1 : 1
    matrix[target][edgeIndex] = 1
  })
  return emptyMatrixResult(
    `Matriz de incidencia: ${input.directed ? '−1 en el origen y +1 en el destino' : '1 en cada extremo'}.`,
    ['Vértice', ...input.edges.map((_, index) => `e${index + 1}`)],
    ids.map((id, row) => [id, ...matrix[row]]),
  )
}
