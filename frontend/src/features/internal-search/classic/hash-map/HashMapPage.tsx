import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../../components/ui/NumberListBuilder'
import { parseNumberList } from '../shared/numberArrayInput'
import { createHashMapSteps, parseBucketCount } from './hashMap'
import { HashMapControls } from './HashMapControls'
import { HashMapVisualizer } from './HashMapVisualizer'
import type { CollisionStrategy, HashFunctionName } from './hashMap.types'
import './hashMap.css'

const INITIAL_VALUES = ''
const INITIAL_BUCKET_COUNT = '7'

export function HashMapPage() {
  const [valuesInput, setValuesInput] = useState(INITIAL_VALUES)
  const [bucketCountInput, setBucketCountInput] = useState(INITIAL_BUCKET_COUNT)
  const [hashFunctionInput, setHashFunctionInput] = useState<HashFunctionName>('mod')
  const [collisionInput, setCollisionInput] = useState<CollisionStrategy>('chaining')

  const [values, setValues] = useState<number[]>([])
  const [bucketCount, setBucketCount] = useState(Number(INITIAL_BUCKET_COUNT))
  const [hashFunction, setHashFunction] = useState<HashFunctionName>('mod')
  const [collisionStrategy, setCollisionStrategy] = useState<CollisionStrategy>('chaining')
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(750)
  const [error, setError] = useState('')

  const steps = useMemo(
    () => createHashMapSteps({ values, bucketCount, hashFunction, collisionStrategy }),
    [bucketCount, collisionStrategy, hashFunction, values],
  )

  useEffect(() => {
    if (!isPlaying || currentStep >= steps.length - 1) return

    const nextStep = currentStep + 1
    const timer = window.setTimeout(() => {
      setCurrentStep(nextStep)

      if (nextStep >= steps.length - 1) {
        setIsPlaying(false)
      }
    }, speed)

    return () => window.clearTimeout(timer)
  }, [currentStep, isPlaying, speed, steps.length])

  function prepareSimulation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      const nextValues = parseNumberList(valuesInput)
      const nextBucketCount = parseBucketCount(bucketCountInput)

      if (nextValues.some((value) => !Number.isInteger(value))) {
        throw new Error('Las funciones hash de este simulador requieren claves enteras.')
      }

      setValues(nextValues)
      setBucketCount(nextBucketCount)
      setHashFunction(hashFunctionInput)
      setCollisionStrategy(collisionInput)
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'No fue posible preparar la tabla hash.',
      )
    }
  }

  function stopAndMove(step: number) {
    setIsPlaying(false)
    setCurrentStep(step)
  }

  return (
    <AppLayout>
      <PageContainer className="hash-page">
        <NavigationContext
          backTo="/busquedas/internas"
          backLabel="Volver a búsquedas internas"
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Búsquedas', to: '/busquedas' },
            { label: 'Internas', to: '/busquedas/internas' },
            { label: 'Hash map' },
          ]}
        />

        <header className="hash-intro">
          <Badge>O(1) promedio</Badge>
          <h1>Hash map</h1>
          <p>
            Convierte cada clave en un índice de la tabla y resuelve las
            colisiones según la estrategia elegida.
          </p>
        </header>

        <section className="hash-explanation">
          <div>
            <h2>De una clave a un bucket</h2>
            <p>
              Una función hash calcula la posición inicial. Si ya está ocupada,
              la estrategia de colisiones decide dónde conservar el nuevo valor.
            </p>
          </div>
          <dl>
            <div><dt>Promedio</dt><dd>O(1)</dd></div>
            <div><dt>Peor caso</dt><dd>O(n)</dd></div>
          </dl>
        </section>

        <form className="hash-form" onSubmit={prepareSimulation}>
          <NumberListBuilder label="Datos numéricos" value={valuesInput} onChange={setValuesInput} integersOnly onCreate={() => { setValues([]); setBucketCount(Number(bucketCountInput)); setCurrentStep(0); setIsPlaying(false) }} onInsert={(_, next) => { setValues(next); setBucketCount(Number(bucketCountInput)); setHashFunction(hashFunctionInput); setCollisionStrategy(collisionInput); setCurrentStep(0); setIsPlaying(true) }} />
          <IntegerStepper label="Número de buckets" value={bucketCountInput} onChange={setBucketCountInput} min={2} max={20} />

          <label>
            Función hash
            <select
              value={hashFunctionInput}
              onChange={(event) => setHashFunctionInput(event.target.value as HashFunctionName)}
            >
              <option value="mod">Módulo (clave mod m)</option>
              <option value="truncate">Truncamiento</option>
              <option value="folding">Plegamiento</option>
              <option value="mid-square">Cuadrado medio</option>
            </select>
          </label>

          <label>
            Solución de colisiones
            <select
              value={collisionInput}
              onChange={(event) => setCollisionInput(event.target.value as CollisionStrategy)}
            >
              <option value="chaining">Encadenamiento</option>
              <option value="nested-arrays">Arreglos anidados</option>
              <option value="linear-probing">Sondeo lineal</option>
              <option value="quadratic-probing">Sondeo cuadrático</option>
            </select>
          </label>

          <button className="primary-button" type="submit">
            Construir tabla
          </button>

          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <HashMapVisualizer
          step={steps[currentStep]}
          collisionStrategy={collisionStrategy}
        />

        <HashMapControls
          currentStep={currentStep}
          totalSteps={steps.length}
          isPlaying={isPlaying}
          speed={speed}
          onPrevious={() => stopAndMove(Math.max(0, currentStep - 1))}
          onNext={() => stopAndMove(Math.min(steps.length - 1, currentStep + 1))}
          onTogglePlay={() => setIsPlaying((playing) => !playing)}
          onReset={() => stopAndMove(0)}
          onSpeedChange={setSpeed}
        />
      </PageContainer>
    </AppLayout>
  )
}
