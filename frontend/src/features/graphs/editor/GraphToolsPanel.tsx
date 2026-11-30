// HTML y vista del panel de herramientas y operaciones sobre grafos.
import { useRef, useState, type KeyboardEvent } from 'react'
import type { ActiveTool } from './graphTypes'
import type { BinaryGraphOperation } from '../algorithms/operationsMatrices'

type RouteTool = Extract<ActiveTool, 'dijkstra' | 'bellman-ford'>
type TreeSelectionTool = Extract<ActiveTool, 'fundamental-circuit' | 'fundamental-cut'>
type GraphEditTool = Extract<ActiveTool, 'remove-vertex' | 'remove-edge' | 'contract-edge'>

interface StepProgress {
  label: string
  current: number
  total: number
}

interface GraphToolsPanelProps {
  activeTool: ActiveTool
  stepProgress: StepProgress | null
  graphBStatus: string | null
  routeSource: number | null
  routeTarget: number | null
  hasCurrentTree: boolean
  hasSavedTreeA: boolean
  treeDistance: number | null
  canGenerateTree: boolean
  onClearResult: () => void
  onCancelTool: () => void
  onComputeSpanningForest: () => void
  onComputeWeightedSpanningForest: (maximize: boolean) => void
  onComputeRoute: (algorithm: RouteTool) => void
  onComputeEccentricities: () => void
  onComputeAllPairs: () => void
  onStartRouteTool: (algorithm: RouteTool) => void
  onStartTreeSelection: (tool: TreeSelectionTool) => void
  onComputeTreeMatrix: (matrix: 'circuit' | 'cut') => void
  onSaveTreeA: () => void
  onGenerateTreeB: () => void
  onComputeMaximalIndependentSet: () => void
  onComputeMaximumIndependentSet: () => void
  onComputeColoring: () => void
  onComputeChromaticPolynomial: () => void
  onComputeDominatingSet: () => void
  onComputeMaximumMatching: () => void
  onComplement: () => void
  onLineGraph: () => void
  onStartGraphEditTool: (tool: GraphEditTool) => void
  onRequestGraphBImport: () => void
  onBinaryOperation: (operation: BinaryGraphOperation) => void
  onComputeAdjacencyMatrix: () => void
  onComputeIncidenceMatrix: () => void
  onStartSpanningForestSteps: (maximize: boolean) => void
  onStartRouteSteps: (algorithm: RouteTool) => void
  onStartColoringSteps: () => void
  onNextStep: () => void
  onCancelSteps: () => void
}

const TABS = [
  { id: 'graph-actions', label: 'Acciones' },
  { id: 'graph-operations', label: 'Operaciones y matrices' },
  { id: 'graph-trees', label: 'Árboles y ciclos' },
  { id: 'graph-distances', label: 'Pesos y distancias' },
  { id: 'graph-sets', label: 'Conjuntos y coloreado' },
  { id: 'graph-matching', label: 'Emparejamientos' },
]

function getToolLabel(tool: Exclude<ActiveTool, null>): string {
  switch (tool) {
    case 'remove-vertex':
      return 'Eliminar vértice'
    case 'remove-edge':
      return 'Eliminar arista'
    case 'contract-edge':
      return 'Contraer arista'
    case 'dijkstra':
      return 'Seleccionar origen y destino para Dijkstra'
    case 'bellman-ford':
      return 'Seleccionar origen y destino para Bellman-Ford'
    case 'fundamental-circuit':
      return 'Seleccionar una cuerda'
    case 'fundamental-cut':
      return 'Seleccionar una rama'
  }
}

