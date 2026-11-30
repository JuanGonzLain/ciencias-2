//archivo editor de grafos, contiene la logica de la interfaz de usuario para crear, editar y manipular grafos, incluyendo la creacion de vertices, aristas, herramientas de analisis y exportacion/importacion de grafos en formato JSON.

import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from 'react'
import { AppLayout } from '../../components/layout/AppLayout'
import { PageContainer } from '../../components/layout/PageContainer'
import { BackLink } from '../../components/navigation/BackLink'
import { PageHero } from '../../components/ui/PageHero'
import {
  bellmanFord,
  bellmanFordSteps,
  dijkstra,
  dijkstraSteps,
  eccentricities,
  floydWarshall,
  minimumSpanningForest,
  minimumSpanningForestSteps,
} from './algorithms/weightsDistances'
import {
  createSpanningForest,
  fundamentalCircuit,
  fundamentalCircuitMatrix,
  fundamentalCutSet,
  fundamentalCutSetMatrix,
  generateRandomSpanningForest,
  spanningForestResult,
  spanningTreeDistance,
} from './algorithms/treesCycles'
import {
  chromaticPolynomial,
  exactColoring,
  exactColoringSteps,
  maximalIndependentSet,
  maximumIndependentSet,
  minimumDominatingSet,
} from './algorithms/setsColoring'
import { maximumMatching } from './algorithms/matching'
import {
  adjacencyMatrix,
  binaryGraphOperation,
  complementGraph,
  contractEdge,
  incidenceMatrix,
  lineGraph,
  removeEdge,
  removeVertex,
  type BinaryGraphOperation,
} from './algorithms/operationsMatrices'
import { GraphToolsPanel } from './GraphToolsPanel'
import type {
  ActiveTool,
  Edge,
  GraphData,
  GraphOperationResult,
  GraphSnapshot,
  ResultOverlay,
  SpanningForest,
  Vertex,
} from './graphTypes'
import {
  CANVAS_SIZE,
  MAX_EDGE_LABEL_LENGTH,
  MAX_VERTEX_COUNT,
  MIN_VERTEX_COUNT,
  NODE_RADIUS,
  createVertices,
  edgeKey,
  hasDirectedCycle,
  hasParallelEdges,
  validateGraphData,
} from './graphUtils'
import './graphs.css'

interface EdgeGeometry {
  path: string
  labelX: number
  labelY: number
}

interface DragState {
  id: number
  pointerId: number
  startX: number
  startY: number
  moved: boolean
}

interface StepSequence {
  label: string
  steps: ResultOverlay[]
  currentIndex: number
  accumulateEdges: boolean
}

function createEdgeGeometry(
  edge: Edge,
  offset: number,
  vertices: Vertex[],
  directed: boolean,
): EdgeGeometry | null {
  const sourceId = directed ? edge.source : Math.min(edge.source, edge.target)
  const targetId = directed ? edge.target : Math.max(edge.source, edge.target)
  const source = vertices.find((vertex) => vertex.id === sourceId)
  const target = vertices.find((vertex) => vertex.id === targetId)
  if (!source || !target) return null

  const dx = target.x - source.x
  const dy = target.y - source.y
  const rawLength = Math.hypot(dx, dy)
  const unitX = rawLength === 0 ? 1 : dx / rawLength
  const unitY = rawLength === 0 ? 0 : dy / rawLength
  const startX = source.x + unitX * NODE_RADIUS
  const startY = source.y + unitY * NODE_RADIUS
  const endX = target.x - unitX * NODE_RADIUS
  const endY = target.y - unitY * NODE_RADIUS
  const controlX = (startX + endX) / 2 - unitY * offset
  const controlY = (startY + endY) / 2 + unitX * offset
  return {
    path: `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`,
    labelX: (startX + 2 * controlX + endX) / 4,
    labelY: (startY + 2 * controlY + endY) / 4,
  }
}

