//ARchivo que contiene funciones de utilidad para trabajar con grafos, como crear vértices, generar claves de aristas, verificar ciclos y validar datos de grafos importados.
import type { Edge, GraphData, Vertex } from './graphTypes'

export const CANVAS_SIZE = 600
export const NODE_RADIUS = 21
export const MIN_VERTEX_COUNT = 1
export const MAX_VERTEX_COUNT = 30
export const MAX_EDGE_LABEL_LENGTH = 40

export function createVertices(count: number): Vertex[] { //Funcion crear vertices, recibe un numero de vertices a crear y retorna un arreglo de vertices con id y coordenadas x,y calculadas en base a un radio y un angulo para distribuirlos uniformemente en un circulo
  if (count === 1) return [{ id: 1, x: CANVAS_SIZE / 2, y: CANVAS_SIZE / 2 }]

  const center = CANVAS_SIZE / 2
  const radius = 205

  return Array.from({ length: count }, (_, index) => { //retorno de un arreglo de vertices, con un id y coordenadas x,y calculadas en base a un radio y un angulo
    const angle = (2 * Math.PI * index) / count - Math.PI / 2
    return {
      id: index + 1,
      x: center + radius * Math.cos(angle), //implementación de la formula para calcular las coordenadas x,y de un punto en un circulo, dado un radio y un angulo, sirve para distribuir los vertices de manera uniforme en un circulo
      y: center + radius * Math.sin(angle),
    }
  })
}

export function edgeKey(source: number, target: number, directed: boolean): string {
  return directed ? `${source}>${target}` : [source, target].sort((a, b) => a - b).join(':')
}

export function hasParallelEdges(edges: Edge[], directed: boolean): boolean {
  const seen = new Set<string>()
  return edges.some((edge) => {
    const key = edgeKey(edge.source, edge.target, directed)
    if (seen.has(key)) return true
    seen.add(key)
    return false
  })
}

export function hasDirectedCycle(edges: Edge[]): boolean {
  const outgoing = new Map<number, number[]>()
  for (const edge of edges) {
    const neighbors = outgoing.get(edge.source) ?? []
    neighbors.push(edge.target)
    outgoing.set(edge.source, neighbors)
  }

  const visiting = new Set<number>()
  const visited = new Set<number>()
  function visit(vertex: number): boolean {
    if (visiting.has(vertex)) return true
    if (visited.has(vertex)) return false

    visiting.add(vertex)
    for (const neighbor of outgoing.get(vertex) ?? []) {
      if (visit(neighbor)) return true
    }
    visiting.delete(vertex)
    visited.add(vertex)
    return false
  }

  return [...outgoing.keys()].some(visit)
}

export function validateGraphData(value: unknown): GraphData {
  if (!value || typeof value !== 'object') {
    throw new Error('El archivo no contiene un grafo válido.')
  }

  const graph = value as {
    vertices?: unknown
    edges?: unknown
    isDag?: unknown
    directed?: unknown
    labelsEnabled?: unknown
  }
  if (!Array.isArray(graph.vertices) || !Array.isArray(graph.edges)) {
    throw new Error('El JSON debe incluir las listas "vertices" y "edges".')
  }
  if (graph.vertices.length > MAX_VERTEX_COUNT) {
    throw new Error(`El grafo puede tener como máximo ${MAX_VERTEX_COUNT} vértices.`)
  }

  const vertices: Vertex[] = graph.vertices.map((item) => {
    if (!item || typeof item !== 'object') throw new Error('Hay un vértice inválido en el archivo.')
    const vertex = item as Partial<Vertex>
    if (
      typeof vertex.id !== 'number'
      || !Number.isInteger(vertex.id)
      || vertex.id < 1
      || typeof vertex.x !== 'number'
      || !Number.isFinite(vertex.x)
      || typeof vertex.y !== 'number'
      || !Number.isFinite(vertex.y)
      || vertex.x < NODE_RADIUS
      || vertex.x > CANVAS_SIZE - NODE_RADIUS
      || vertex.y < NODE_RADIUS
      || vertex.y > CANVAS_SIZE - NODE_RADIUS
    ) {
      throw new Error('Cada vértice debe tener un id entero y coordenadas válidas.')
    }
    return { id: vertex.id, x: vertex.x, y: vertex.y }
  })

  const vertexIds = new Set(vertices.map(({ id }) => id))
  if (vertexIds.size !== vertices.length) throw new Error('Los identificadores de vértice deben ser únicos.')

  const edges: Edge[] = graph.edges.map((item) => {
    if (!item || typeof item !== 'object') throw new Error('Hay una arista inválida en el archivo.')
    const edge = item as Partial<Edge>
    if (
      typeof edge.source !== 'number'
      || !Number.isInteger(edge.source)
      || typeof edge.target !== 'number'
      || !Number.isInteger(edge.target)
      || edge.source === edge.target
      || !vertexIds.has(edge.source ?? -1)
      || !vertexIds.has(edge.target ?? -1)
    ) {
      throw new Error('Cada arista debe conectar dos vértices distintos existentes.')
    }
    if (edge.label !== undefined && typeof edge.label !== 'string') {
      throw new Error('Las etiquetas de las aristas deben ser texto.')
    }
    if (typeof edge.label === 'string' && edge.label.length > MAX_EDGE_LABEL_LENGTH) {
      throw new Error(`Las etiquetas pueden tener como máximo ${MAX_EDGE_LABEL_LENGTH} caracteres.`)
    }
    return {
      source: edge.source,
      target: edge.target,
      ...(typeof edge.label === 'string' ? { label: edge.label } : {}),
    }
  })

  if (graph.isDag !== undefined && typeof graph.isDag !== 'boolean') {
    throw new Error('La opción "isDag" debe ser verdadera o falsa.')
  }
  if (graph.directed !== undefined && typeof graph.directed !== 'boolean') {
    throw new Error('La opción "directed" debe ser verdadera o falsa.')
  }
  if (graph.labelsEnabled !== undefined && typeof graph.labelsEnabled !== 'boolean') {
    throw new Error('La opción "labelsEnabled" debe ser verdadera o falsa.')
  }

  const isDag = graph.isDag === true
  const directed = isDag || (typeof graph.directed === 'boolean' ? graph.directed : isDag)
  if (isDag && hasDirectedCycle(edges)) {
    throw new Error('El grafo importado está marcado como DAG, pero contiene un ciclo.')
  }
  const labelsEnabled = typeof graph.labelsEnabled === 'boolean'
    ? graph.labelsEnabled
    : edges.some((edge) => Boolean(edge.label?.trim()))

  return { vertices, edges, isDag, directed, labelsEnabled }
}