export function GraphToolsPanel({
  activeTool,
  stepProgress,
  graphBStatus,
  routeSource,
  routeTarget,
  hasCurrentTree,
  hasSavedTreeA,
  treeDistance,
  canGenerateTree,
  onClearResult,
  onCancelTool,
  onComputeSpanningForest,
  onComputeWeightedSpanningForest,
  onComputeRoute,
  onComputeEccentricities,
  onComputeAllPairs,
  onStartRouteTool,
  onStartTreeSelection,
  onComputeTreeMatrix,
  onSaveTreeA,
  onGenerateTreeB,
  onComputeMaximalIndependentSet,
  onComputeMaximumIndependentSet,
  onComputeColoring,
  onComputeChromaticPolynomial,
  onComputeDominatingSet,
  onComputeMaximumMatching,
  onComplement,
  onLineGraph,
  onStartGraphEditTool,
  onRequestGraphBImport,
  onBinaryOperation,
  onComputeAdjacencyMatrix,
  onComputeIncidenceMatrix,
  onStartSpanningForestSteps,
  onStartRouteSteps,
  onStartColoringSteps,
  onNextStep,
  onCancelSteps,
}: GraphToolsPanelProps) {
  const [activeTab, setActiveTab] = useState(TABS[0].id)
  const [maximizeSpanningTree, setMaximizeSpanningTree] = useState(false)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = TABS.findIndex((tab) => tab.id === activeTab)
    let nextIndex: number
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % TABS.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex + TABS.length - 1) % TABS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = TABS.length - 1
    else return

    event.preventDefault()
    setActiveTab(TABS[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  // HTML y vista de las pestañas, controles y resultados de los algoritmos.
  return (
    <section className="graphs-tools" aria-label="Herramientas del grafo">
      <div className="graphs-tools__tabs" role="tablist" aria-label="Categorías de herramientas">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => { tabRefs.current[index] = element }}
            id={`${tab.id}-tab`}
            type="button"
            className="graphs-button graphs-tools__tab"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`${tab.id}-panel`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onKeyDown={handleTabKeyDown}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        id="graph-actions-panel"
        className="graphs-tools__panel"
        role="tabpanel"
        aria-labelledby="graph-actions-tab"
        tabIndex={0}
        hidden={activeTab !== 'graph-actions'}
      >
        <button type="button" className="graphs-button" onClick={onClearResult}>
          Quitar resaltado
        </button>
      </div>
      <div
        id="graph-operations-panel"
        className="graphs-tools__panel graphs-tools__panel--operations"
        role="tabpanel"
        aria-labelledby="graph-operations-tab"
        tabIndex={0}
        hidden={activeTab !== 'graph-operations'}
      >
        <div className="graphs-tool-group">
          <h3>Operaciones sobre el grafo</h3>
          <div className="graphs-tool-actions">
            <button type="button" className="graphs-button" onClick={onComplement}>
              Complemento
            </button>
            <button type="button" className="graphs-button" onClick={onLineGraph}>
              Grafo lineal
            </button>
            <button type="button" className="graphs-button" onClick={() => onStartGraphEditTool('remove-vertex')}>
              Eliminar vértice
            </button>
            <button type="button" className="graphs-button" onClick={() => onStartGraphEditTool('remove-edge')}>
              Eliminar arista
            </button>
            <button type="button" className="graphs-button" onClick={() => onStartGraphEditTool('contract-edge')}>
              Contraer arista
            </button>
          </div>
          <p>Eliminar y contraer requieren seleccionar un elemento en el lienzo. Las operaciones de construcción generan un grafo simple no dirigido sin etiquetas.</p>
        </div>
        <div className="graphs-tool-group">
          <h3>Operaciones binarias</h3>
          <button type="button" className="graphs-button" onClick={onRequestGraphBImport}>
            Cargar grafo B
          </button>
          <p>{graphBStatus ?? 'Carga un JSON para usarlo como grafo B; el grafo actual no se reemplaza.'}</p>
          <p>Se identifican vértices por id y aristas por presencia; las operaciones binarias colapsan paralelas y descartan etiquetas.</p>
          <div className="graphs-tool-actions">
            <button type="button" className="graphs-button" disabled={graphBStatus === null} onClick={() => onBinaryOperation('union')}>
              Unión
            </button>
            <button type="button" className="graphs-button" disabled={graphBStatus === null} onClick={() => onBinaryOperation('intersection')}>
              Intersección
            </button>
            <button type="button" className="graphs-button" disabled={graphBStatus === null} onClick={() => onBinaryOperation('ring-sum')}>
              Suma simétrica
            </button>
            <button type="button" className="graphs-button" disabled={graphBStatus === null} onClick={() => onBinaryOperation('join')}>
              Unión completa
            </button>
            <button type="button" className="graphs-button" disabled={graphBStatus === null} onClick={() => onBinaryOperation('cartesian')}>
              Producto cartesiano
            </button>
          </div>
        </div>
        <div className="graphs-tool-group">
          <h3>Matrices</h3>
          <button type="button" className="graphs-button" onClick={onComputeAdjacencyMatrix}>
            Matriz de adyacencia
          </button>
          <button type="button" className="graphs-button" onClick={onComputeIncidenceMatrix}>
            Matriz de incidencia
          </button>
        </div>
      </div>
      <div
        id="graph-trees-panel"
        className="graphs-tools__panel graphs-tools__panel--trees"
        role="tabpanel"
        aria-labelledby="graph-trees-tab"
        tabIndex={0}
        hidden={activeTab !== 'graph-trees'}
      >
        <div className="graphs-tool-group">
          <h3>Árbol generador o bosque</h3>
          <button type="button" className="graphs-button" onClick={onComputeSpanningForest}>
            Calcular árbol generador
          </button>
          <button
            type="button"
            className="graphs-button"
            disabled={!hasCurrentTree}
            onClick={() => onStartTreeSelection('fundamental-circuit')}
          >
            Seleccionar cuerda para circuito
          </button>
          <button
            type="button"
            className="graphs-button"
            disabled={!hasCurrentTree}
            onClick={() => onStartTreeSelection('fundamental-cut')}
          >
            Seleccionar rama para corte
          </button>
          <div className="graphs-tool-actions">
            <button
              type="button"
              className="graphs-button"
              disabled={!hasCurrentTree}
              onClick={() => onComputeTreeMatrix('circuit')}
            >
              Matriz de circuitos fundamentales
            </button>
            <button
              type="button"
              className="graphs-button"
              disabled={!hasCurrentTree}
              onClick={() => onComputeTreeMatrix('cut')}
            >
              Matriz de cortes fundamentales
            </button>
          </div>
        </div>
        <div className="graphs-tool-group">
          <h3>Distancia entre árboles</h3>
          <button type="button" className="graphs-button" disabled={!hasCurrentTree} onClick={onSaveTreeA}>
            Guardar como árbol A
          </button>
          <button type="button" className="graphs-button" disabled={!canGenerateTree} onClick={onGenerateTreeB}>
            Generar árbol aleatorio B
          </button>
          <p>
            {hasSavedTreeA
              ? treeDistance === null
                ? 'Árbol A guardado. Genera B para calcular la distancia.'
                : `Árbol A guardado. d(A, B) = ${treeDistance} arista${treeDistance === 1 ? '' : 's'} de A que no están en B.`
              : 'Guarda el árbol actual como A y genera B para comparar.'}
          </p>
        </div>
      </div>
      <div
        id="graph-sets-panel"
        className="graphs-tools__panel graphs-tools__panel--sets"
        role="tabpanel"
        aria-labelledby="graph-sets-tab"
        tabIndex={0}
        hidden={activeTab !== 'graph-sets'}
      >
        <div className="graphs-tool-group">
          <h3>Conjuntos independientes</h3>
          <button type="button" className="graphs-button" onClick={onComputeMaximalIndependentSet}>
            Conjunto maximal (algoritmo voraz)
          </button>
          <button type="button" className="graphs-button" onClick={onComputeMaximumIndependentSet}>
            Conjunto máximo α(G)
          </button>
        </div>
        <div className="graphs-tool-group">
          <h3>Coloreado</h3>
          <button type="button" className="graphs-button" onClick={onComputeColoring}>
            Coloración óptima χ(G)
          </button>
          <button type="button" className="graphs-button" onClick={onStartColoringSteps}>
            Coloración paso a paso
          </button>
          <button type="button" className="graphs-button" onClick={onComputeChromaticPolynomial}>
            Polinomio cromático
          </button>
        </div>
        <div className="graphs-tool-group">
          <h3>Dominación</h3>
          <button type="button" className="graphs-button" onClick={onComputeDominatingSet}>
            Conjunto dominante mínimo γ(G)
          </button>
        </div>
      </div>
      <div
        id="graph-matching-panel"
        className="graphs-tools__panel graphs-tools__panel--matching"
        role="tabpanel"
        aria-labelledby="graph-matching-tab"
        tabIndex={0}
        hidden={activeTab !== 'graph-matching'}
      >
        <div className="graphs-tool-group">
          <h3>Emparejamiento y cubrimientos</h3>
          <p>Calcula el emparejamiento máximo y revisa las relaciones de Gallai y König cuando correspondan.</p>
          <button type="button" className="graphs-button" onClick={onComputeMaximumMatching}>
            Calcular emparejamiento máximo α′(G)
          </button>
        </div>
      </div>
      <div
        id="graph-distances-panel"
        className="graphs-tools__panel graphs-tools__panel--distances"
        role="tabpanel"
        aria-labelledby="graph-distances-tab"
        tabIndex={0}
        hidden={activeTab !== 'graph-distances'}
      >
        <fieldset className="graphs-tool-group">
          <legend>Árbol de expansión</legend>
          <label>
            <input
              type="radio"
              name="spanning-tree-mode"
              checked={!maximizeSpanningTree}
              onChange={() => setMaximizeSpanningTree(false)}
            />
            Mínimo
          </label>
          <label>
            <input
              type="radio"
              name="spanning-tree-mode"
              checked={maximizeSpanningTree}
              onChange={() => setMaximizeSpanningTree(true)}
            />
            Máximo
          </label>
          <button
            type="button"
            className="graphs-button"
            onClick={() => onComputeWeightedSpanningForest(maximizeSpanningTree)}
          >
            Calcular árbol de expansión
          </button>
          <button
            type="button"
            className="graphs-button"
            onClick={() => onStartSpanningForestSteps(maximizeSpanningTree)}
          >
            Iniciar Kruskal paso a paso
          </button>
        </fieldset>

        <div className="graphs-tool-group">
          <h3>Rutas más cortas</h3>
          <p>Selecciona en el lienzo el origen primero y, de forma opcional, un destino.</p>
          <div className="graphs-tool-actions">
            <button type="button" className="graphs-button" onClick={() => onStartRouteTool('dijkstra')}>
              Elegir origen para Dijkstra
            </button>
            <button type="button" className="graphs-button" onClick={() => onStartRouteTool('bellman-ford')}>
              Elegir origen para Bellman-Ford
            </button>
          </div>
          {(activeTool === 'dijkstra' || activeTool === 'bellman-ford') && (
            <div className="graphs-route-selection">
              <p>
                Origen: {routeSource ?? 'sin seleccionar'} · Destino opcional: {routeTarget ?? 'sin seleccionar'}
              </p>
              <button
                type="button"
                className="graphs-button"
                disabled={routeSource === null}
                onClick={() => onComputeRoute(activeTool)}
              >
                Calcular {activeTool === 'dijkstra' ? 'con Dijkstra' : 'con Bellman-Ford'}
              </button>
              <button
                type="button"
                className="graphs-button"
                disabled={routeSource === null}
                onClick={() => onStartRouteSteps(activeTool)}
              >
                Iniciar paso a paso
              </button>
            </div>
          )}
        </div>

        <div className="graphs-tool-group">
          <h3>Distancias del grafo</h3>
          <div className="graphs-tool-actions">
            <button type="button" className="graphs-button" onClick={onComputeEccentricities}>
              Excentricidades, radio y diámetro
            </button>
            <button type="button" className="graphs-button" onClick={onComputeAllPairs}>
              Matriz de distancias (Floyd-Warshall)
            </button>
          </div>
        </div>
      </div>
      {activeTool !== null && (
        <div className="graphs-active-tool" role="status" aria-live="polite">
          <span>Herramienta activa: {getToolLabel(activeTool)}</span>
          <button type="button" className="graphs-button" onClick={onCancelTool}>
            Cancelar herramienta
          </button>
        </div>
      )}
      {stepProgress !== null && (
        <div className="graphs-active-tool" role="status" aria-live="polite">
          <span>
            {stepProgress.label}: paso {stepProgress.current} de {stepProgress.total}
          </span>
          <button
            type="button"
            className="graphs-button"
            onClick={onNextStep}
            disabled={stepProgress.current >= stepProgress.total}
          >
            {stepProgress.current >= stepProgress.total ? 'Completado' : 'Siguiente'}
          </button>
          <button type="button" className="graphs-button" onClick={onCancelSteps}>
            Cerrar pasos
          </button>
        </div>
      )}
    </section>
  )
}
