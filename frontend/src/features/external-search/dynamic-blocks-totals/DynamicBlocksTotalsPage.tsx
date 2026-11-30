// HTML y vista de la búsqueda en bloques dinámicos con índices de totales.
import { useEffect, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../components/layout/AppLayout'
import { PageContainer } from '../../../components/layout/PageContainer'
import { NavigationContext } from '../../../components/navigation/NavigationContext'
import { Badge } from '../../../components/ui/Badge'
import { DynamicBlocksTotalsVisualizer } from './DynamicBlocksTotalsVisualizer'
import { createTotalsInsertionSteps, createTotalsSteps, parseTotalsInteger } from './dynamicBlocksTotals'
import type { TotalsConfiguration } from './dynamicBlocksTotals.types'
import './dynamicBlocksTotals.css'

const initialConfiguration: TotalsConfiguration = { values: [], target: null, columns: 2, rows: 3, expansionPercentage: 82 }

export function DynamicBlocksTotalsPage() {
  const [keyInput, setKeyInput] = useState('')
  const [columnsInput, setColumnsInput] = useState('2')
  const [rowsInput, setRowsInput] = useState('3')
  const [expansionPercentageInput, setExpansionPercentageInput] = useState('82')
  const [searchInput, setSearchInput] = useState('')
  const [values, setValues] = useState<number[]>([])
  const [steps, setSteps] = useState(() => createTotalsSteps(initialConfiguration))
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(750)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!isPlaying || currentStep >= steps.length - 1) return
    const timer = window.setTimeout(() => {
      setCurrentStep((step) => step + 1)
      if (currentStep + 1 >= steps.length - 1) setIsPlaying(false)
    }, speed)
    return () => window.clearTimeout(timer)
  }, [currentStep, isPlaying, speed, steps.length])

  function readConfiguration(): Omit<TotalsConfiguration, 'values' | 'target'> {
    return { columns: parseTotalsInteger(columnsInput, 'El número de columnas n', 2, 12), rows: parseTotalsInteger(rowsInput, 'El número de filas r', 1, 12), expansionPercentage: parseTotalsInteger(expansionPercentageInput, 'El porcentaje de expansión', 1, 100) }
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const nextConfiguration = { values: [], target: null, ...readConfiguration() }
      setSteps(createTotalsSteps(nextConfiguration))
      setValues([])
      setKeyInput('')
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      setIsPlaying(false)
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible preparar la búsqueda.')
    }
  }

  function insertKey() {
    try {
      const value = Number(keyInput)
      if (!Number.isInteger(value)) throw new Error('Escribe una clave entera para insertar.')
      const nextValues = [...values, value]
      const insertionSteps = createTotalsInsertionSteps({ step: steps[steps.length - 1], value })
      setValues(nextValues)
      setSteps((currentSteps) => [...currentSteps, ...insertionSteps])
      setCurrentStep(steps.length + insertionSteps.length - 1)
      setIsPlaying(true)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setIsPlaying(false)
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible insertar la clave.')
    }
  }

  function searchKey() {
    try {
      const target = Number(searchInput)
      if (!Number.isInteger(target)) throw new Error('Escribe una clave entera para buscar.')
      if (values.length === 0) throw new Error('Inserta al menos una clave antes de buscar.')
      const nextConfiguration = { values, target, ...readConfiguration() }
      setSteps(createTotalsSteps(nextConfiguration))
      setCurrentStep(0)
      setIsPlaying(true)
      setError('')
    } catch (caughtError) {
      setIsPlaying(false)
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible buscar la clave.')
    }
  }

  function moveTo(step: number) { setIsPlaying(false); setCurrentStep(step) }

  // HTML y vista del formulario y del índice dinámico de totales.
  return <AppLayout><PageContainer className="dynamic-totals-page">
    <NavigationContext backTo="/busquedas/externas/bloques/dinamicos" backLabel="Volver a bloques dinámicos" items={[{ label: 'Inicio', to: '/' }, { label: 'Externas', to: '/busquedas/externas' }, { label: 'Bloques', to: '/busquedas/externas/bloques' }, { label: 'Dinámicos', to: '/busquedas/externas/bloques/dinamicos' }, { label: 'Totales' }]} />
    <header className="dynamic-totals-intro"><Badge>Búsqueda externa por bloques</Badge><h1>Bloques dinámicos totales</h1><p>Consulta el índice raíz, desciende al bloque hoja y busca internamente con H(k) = k mod n, sin bloques de desbordamiento.</p></header>
    <section className="dynamic-totals-explanation"><div><h2>Proceso operativo</h2><p>El bloque índice se carga en RAM, se selecciona la columna de la cubeta y después se inspeccionan los registros del bloque hoja. Cuando la densidad global supera el porcentaje configurado, se duplica n y se redistribuyen todas las claves con el nuevo módulo.</p><p><strong>H(k) = k mod n</strong> · DO = ocupadas / (n × r) · expansión de n</p></div><dl><div><dt>Promedio</dt><dd>O(log n)</dd></div><div><dt>I/O</dt><dd>Índice + hoja</dd></div></dl></section>
    <form className="dynamic-totals-form" onSubmit={prepare}>
      <label>Columnas n<input type="number" min="2" max="12" value={columnsInput} onChange={(event) => setColumnsInput(event.target.value)} /></label>
      <label>Filas r<input type="number" min="1" max="12" value={rowsInput} onChange={(event) => setRowsInput(event.target.value)} /></label>
      <label>Expansión (%)<input type="number" min="1" max="100" value={expansionPercentageInput} onChange={(event) => setExpansionPercentageInput(event.target.value)} /></label>
      <button type="submit">Crear estructura</button>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
    <section className="dynamic-totals-actions" aria-label="Operaciones de claves">
      <label>Dato para insertar<input type="number" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Ejemplo: 115" /></label>
      <button type="button" onClick={insertKey}>Insertar dato</button>
      <label>Clave para buscar<input type="number" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Ejemplo: 35" /></label>
      <button type="button" onClick={searchKey}>Buscar clave</button>
      <span>Datos insertados: {values.length}</span>
    </section>
    <DynamicBlocksTotalsVisualizer step={steps[currentStep]} />
    <div className="dynamic-totals-controls"><div><button className="secondary" type="button" disabled={currentStep === 0} onClick={() => moveTo(currentStep - 1)}>Anterior</button><button type="button" disabled={currentStep === steps.length - 1} onClick={() => setIsPlaying((playing) => !playing)}>{isPlaying ? 'Pausar' : 'Reproducir'}</button><button className="secondary" type="button" disabled={currentStep === steps.length - 1} onClick={() => moveTo(currentStep + 1)}>Siguiente</button><button className="secondary" type="button" disabled={currentStep === 0} onClick={() => moveTo(0)}>Reiniciar</button></div><label>Velocidad<select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value="1300">Lenta</option><option value="750">Normal</option><option value="400">Rápida</option></select></label><span>Paso {currentStep + 1} de {steps.length}</span></div>
  </PageContainer></AppLayout>
}
