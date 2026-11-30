// HTML y vista de la búsqueda mediante bloques dinámicos encadenados.
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../components/layout/AppLayout'
import { PageContainer } from '../../../components/layout/PageContainer'
import { NavigationContext } from '../../../components/navigation/NavigationContext'
import { Badge } from '../../../components/ui/Badge'
import { IntegerStepper } from '../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../components/ui/NumberListBuilder'
import { parseExternalValues } from '../indexed-sequential/indexedSequential'
import { createDynamicBlockSteps, parseDynamicInteger } from './dynamicBlocks'
import { DynamicBlocksVisualizer } from './DynamicBlocksVisualizer'
import type { DynamicHashFunction } from './dynamicBlocks.types'
import './dynamicBlocks.css'

const INITIAL_VALUES = ''

export function DynamicBlocksPage() {
  const [valuesInput, setValuesInput] = useState(INITIAL_VALUES)
  const [bucketCountInput, setBucketCountInput] = useState('5')
  const [capacityInput, setCapacityInput] = useState('2')
  const [targetInput, setTargetInput] = useState('')
  const [hashFunctionInput, setHashFunctionInput] = useState<DynamicHashFunction>('mod')
  const [configuration, setConfiguration] = useState({ values: [] as number[], target: 0, primaryBucketCount: 5, blockCapacity: 2, hashFunction: 'mod' as DynamicHashFunction })
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(750)
  const [error, setError] = useState('')

  const steps = useMemo(() => createDynamicBlockSteps(configuration), [configuration])

  useEffect(() => {
    if (!isPlaying || currentStep >= steps.length - 1) return
    const nextStep = currentStep + 1
    const timer = window.setTimeout(() => {
      setCurrentStep(nextStep)
      if (nextStep >= steps.length - 1) setIsPlaying(false)
    }, speed)
    return () => window.clearTimeout(timer)
  }, [currentStep, isPlaying, speed, steps.length])

  function prepareSimulation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const values = parseExternalValues(valuesInput)
      if (values.some((value) => !Number.isInteger(value))) throw new Error('Los bloques hash requieren claves enteras.')
      const primaryBucketCount = parseDynamicInteger(bucketCountInput, 'La cantidad de bloques primarios', 2, 12)
      const blockCapacity = parseDynamicInteger(capacityInput, 'La capacidad del bloque', 1, 6)
      const target = Number(targetInput)
      if (targetInput.trim() === '' || !Number.isInteger(target)) throw new Error('La clave buscada debe ser un entero.')

      setConfiguration({ values, target, primaryBucketCount, blockCapacity, hashFunction: hashFunctionInput })
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible preparar los bloques.')
    }
  }

  function stopAndMove(step: number) {
    setIsPlaying(false)
    setCurrentStep(step)
  }

  // HTML y vista del formulario y de la búsqueda en bloques dinámicos.
  return (
    <AppLayout>
      <PageContainer className="dynamic-blocks-page">
        <NavigationContext backTo="/busquedas/externas/bloques/dinamicos" backLabel="Volver a bloques dinámicos" items={[{ label: 'Inicio', to: '/' }, { label: 'Externas', to: '/busquedas/externas' }, { label: 'Bloques', to: '/busquedas/externas/bloques' }, { label: 'Dinámicos' }]} />
        <header className="dynamic-blocks-intro"><Badge>Hashing con overflow</Badge><h1>Bloques dinámicos</h1><p>Distribuye claves mediante hash y agrega bloques de desbordamiento cuando una cadena alcanza su capacidad.</p></header>

        <section className="dynamic-blocks-explanation"><div><h2>Crecimiento bajo demanda</h2><p>Cada resultado de mod identifica un bloque primario. Si todos los bloques de su cadena están llenos, se reserva uno nuevo y se enlaza.</p></div><dl><div><dt>Hash</dt><dd>k mod m</dd></div><div><dt>Promedio</dt><dd>O(1)</dd></div></dl></section>

        <form className="dynamic-blocks-form" onSubmit={prepareSimulation}>
          <NumberListBuilder label="Claves para agregar" value={valuesInput} onChange={setValuesInput} integersOnly help="Cada clave reproduce su hash e inserción." onCreate={() => { setConfiguration({ values: [], target: 0, primaryBucketCount: Number(bucketCountInput), blockCapacity: Number(capacityInput), hashFunction: hashFunctionInput }); setCurrentStep(0); setIsPlaying(false) }} onInsert={(_, next) => { setConfiguration({ values: next, target: 0, primaryBucketCount: Number(bucketCountInput), blockCapacity: Number(capacityInput), hashFunction: hashFunctionInput }); setCurrentStep(0); setIsPlaying(true) }} />
          <IntegerStepper label="Bloques primarios" value={bucketCountInput} onChange={setBucketCountInput} min={2} max={12} />
          <IntegerStepper label="Capacidad" value={capacityInput} onChange={setCapacityInput} min={1} max={6} />
          <label>Función hash<select value={hashFunctionInput} onChange={(event) => setHashFunctionInput(event.target.value as DynamicHashFunction)}><option value="mod">Módulo (k mod m)</option></select></label>
          <label>Clave buscada<input type="number" value={targetInput} onChange={(event) => setTargetInput(event.target.value)} /></label>
          <button className="primary-button" type="submit">Agregar y buscar</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <DynamicBlocksVisualizer step={steps[currentStep]} />

        <div className="dynamic-blocks-controls"><div><button type="button" disabled={currentStep === 0} onClick={() => stopAndMove(currentStep - 1)}>Anterior</button><button className="primary-button" type="button" disabled={currentStep === steps.length - 1} onClick={() => setIsPlaying((playing) => !playing)}>{isPlaying ? 'Pausar' : 'Reproducir'}</button><button type="button" disabled={currentStep === steps.length - 1} onClick={() => stopAndMove(currentStep + 1)}>Siguiente</button><button type="button" disabled={currentStep === 0} onClick={() => stopAndMove(0)}>Reiniciar</button></div><label>Velocidad<select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value="1300">Lenta</option><option value="750">Normal</option><option value="400">Rápida</option></select></label><span>Paso {currentStep + 1} de {steps.length}</span></div>
      </PageContainer>
    </AppLayout>
  )
}
