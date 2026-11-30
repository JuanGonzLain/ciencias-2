//ARCHIVO PARAMETROS DE TIPOS DE GRAFOS, INTERFACES Y TIPOS DE RESULTADOS PARA LA APLICACION DE GRAFOS

export interface Vertex {
  id: number
  x: number
  y: number
}

export interface Edge {
  source: number
  target: number
  label?: string
}

export interface GraphData {
  vertices: Vertex[]
  edges: Edge[]
  isDag: boolean
  directed: boolean
  labelsEnabled: boolean
}

export interface GraphInput {
  vertices: Vertex[]
  edges: Edge[]
  directed: boolean
}

export interface GraphResult {
  vertices: Vertex[]
  edges: Edge[]
}

export type GraphOperationResult = { graph: GraphResult } | { error: string }

export interface GraphSnapshot extends Omit<GraphData, 'directed'> {
  directedFlag: boolean
  allowParallelEdges: boolean
  vertexCount: string
}

export type EdgeResultStyle = 'highlight' | 'tree' | 'chord' | 'cut' | 'matched'

export interface NodeResultStyle {
  colorIndex?: number
  tag?: string
}

export interface ResultTable {
  headers: string[]
  rows: Array<Array<string | number>>
}

export interface ResultOverlay {
  nodeStyles: Map<number, NodeResultStyle>
  edgeStyles: Map<number, EdgeResultStyle>
  summary: string[]
  table?: ResultTable
}

export interface SpanningForest {
  branchIndices: number[]
  chordIndices: number[]
  componentCount: number
  rank: number
  nullity: number
}

export type ActiveTool =
  | 'remove-vertex'
  | 'remove-edge'
  | 'contract-edge'
  | 'dijkstra'
  | 'bellman-ford'
  | 'fundamental-circuit'
  | 'fundamental-cut'
  | null
