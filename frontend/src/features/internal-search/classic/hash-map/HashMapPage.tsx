// HTML y vista de la página de funciones hash y resolución de colisiones.
import { useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { createHashMapActionSteps, createHashMapSteps, parseBucketCount, parsePrimeBucketCount, type HashMapAction } from './hashMap'
import { HashMapVisualizer } from './HashMapVisualizer'
import type { CollisionStrategy, HashFunctionName, HashMapStep } from './hashMap.types'
import './hashMap.css'

const INITIAL_BUCKET_COUNT = '7'
const PRIME_BUCKET_COUNTS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]

export function HashMapPage({ residueMode = false }: { residueMode?: boolean }) {
  const [bucketCountInput, setBucketCountInput] = useState(INITIAL_BUCKET_COUNT)
  const [keyInput, setKeyInput] = useState('')
  const [hashFunctionInput, setHashFunctionInput] = useState<HashFunctionName>('mod')
  const [collisionInput, setCollisionInput] = useState<CollisionStrategy>('chaining')

  const [values, setValues] = useState<number[]>([])
  const [bucketCount, setBucketCount] = useState(Number(INITIAL_BUCKET_COUNT))
  const [hashFunction, setHashFunction] = useState<HashFunctionName>('mod')
  const [collisionStrategy, setCollisionStrategy] = useState<CollisionStrategy>('chaining')
  const [steps, setSteps] = useState<HashMapStep[]>(() => createHashMapSteps({
    values: [],
    bucketCount: Number(INITIAL_BUCKET_COUNT),
    hashFunction: 'mod',
    collisionStrategy: 'chaining',
  }))
  const [currentStep, setCurrentStep] = useState(0)
  const [tableCreated, setTableCreated] = useState(false)
  const [error, setError] = useState('')

  function createTable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      const nextBucketCount = residueMode
        ? parsePrimeBucketCount(bucketCountInput)
        : parseBucketCount(bucketCountInput)
      const nextHashFunction = residueMode ? 'mod' : hashFunctionInput
      setValues([])
      setBucketCount(nextBucketCount)
      setHashFunction(nextHashFunction)
      setCollisionStrategy(collisionInput)
      setSteps(createHashMapSteps({ values: [], bucketCount: nextBucketCount, hashFunction: nextHashFunction, collisionStrategy: collisionInput }))
      setCurrentStep(0)
      setTableCreated(true)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'No fue posible preparar la tabla hash.',
      )
    }
  }

  function runAction(action: HashMapAction) {
    const target = Number(keyInput)

    if (!Number.isInteger(target)) {
      setError('Escribe una clave entera antes de elegir una operación.')
      return
    }

    setKeyInput('')

    const result = createHashMapActionSteps({
      values,
      bucketCount,
      hashFunction,
      collisionStrategy,
      action,
      target,
    })

    setValues(result.nextValues)
    setSteps(result.steps)
    setCurrentStep(result.steps.length - 1)
    setError('')
  }

  // HTML y vista del formulario, la tabla hash y el recorrido de pasos.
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
            { label: residueMode ? 'Búsqueda por residuos' : 'Hash map' },
          ]}
        />

        <header className="hash-intro">
          <Badge>O(1) promedio</Badge>
          <h1>{residueMode ? 'Búsqueda por residuos' : 'Hash map'}</h1>
          <p>
            {residueMode
              ? 'Calcula h(k) = k mod M para ubicar cada clave en una tabla de tamaño primo.'
              : 'Convierte cada clave en un índice de la tabla y resuelve las colisiones según la estrategia elegida.'}
          </p>
        </header>

        <section className="hash-explanation">
          <div>
            <h2>{residueMode ? 'Fundamento matemático' : 'De una clave a un bucket'}</h2>
            <p>
              {residueMode
                ? 'La clave k se transforma mediante el residuo de dividirla entre M. Si hay una colisión, se aplica la estrategia seleccionada.'
                : 'Una función hash calcula la posición inicial. Si ya está ocupada, la estrategia de colisiones decide dónde conservar el nuevo valor.'}
            </p>
            {residueMode && <p className="hash-formula"><strong>h(k) = k mod M</strong> · 0 ≤ h(k) &lt; M</p>}
          </div>
          <dl>
            <div><dt>Promedio</dt><dd>O(1)</dd></div>
            <div><dt>Peor caso</dt><dd>O(n)</dd></div>
          </dl>
        </section>

        <form className="hash-form" onSubmit={createTable}>
          <IntegerStepper label={residueMode ? 'Tamaño primo M' : 'Número de buckets'} value={bucketCountInput} onChange={setBucketCountInput} min={2} max={residueMode ? 31 : 20} allowedValues={residueMode ? PRIME_BUCKET_COUNTS : undefined} />

          {!residueMode && <label>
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
          </label>}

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

          <button className="primary-button" type="submit">Crear arreglo</button>

          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <section className="hash-key-actions" aria-label="Operaciones con la clave">
          <label>
            Clave
            <input type="number" step="1" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Ejemplo: 25" disabled={!tableCreated} />
          </label>
          <div className="hash-key-actions__buttons">
            <button type="button" onClick={() => runAction('insert')} disabled={!tableCreated || keyInput.trim() === ''}>Insertar</button>
            <button type="button" onClick={() => runAction('search')} disabled={!tableCreated || keyInput.trim() === ''}>Buscar</button>
            <button type="button" onClick={() => runAction('delete')} disabled={!tableCreated || keyInput.trim() === ''}>Eliminar</button>
          </div>
          {!tableCreated && <p>Selecciona el tamaño y presiona “Crear arreglo”.</p>}
        </section>

        <HashMapVisualizer
          step={steps[currentStep]}
          collisionStrategy={collisionStrategy}
        />
      </PageContainer>
    </AppLayout>
  )
}