export function GraphEditor() {
  const [vertices, setVertices] = useState<Vertex[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [vertexCount, setVertexCount] = useState('5')
  const [allowParallelEdges, setAllowParallelEdges] = useState(false)
  const [isDag, setIsDag] = useState(false)
  const [directedFlag, setDirectedFlag] = useState(false)
  const [labelsEnabled, setLabelsEnabled] = useState(false)
  const [selectedVertex, setSelectedVertex] = useState<number | null>(null)
  const [selectedEdgeIndex, setSelectedEdgeIndex] = useState<number | null>(null)
  const [activeTool, setActiveTool] = useState<ActiveTool>(null)
  const [routeSource, setRouteSource] = useState<number | null>(null)
  const [routeTarget, setRouteTarget] = useState<number | null>(null)
  const [graphB, setGraphB] = useState<GraphData | null>(null)
  const [currentTree, setCurrentTree] = useState<SpanningForest | null>(null)
  const [treeA, setTreeA] = useState<number[] | null>(null)
  const [treeDistance, setTreeDistance] = useState<number | null>(null)
  const [result, setResult] = useState<ResultOverlay | null>(null)
  const [stepSequence, setStepSequence] = useState<StepSequence | null>(null)
  const [undoSnapshot, setUndoSnapshot] = useState<GraphSnapshot | null>(null)
  const [message, setMessage] = useState('Elige la cantidad de vértices para comenzar.')
  const [error, setError] = useState('')
  const dragRef = useRef<DragState | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const graphBFileInputRef = useRef<HTMLInputElement>(null)
  const treeSeedRef = useRef(0)
  const directed = isDag || directedFlag

  function clearResult() {
    setResult(null)
    setStepSequence(null)
  }

  function clearTreeState() {
    setCurrentTree(null)
    setTreeA(null)
    setTreeDistance(null)
  }

  function applyGraphOperation(
    operation: GraphOperationResult,
    successMessage: string,
    mode: 'preserve' | 'contract' | 'simple' = 'simple',
  ) {
    if ('error' in operation) {
      setError(operation.error)
      setMessage('No se aplicaron cambios al grafo.')
      return
    }

    replaceGraph({
      ...operation.graph,
      isDag: mode === 'preserve' && isDag,
      directed: mode === 'simple' ? false : directed,
      labelsEnabled: mode === 'simple' ? false : labelsEnabled,
    })
    setVertexCount(String(operation.graph.vertices.length || MIN_VERTEX_COUNT))
    setError('')
    setMessage(successMessage)
  }

  function snapshotGraph(): GraphSnapshot {
    return {
      vertices,
      edges,
      isDag,
      directedFlag,
      labelsEnabled,
      allowParallelEdges,
      vertexCount,
    }
  }

  function replaceGraph(graph: GraphData) {
    setUndoSnapshot(snapshotGraph())
    setVertices(graph.vertices)
    setEdges(graph.edges)
    setIsDag(graph.isDag)
    setDirectedFlag(graph.directed)
    setLabelsEnabled(graph.labelsEnabled)
    setAllowParallelEdges(hasParallelEdges(graph.edges, graph.directed))
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setActiveTool(null)
    setRouteSource(null)
    setRouteTarget(null)
    clearTreeState()
    clearResult()
  }

  function undoGraph() {
    if (!undoSnapshot) return
    setVertices(undoSnapshot.vertices)
    setEdges(undoSnapshot.edges)
    setIsDag(undoSnapshot.isDag)
    setDirectedFlag(undoSnapshot.directedFlag)
    setLabelsEnabled(undoSnapshot.labelsEnabled)
    setAllowParallelEdges(undoSnapshot.allowParallelEdges)
    setVertexCount(undoSnapshot.vertexCount)
    setUndoSnapshot(null)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setActiveTool(null)
    setRouteSource(null)
    setRouteTarget(null)
    clearTreeState()
    clearResult()
    setError('')
    setMessage('Se deshizo el último reemplazo del grafo.')
  }

  function createGraph() {
    const count = Number(vertexCount)
    if (!Number.isInteger(count) || count < MIN_VERTEX_COUNT || count > MAX_VERTEX_COUNT) {
      setError(`Ingresa una cantidad entre ${MIN_VERTEX_COUNT} y ${MAX_VERTEX_COUNT}.`)
      return
    }

    replaceGraph({
      vertices: createVertices(count),
      edges: [],
      isDag: false,
      directed: false,
      labelsEnabled: false,
    })
    setError('')
    setMessage(`Grafo creado con ${count} ${count === 1 ? 'vértice' : 'vértices'}.`)
  }

  function addVertex() {
    if (vertices.length >= MAX_VERTEX_COUNT) {
      setError(`El grafo puede tener como máximo ${MAX_VERTEX_COUNT} vértices.`)
      return
    }

    const id = Math.max(0, ...vertices.map((vertex) => vertex.id)) + 1
    const angle = vertices.length * 2.4 - Math.PI / 2
    const radius = Math.min(205, 55 + vertices.length * 11)
    const center = CANVAS_SIZE / 2
    setVertices([...vertices, {
      id,
      x: center + radius * Math.cos(angle),
      y: center + radius * Math.sin(angle),
    }])
    clearTreeState()
    clearResult()
    setVertexCount(String(vertices.length + 1))
    setError('')
    setMessage(`Vértice ${id} agregado. Selecciona dos vértices para conectarlos.`)
  }

  function selectVertex(id: number) {
    setSelectedEdgeIndex(null)
    if (selectedVertex === null) {
      setSelectedVertex(id)
      setMessage(
        directed
          ? `Vértice ${id} seleccionado como origen. Elige el vértice destino.`
          : `Vértice ${id} seleccionado. Ahora elige otro vértice para crear una arista.`,
      )
      return
    }

    if (selectedVertex === id) {
      setSelectedVertex(null)
      setMessage('Selección cancelada.')
      return
    }

    const edgeIdentifier = edgeKey(selectedVertex, id, directed)
    const existingCount = edges.filter(
      (edge) => edgeKey(edge.source, edge.target, directed) === edgeIdentifier,
    ).length
    const newEdge = { source: selectedVertex, target: id }
    if (isDag && hasDirectedCycle([...edges, newEdge])) {
      setMessage(`No se puede agregar la arista ${selectedVertex} → ${id}: crearía un ciclo.`)
    } else if (existingCount > 0 && !allowParallelEdges) {
      setMessage(`La arista entre ${selectedVertex} y ${id} ya existe.`)
    } else {
      setEdges([...edges, newEdge])
      clearTreeState()
      clearResult()
      if (labelsEnabled) setSelectedEdgeIndex(edges.length)
      const edgeNumber = existingCount + 1
      setMessage(
        existingCount > 0
          ? `Arista paralela ${edgeNumber} agregada entre ${selectedVertex} y ${id}.`
          : `Arista agregada entre ${selectedVertex} y ${id}.`,
      )
    }
    setSelectedVertex(null)
  }

  function startRouteTool(algorithm: 'dijkstra' | 'bellman-ford') {
    setStepSequence(null)
    setActiveTool(algorithm)
    setRouteSource(null)
    setRouteTarget(null)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setError('')
    setMessage(`Haz clic en el vértice origen para ${algorithm === 'dijkstra' ? 'Dijkstra' : 'Bellman-Ford'}. Luego puedes elegir un destino opcional.`)
  }

  function handleVertexClick(id: number) {
    if (activeTool === 'remove-vertex') {
      applyGraphOperation(
        removeVertex({ vertices, edges, directed }, id),
        `Vértice ${id} y sus aristas incidentes eliminados.`,
        'preserve',
      )
      return
    }
    if (activeTool === 'dijkstra' || activeTool === 'bellman-ford') {
      setSelectedVertex(id)
      setSelectedEdgeIndex(null)
      if (routeSource === null) {
        setRouteSource(id)
        setRouteTarget(null)
        setMessage(`Vértice ${id} seleccionado como origen. Haz clic en otro vértice para elegir un destino opcional.`)
      } else if (routeSource === id) {
        setRouteTarget(null)
        setMessage(`El vértice ${id} sigue como origen; se quitó el destino opcional.`)
      } else {
        setRouteTarget(id)
        setMessage(`Origen ${routeSource} y destino ${id} seleccionados.`)
      }
      return
    }
    if (activeTool !== null) {
      setSelectedVertex(id)
      setSelectedEdgeIndex(null)
      setMessage(`La herramienta activa recibió el vértice ${id}.`)
      return
    }
    selectVertex(id)
  }

  function handleEdgeClick(index: number) {
    const edge = edges[index]
    if (!edge) return
    if (activeTool !== null) {
      if (activeTool === 'remove-edge') {
        applyGraphOperation(
          removeEdge({ vertices, edges, directed }, index),
          `Arista #${index + 1} eliminada.`,
          'preserve',
        )
        return
      }
      if (activeTool === 'contract-edge') {
        applyGraphOperation(
          contractEdge({ vertices, edges, directed }, index),
          `Arista #${index + 1} contraída: el vértice ${edge.target} se fusionó con ${edge.source}; se eliminaron los lazos resultantes.`,
          'contract',
        )
        return
      }
      if (activeTool === 'dijkstra' || activeTool === 'bellman-ford') {
        setMessage('Esta herramienta selecciona vértices: elige primero el origen y luego, si quieres, el destino.')
        return
      }
      if (activeTool === 'fundamental-circuit' || activeTool === 'fundamental-cut') {
        const validEdge = activeTool === 'fundamental-circuit'
          ? currentTree?.chordIndices.includes(index)
          : currentTree?.branchIndices.includes(index)
        if (!validEdge || currentTree === null) {
          setSelectedEdgeIndex(index)
          setMessage(
            activeTool === 'fundamental-circuit'
              ? 'Esa arista no es una cuerda del árbol actual. Elige una arista discontinua.'
              : 'Esa arista no es una rama del árbol actual. Elige una arista gruesa.',
          )
          return
        }
        applyAlgorithmResult(
          activeTool === 'fundamental-circuit'
            ? fundamentalCircuit({ vertices, edges, directed }, currentTree, index)
            : fundamentalCutSet({ vertices, edges, directed }, currentTree, index),
        )
        return
      }
      setSelectedVertex(null)
      setSelectedEdgeIndex(index)
      setMessage(`La herramienta activa recibió la arista ${index + 1}.`)
      return
    }
    if (!labelsEnabled) return

    setSelectedVertex(null)
    setSelectedEdgeIndex(index)
    setMessage(`Arista entre ${edge.source} y ${edge.target} seleccionada para etiquetar.`)
  }

  function startTreeSelection(tool: 'fundamental-circuit' | 'fundamental-cut') {
    setStepSequence(null)
    setActiveTool(tool)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setMessage(
      tool === 'fundamental-circuit'
        ? 'Haz clic en una cuerda (arista discontinua) para resaltar su circuito fundamental.'
        : 'Haz clic en una rama (arista gruesa) para resaltar su corte fundamental.',
    )
  }

  function startGraphEditTool(tool: 'remove-vertex' | 'remove-edge' | 'contract-edge') {
    setStepSequence(null)
    setActiveTool(tool)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setError('')
    setMessage(
      tool === 'remove-vertex'
        ? 'Haz clic en el vértice que quieres eliminar.'
        : tool === 'remove-edge'
          ? 'Haz clic en la arista que quieres eliminar.'
          : 'Haz clic en la arista que quieres contraer.',
    )
  }

  function applyAlgorithmResult(nextResult: ResultOverlay) {
    setStepSequence(null)
    setResult(nextResult)
    setActiveTool(null)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setRouteSource(null)
    setRouteTarget(null)
    setError('')
    setMessage(nextResult.summary.join(' '))
  }

  function beginStepSequence(label: string, steps: ResultOverlay[], accumulateEdges = false) {
    if (steps.length <= 1) {
      applyAlgorithmResult(steps[0] ?? {
        nodeStyles: new Map(),
        edgeStyles: new Map(),
        summary: ['No hay pasos disponibles para este grafo.'],
      })
      return
    }

    setActiveTool(null)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setRouteSource(null)
    setRouteTarget(null)
    setError('')
    setStepSequence({ label, steps, currentIndex: 0, accumulateEdges })
    setResult(steps[0])
    setMessage(steps[0].summary.join(' '))
  }

  function advanceStepSequence() {
    if (!stepSequence || stepSequence.currentIndex >= stepSequence.steps.length - 1) return
    const currentIndex = stepSequence.currentIndex + 1
    const nextStep = stepSequence.steps[currentIndex]
    const nextResult = stepSequence.accumulateEdges && result
      ? {
          ...nextStep,
          nodeStyles: new Map([...result.nodeStyles, ...nextStep.nodeStyles]),
          edgeStyles: new Map([...result.edgeStyles, ...nextStep.edgeStyles]),
        }
      : nextStep
    setStepSequence({ ...stepSequence, currentIndex })
    setResult(nextResult)
    setMessage(nextResult.summary.join(' '))
  }

  function cancelStepSequence() {
    setStepSequence(null)
    setMessage('Secuencia paso a paso cerrada; se conserva el resultado actual.')
  }

  function calculateSpanningForest(maximize: boolean) {
    applyAlgorithmResult(minimumSpanningForest({ vertices, edges, directed }, maximize))
  }

  function startSpanningForestSteps(maximize: boolean) {
    beginStepSequence(
      'Kruskal',
      minimumSpanningForestSteps({ vertices, edges, directed }, maximize),
      true,
    )
  }

  function calculateUnweightedSpanningForest() {
    const graph = { vertices, edges, directed }
    const forest = createSpanningForest(graph)
    setCurrentTree(forest)
    setTreeDistance(null)
    applyAlgorithmResult(spanningForestResult(graph, forest))
  }

  function calculateTreeMatrix(matrix: 'circuit' | 'cut') {
    if (!currentTree) {
      setError('Calcula primero un árbol generador o bosque.')
      return
    }
    const graph = { vertices, edges, directed }
    applyAlgorithmResult(
      matrix === 'circuit'
        ? fundamentalCircuitMatrix(graph, currentTree)
        : fundamentalCutSetMatrix(graph, currentTree),
    )
  }

  function saveTreeA() {
    if (!currentTree) return
    setTreeA([...currentTree.branchIndices])
    setTreeDistance(null)
    setMessage(`Árbol A guardado con ${currentTree.branchIndices.length} ramas.`)
  }

  function generateTreeB() {
    const graph = { vertices, edges, directed }
    treeSeedRef.current += 1
    const seed = treeSeedRef.current
    const forest = generateRandomSpanningForest(graph, seed)
    setCurrentTree(forest)
    const distance = treeA === null
      ? null
      : spanningTreeDistance(treeA, forest.branchIndices)
    setTreeDistance(distance)
    const nextResult = spanningForestResult(graph, forest)
    nextResult.summary.push(
      distance === null
        ? 'Árbol B aleatorio generado con Kruskal y aristas barajadas.'
        : `Árbol B aleatorio generado. Distancia d(A, B) = ${distance}.`,
    )
    applyAlgorithmResult(nextResult)
  }

  function calculateRoute(algorithm: 'dijkstra' | 'bellman-ford') {
    if (routeSource === null) {
      setError('Selecciona un vértice origen en el lienzo.')
      return
    }
    const graph = { vertices, edges, directed }
    applyAlgorithmResult(
      algorithm === 'dijkstra'
        ? dijkstra(graph, routeSource, routeTarget ?? undefined)
        : bellmanFord(graph, routeSource, routeTarget ?? undefined),
    )
  }

  function startRouteSteps(algorithm: 'dijkstra' | 'bellman-ford') {
    if (routeSource === null) {
      setError('Selecciona un vértice origen en el lienzo.')
      return
    }
    const graph = { vertices, edges, directed }
    const steps = algorithm === 'dijkstra'
      ? dijkstraSteps(graph, routeSource, routeTarget ?? undefined)
      : bellmanFordSteps(graph, routeSource, routeTarget ?? undefined)
    beginStepSequence(algorithm === 'dijkstra' ? 'Dijkstra' : 'Bellman-Ford', steps)
  }

  function calculateEccentricities() {
    applyAlgorithmResult(eccentricities({ vertices, edges, directed }))
  }

  function calculateAllPairs() {
    applyAlgorithmResult(floydWarshall({ vertices, edges, directed }))
  }

  function calculateMaximalIndependentSet() {
    applyAlgorithmResult(maximalIndependentSet({ vertices, edges, directed }))
  }

  function calculateMaximumIndependentSet() {
    applyAlgorithmResult(maximumIndependentSet({ vertices, edges, directed }))
  }

  function calculateColoring() {
    applyAlgorithmResult(exactColoring({ vertices, edges, directed }))
  }

  function startColoringSteps() {
    beginStepSequence('Coloración', exactColoringSteps({ vertices, edges, directed }))
  }

  function calculateChromaticPolynomial() {
    applyAlgorithmResult(chromaticPolynomial({ vertices, edges, directed }))
  }

  function calculateDominatingSet() {
    applyAlgorithmResult(minimumDominatingSet({ vertices, edges, directed }))
  }

  function calculateMaximumMatching() {
    applyAlgorithmResult(maximumMatching({ vertices, edges, directed }))
  }

  function calculateComplement() {
    applyGraphOperation(
      complementGraph({ vertices, edges, directed }),
      'Complemento creado como grafo simple no dirigido.',
    )
  }

  function calculateLineGraph() {
    applyGraphOperation(
      lineGraph({ vertices, edges, directed }),
      'Grafo lineal creado como grafo simple no dirigido.',
    )
  }

  function calculateBinaryOperation(operation: BinaryGraphOperation) {
    if (!graphB) {
      setError('Carga el grafo B antes de aplicar una operación binaria.')
      return
    }
    const operationNames: Record<BinaryGraphOperation, string> = {
      union: 'Unión',
      intersection: 'Intersección',
      'ring-sum': 'Suma simétrica',
      join: 'Unión completa',
      cartesian: 'Producto cartesiano',
    }
    applyGraphOperation(
      binaryGraphOperation(operation, { vertices, edges, directed }, graphB),
      `${operationNames[operation]} aplicada; se creó un grafo simple no dirigido.`,
    )
  }

  function calculateAdjacencyMatrix() {
    applyAlgorithmResult(adjacencyMatrix({ vertices, edges, directed }))
  }

  function calculateIncidenceMatrix() {
    applyAlgorithmResult(incidenceMatrix({ vertices, edges, directed }))
  }

  function moveVertex(event: PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width) * CANVAS_SIZE
    const y = ((event.clientY - bounds.top) / bounds.height) * CANVAS_SIZE
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
      drag.moved = true
    }
    setVertices((current) => current.map((vertex) => (
      vertex.id === drag.id
        ? {
          ...vertex,
          x: Math.max(NODE_RADIUS, Math.min(CANVAS_SIZE - NODE_RADIUS, x)),
          y: Math.max(NODE_RADIUS, Math.min(CANVAS_SIZE - NODE_RADIUS, y)),
        }
        : vertex
    )))
  }

  function startDragging(event: PointerEvent<SVGGElement>, id: number) {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    }
  }

  function finishDragging(event: PointerEvent<SVGGElement>, id: number) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    if (!drag.moved) handleVertexClick(id)
  }

  async function importGraph(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const graph = validateGraphData(JSON.parse(await file.text()))
      replaceGraph(graph)
      setVertexCount(String(graph.vertices.length || MIN_VERTEX_COUNT))
      setError('')
      setMessage(
        `Grafo importado con ${graph.vertices.length} ${graph.vertices.length === 1 ? 'vértice' : 'vértices'}${graph.isDag ? ' en modo DAG' : graph.directed ? ' en modo dirigido' : ''}.`,
      )
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No se pudo importar el grafo.')
    } finally {
      event.target.value = ''
    }
  }

  async function importGraphB(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const importedGraph = validateGraphData(JSON.parse(await file.text()))
      setGraphB(importedGraph)
      setError('')
      setMessage(`Grafo B cargado con ${importedGraph.vertices.length} vértices y ${importedGraph.edges.length} aristas; el grafo actual no se modificó.`)
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No se pudo cargar el grafo B.')
    } finally {
      event.target.value = ''
    }
  }

  function exportGraph() {
    const graph = JSON.stringify({ vertices, edges, isDag, directed, labelsEnabled }, null, 2)
    const url = URL.createObjectURL(new Blob([graph], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'grafo.json'
    link.click()
    URL.revokeObjectURL(url)
    setMessage('Grafo exportado como grafo.json.')
  }

  function clearGraph() {
    replaceGraph({
      vertices: [],
      edges: [],
      isDag: false,
      directed: false,
      labelsEnabled: false,
    })
    setError('')
    setMessage('El área de trabajo está vacía.')
  }

  function updateDagMode(enabled: boolean) {
    if (enabled && hasDirectedCycle(edges)) {
      setError('No se puede activar el modo DAG: las aristas actuales forman un ciclo.')
      return
    }

    setIsDag(enabled)
    if (enabled) setDirectedFlag(true)
    setSelectedVertex(null)
    setError('')
    clearResult()
    setMessage(
      enabled
        ? 'Modo DAG activado: las aristas tienen dirección y no pueden formar ciclos.'
        : 'Modo DAG desactivado.',
    )
  }

  function updateDirectedMode(enabled: boolean) {
    setDirectedFlag(enabled)
    if (!enabled) {
      setIsDag(false)
      if (hasParallelEdges(edges, false)) setAllowParallelEdges(true)
    }
    setSelectedVertex(null)
    setError('')
    clearResult()
    setMessage(
      enabled
        ? 'Modo dirigido activado: el orden de selección define el sentido de las aristas.'
        : 'Modo dirigido desactivado; las aristas se consideran no dirigidas.',
    )
  }

  function updateLabelMode(enabled: boolean) {
    setLabelsEnabled(enabled)
    setSelectedEdgeIndex(null)
    setMessage(
      enabled
        ? 'Etiquetas activadas. Selecciona una arista para agregar o editar su etiqueta.'
        : 'Etiquetas desactivadas; las etiquetas existentes se conservan.',
    )
  }

  function updateEdgeLabel(index: number, label: string) {
    setEdges((current) => current.map((edge, edgeIndex) => {
      if (edgeIndex !== index) return edge
      if (label.length === 0) {
        const edgeWithoutLabel = { ...edge }
        delete edgeWithoutLabel.label
        return edgeWithoutLabel
      }
      return { ...edge, label }
    }))
    clearResult()
  }

  function cancelTool() {
    setActiveTool(null)
    setSelectedVertex(null)
    setSelectedEdgeIndex(null)
    setRouteSource(null)
    setRouteTarget(null)
    setMessage('Herramienta cancelada.')
  }

  useEffect(() => {
    if (activeTool === null && stepSequence === null) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setActiveTool(null)
        setStepSequence(null)
        setSelectedVertex(null)
        setSelectedEdgeIndex(null)
        setRouteSource(null)
        setRouteTarget(null)
        setMessage('Herramienta o secuencia cancelada.')
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [activeTool, stepSequence])

  const edgeGroups = new Map<string, Edge[]>()
  for (const edge of edges) {
    const key = edgeKey(edge.source, edge.target, directed)
    const group = edgeGroups.get(key) ?? []
    group.push(edge)
    edgeGroups.set(key, group)
  }
  const edgePositions = new Map<Edge, { index: number; offset: number }>()
  for (const group of edgeGroups.values()) {
    group.forEach((edge, index) => {
      const distance = Math.ceil((index + 1) / 2) * 32
      edgePositions.set(edge, {
        index,
        offset: index % 2 === 0 ? distance : -distance,
      })
    })
  }

  return (
    <AppLayout>
      <PageContainer className="graphs-page">
        <BackLink to="/" />
        <PageHero
          eyebrow="Estructuras de grafos"
          title="Editor de grafos"
          description="Crea vértices, muévelos libremente y conéctalos para construir un grafo."
        />

        <section className="graphs-toolbar" aria-label="Controles del grafo">
          <div className="graphs-toolbar-group" role="group" aria-labelledby="graphs-setup-title">
            <h2 className="graphs-toolbar-group__title" id="graphs-setup-title">Crear grafo</h2>
            <form
              className="graphs-create-form"
              onSubmit={(event) => {
                event.preventDefault()
                createGraph()
              }}
            >
              <label htmlFor="graph-vertex-count">¿Cuántos vértices quieres?</label>
              <div className="graphs-count-controls">
                <input
                  id="graph-vertex-count"
                  type="number"
                  min={MIN_VERTEX_COUNT}
                  max={MAX_VERTEX_COUNT}
                  step="1"
                  value={vertexCount}
                  onChange={(event) => setVertexCount(event.target.value)}
                />
                <button type="submit" className="graphs-button graphs-button--primary">Crear vértices</button>
              </div>
            </form>
          </div>

          <div className="graphs-toolbar-group" role="group" aria-labelledby="graphs-options-title">
            <h2 className="graphs-toolbar-group__title" id="graphs-options-title">Opciones</h2>
            <label className="graphs-option-toggle">
              <input
                type="checkbox"
                checked={allowParallelEdges}
                onChange={(event) => {
                  setAllowParallelEdges(event.target.checked)
                  setMessage(
                    event.target.checked
                      ? 'Modo multigrafo activado: puedes agregar varias aristas entre los mismos vértices.'
                      : 'Modo multigrafo desactivado. Las aristas paralelas existentes se conservan.',
                  )
                }}
              />
              Permitir aristas múltiples
            </label>
            <label className="graphs-option-toggle">
              <input
                type="checkbox"
                checked={directed}
                onChange={(event) => updateDirectedMode(event.target.checked)}
              />
              Dirigido
            </label>
            <label className="graphs-option-toggle">
              <input
                type="checkbox"
                checked={isDag}
                onChange={(event) => updateDagMode(event.target.checked)}
              />
              Modo DAG
            </label>
            <label className="graphs-option-toggle">
              <input
                type="checkbox"
                checked={labelsEnabled}
                onChange={(event) => updateLabelMode(event.target.checked)}
              />
              Etiquetar aristas
            </label>
            {labelsEnabled && activeTool === null && selectedEdgeIndex !== null && edges[selectedEdgeIndex] && (
              <label className="graphs-edge-label-editor">
                Etiqueta de la arista {edges[selectedEdgeIndex].source} → {edges[selectedEdgeIndex].target}
                <input
                  type="text"
                  maxLength={MAX_EDGE_LABEL_LENGTH}
                  value={edges[selectedEdgeIndex].label ?? ''}
                  onChange={(event) => updateEdgeLabel(selectedEdgeIndex, event.target.value)}
                  aria-label={`Etiqueta de arista ${edges[selectedEdgeIndex].source} a ${edges[selectedEdgeIndex].target}`}
                />
              </label>
            )}
          </div>

          <div className="graphs-toolbar-group graphs-toolbar-group--actions" role="group" aria-labelledby="graphs-actions-title">
            <h2 className="graphs-toolbar-group__title" id="graphs-actions-title">Acciones</h2>
            <div className="graphs-actions">
              <button type="button" className="graphs-button" onClick={addVertex} disabled={vertices.length >= MAX_VERTEX_COUNT}>
                + Agregar vértice
              </button>
              <button type="button" className="graphs-button" onClick={undoGraph} disabled={undoSnapshot === null}>
                Deshacer
              </button>
              <button type="button" className="graphs-button" onClick={() => fileInputRef.current?.click()}>
                Importar JSON
              </button>
              <input
                ref={fileInputRef}
                className="graphs-file-input"
                type="file"
                accept="application/json,.json"
                aria-label="Importar grafo desde JSON"
                onChange={importGraph}
              />
              <input
                ref={graphBFileInputRef}
                className="graphs-file-input"
                type="file"
                accept="application/json,.json"
                aria-label="Cargar grafo B desde JSON"
                onChange={importGraphB}
              />
              <button type="button" className="graphs-button" onClick={exportGraph} disabled={vertices.length === 0}>
                Exportar JSON
              </button>
              <button type="button" className="graphs-button graphs-button--clear" onClick={clearGraph} disabled={vertices.length === 0}>
                Limpiar
              </button>
            </div>
          </div>
          {error && <p className="graphs-error" role="alert">{error}</p>}
        </section>

        <GraphToolsPanel
          activeTool={activeTool}
          stepProgress={stepSequence === null
            ? null
            : {
                label: stepSequence.label,
                current: stepSequence.currentIndex + 1,
                total: stepSequence.steps.length,
              }}
          graphBStatus={graphB
            ? `Grafo B cargado: ${graphB.vertices.length} vértices y ${graphB.edges.length} aristas.`
            : null}
          routeSource={routeSource}
          routeTarget={routeTarget}
          hasCurrentTree={currentTree !== null}
          hasSavedTreeA={treeA !== null}
          treeDistance={treeDistance}
          canGenerateTree={vertices.length > 0}
          onClearResult={clearResult}
          onCancelTool={cancelTool}
          onComputeSpanningForest={calculateUnweightedSpanningForest}
          onComputeWeightedSpanningForest={calculateSpanningForest}
          onComputeRoute={calculateRoute}
          onComputeEccentricities={calculateEccentricities}
          onComputeAllPairs={calculateAllPairs}
          onStartRouteTool={startRouteTool}
          onStartTreeSelection={startTreeSelection}
          onComputeTreeMatrix={calculateTreeMatrix}
          onSaveTreeA={saveTreeA}
          onGenerateTreeB={generateTreeB}
          onComputeMaximalIndependentSet={calculateMaximalIndependentSet}
          onComputeMaximumIndependentSet={calculateMaximumIndependentSet}
          onComputeColoring={calculateColoring}
          onComputeChromaticPolynomial={calculateChromaticPolynomial}
          onComputeDominatingSet={calculateDominatingSet}
          onComputeMaximumMatching={calculateMaximumMatching}
          onComplement={calculateComplement}
          onLineGraph={calculateLineGraph}
          onStartGraphEditTool={startGraphEditTool}
          onRequestGraphBImport={() => graphBFileInputRef.current?.click()}
          onBinaryOperation={calculateBinaryOperation}
          onComputeAdjacencyMatrix={calculateAdjacencyMatrix}
          onComputeIncidenceMatrix={calculateIncidenceMatrix}
          onStartSpanningForestSteps={startSpanningForestSteps}
          onStartRouteSteps={startRouteSteps}
          onStartColoringSteps={startColoringSteps}
          onNextStep={advanceStepSequence}
          onCancelSteps={cancelStepSequence}
        />

        <section className="graphs-workspace" aria-label="Área de dibujo del grafo">
          <div className="graphs-canvas-wrap">
            <svg
              className="graphs-canvas"
              viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
              role="group"
              aria-label={`Editor gráfico con ${vertices.length} vértices y ${edges.length} aristas${isDag ? ', modo DAG' : directed ? ', modo dirigido' : ''}${result ? `. ${result.summary.join('. ')}` : ''}`}
              onPointerMove={moveVertex}
              onPointerUp={() => {
                if (dragRef.current) dragRef.current = null
              }}
              onPointerCancel={() => {
                dragRef.current = null
              }}
              onClick={() => {
                if (selectedVertex !== null || selectedEdgeIndex !== null) {
                  setSelectedVertex(null)
                  setSelectedEdgeIndex(null)
                  setMessage('Selección cancelada.')
                }
              }}
            >
              <defs>
                <pattern id="graph-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="#dbe4f0" />
                </pattern>
                {directed && (
                  <marker
                    id="dag-arrowhead"
                    markerWidth="9"
                    markerHeight="9"
                    refX="8"
                    refY="4.5"
                    viewBox="0 0 9 9"
                    orient="auto"
                    markerUnits="userSpaceOnUse"
                  >
                    <path d="M 0 0 L 9 4.5 L 0 9 z" fill="#53657d" />
                  </marker>
                )}
              </defs>
              <rect className="graphs-canvas-background" width={CANVAS_SIZE} height={CANVAS_SIZE} />
              <rect width={CANVAS_SIZE} height={CANVAS_SIZE} fill="url(#graph-grid)" />
              {edges.map((edge, index) => {
                const { index: edgeIndex, offset } = edgePositions.get(edge) ?? { index: 0, offset: 32 }
                const geometry = createEdgeGeometry(edge, offset, vertices, directed)
                if (!geometry) return null
                const isSelected = selectedEdgeIndex === index
                const edgeResultStyle = result?.edgeStyles.get(index)
                const edgeResultClass = edgeResultStyle === 'highlight'
                  ? ' is-highlighted'
                  : edgeResultStyle
                    ? ` is-${edgeResultStyle}`
                    : ''
                const canSelectEdge = labelsEnabled || activeTool !== null
                return (
                  <g
                    key={`${edgeKey(edge.source, edge.target, directed)}-${edgeIndex}`}
                    role={canSelectEdge ? 'button' : undefined}
                    tabIndex={canSelectEdge ? 0 : undefined}
                    aria-label={canSelectEdge ? `Arista ${edge.source} ${directed ? 'a' : 'con'} ${edge.target}${edge.label ? `, ${edge.label}` : ''}` : undefined}
                    onClick={(event) => {
                      if (!canSelectEdge) return
                      event.stopPropagation()
                      handleEdgeClick(index)
                    }}
                    onKeyDown={(event) => {
                      if (canSelectEdge && (event.key === 'Enter' || event.key === ' ')) {
                        event.preventDefault()
                        handleEdgeClick(index)
                      }
                    }}
                  >
                    <path
                      className={`graphs-edge${canSelectEdge ? ' is-editable' : ''}${isSelected ? ' is-selected' : ''}${edgeResultClass}`}
                      d={geometry.path}
                      markerEnd={directed ? 'url(#dag-arrowhead)' : undefined}
                    />
                    {labelsEnabled && edge.label?.trim() && (
                      <text className="graphs-edge-label" x={geometry.labelX} y={geometry.labelY}>
                        {edge.label}
                      </text>
                    )}
                  </g>
                )
              })}
              {vertices.map((vertex) => {
                const nodeResult = result?.nodeStyles.get(vertex.id)
                const colorIndex = nodeResult?.colorIndex
                const paletteIndex = colorIndex === undefined ? null : ((colorIndex % 8) + 8) % 8
                return (
                  <g
                    key={vertex.id}
                    className={`graphs-vertex${selectedVertex === vertex.id ? ' is-selected' : ''}${paletteIndex === null ? '' : ` result-color-${paletteIndex}`}`}
                    transform={`translate(${vertex.x} ${vertex.y})`}
                    role="button"
                    aria-label={`Vértice ${vertex.id}${nodeResult?.tag ? `, ${nodeResult.tag}` : ''}`}
                    tabIndex={0}
                    onPointerDown={(event) => startDragging(event, vertex.id)}
                    onPointerUp={(event) => finishDragging(event, vertex.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        handleVertexClick(vertex.id)
                      }
                    }}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <circle r={NODE_RADIUS} />
                    <text dy="0.35em">{vertex.id}</text>
                    {nodeResult?.tag && (
                      <text className="graphs-vertex-tag" y={-NODE_RADIUS - 9}>
                        {nodeResult.tag}
                      </text>
                    )}
                  </g>
                )
              })}
              {vertices.length === 0 && (
                <text className="graphs-canvas-empty" x={CANVAS_SIZE / 2} y={CANVAS_SIZE / 2}>
                  Crea un grafo para empezar
                </text>
              )}
            </svg>
          </div>
          <aside className="graphs-sidebar">
            <div className="graphs-status" role="status" aria-live="polite">
              <span className="graphs-status__label">Instrucciones</span>
              <p>{message}</p>
            </div>
            <div className="graphs-stats" aria-label="Resumen del grafo">
              <div><span>Vértices</span><strong>{vertices.length}</strong></div>
              <div><span>Aristas</span><strong>{edges.length}</strong></div>
            </div>
            <div className="graphs-results" role="status" aria-live="polite">
              <span className="graphs-results__title">Resultados</span>
              <p>{result?.summary.length ? result.summary.join(' · ') : 'Aún no hay resultados.'}</p>
            </div>
            <p className="graphs-help">
              {directed
                ? `Arrastra los vértices para moverlos. En modo ${isDag ? 'DAG' : 'dirigido'}, el primer vértice seleccionado es el origen de la arista.`
                : 'Arrastra los vértices para moverlos. Selecciona dos vértices para crear una arista.'}
            </p>
          </aside>
        </section>
        {result?.table && (
          <section className="graphs-result-table" aria-label="Tabla de resultados">
            <h2>Tabla de resultados</h2>
            <div className="graphs-result-table__scroll" tabIndex={0} aria-label="Tabla desplazable de resultados">
              <table>
                <thead>
                  <tr>{result.table.headers.map((header, index) => <th key={`${header}-${index}`}>{header}</th>)}</tr>
                </thead>
                <tbody>
                  {result.table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </PageContainer>
    </AppLayout>
  )
}
