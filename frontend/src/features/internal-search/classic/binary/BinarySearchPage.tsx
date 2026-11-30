// HTML y vista de la página de búsqueda binaria.
import { useEffect, useMemo, useState } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { parseArraySize, sortNumbersAscending } from '../shared/numberArrayInput'
import { createBinarySearchSteps } from './binarySearch'
import { BinarySearchControls } from './BinarySearchControls'
import { BinarySearchVisualizer } from './BinarySearchVisualizer'
import './binarySearch.css'

const INITIAL_SIZE = '7'

export function BinarySearchPage() {
  const [sizeInput, setSizeInput] = useState(INITIAL_SIZE)
  const [keyInput, setKeyInput] = useState('')
  const [structureSize, setStructureSize] = useState(0)

  const [values, setValues] = useState<number[]>([])
  const [target, setTarget] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(700)
  const [error, setError] = useState('')

  const steps = useMemo(
    () => createBinarySearchSteps({ values, target }),
    [values, target],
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

  function readKey() {
    const key = Number(keyInput)
    if (keyInput.trim() === '' || !Number.isFinite(key)) {
      throw new Error('Ingresa una clave numérica válida.')
    }
    return key
  }

  function insertKey() {
    try {
      const key = readKey()
      const capacity = structureSize || parseArraySize(sizeInput)
      if (values.length >= capacity) throw new Error(`El arreglo ya tiene ${capacity} espacios ocupados.`)
      setStructureSize(capacity)
      setValues(sortNumbersAscending([...values, key]))
      setTarget(key)
      setCurrentStep(0)
      setIsPlaying(false)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible insertar la clave.')
    }
  }

  function searchKey() {
    try {
      const key = readKey()
      setTarget(key)
      setCurrentStep(0)
      setIsPlaying(true)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible buscar la clave.')
    }
  }

  function deleteKey() {
    try {
      const key = readKey()
      if (!values.includes(key)) throw new Error(`${key} no se encuentra en el arreglo.`)
      setTarget(key)
      setValues(values.filter((value) => value !== key))
      setCurrentStep(0)
      setIsPlaying(false)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible eliminar la clave.')
    }
  }

  function stopAndMove(step: number) {
    setIsPlaying(false)
    setCurrentStep(step)
  }

  return (
    <AppLayout>
      <PageContainer className="binary-page">
        <NavigationContext
          backTo="/busquedas/internas"
          backLabel="Volver a búsquedas internas"
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Búsquedas', to: '/busquedas' },
            { label: 'Internas', to: '/busquedas/internas' },
            { label: 'Búsqueda binaria' },
          ]}
        />

        <header className="binary-intro">
          <Badge>O(log n)</Badge>
          <h1>Búsqueda binaria</h1>
          <p>
            Compara el objetivo con el punto medio y descarta la mitad que no
            puede contenerlo. El arreglo debe estar ordenado.
          </p>
        </header>

        <section className="binary-explanation">
          <div>
            <h2>Divide el intervalo en mitades</h2>
            <p>
              Cada comparación reduce aproximadamente a la mitad la cantidad de
              candidatos. Por eso escala mejor que la búsqueda lineal en arreglos
              grandes y ordenados.
            </p>
          </div>
          <dl>
            <div><dt>Tiempo</dt><dd>O(log n)</dd></div>
            <div><dt>Espacio</dt><dd>O(1)</dd></div>
          </dl>
        </section>

        <section className="binary-form" aria-label="Operaciones del arreglo">
          <IntegerStepper label="Tamaño del arreglo" value={sizeInput} onChange={setSizeInput} min={1} max={30} />
          <label>
            Clave
            <input type="number" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Ingresa una clave" />
          </label>
          <div className="binary-key-actions">
            <button type="button" onClick={insertKey}>Insertar</button>
            <button type="button" onClick={deleteKey} disabled={values.length === 0}>Eliminar</button>
            <button type="button" onClick={searchKey} disabled={values.length === 0}>Buscar</button>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
        </section>

        <BinarySearchVisualizer values={values} step={steps[currentStep]} capacity={structureSize} />

        <BinarySearchControls
          currentStep={currentStep}
          totalSteps={steps.length}
          speed={speed}
          onPrevious={() => stopAndMove(Math.max(0, currentStep - 1))}
          onNext={() => stopAndMove(Math.min(steps.length - 1, currentStep + 1))}
          onReset={() => stopAndMove(0)}
          onSpeedChange={setSpeed}
        />
      </PageContainer>
    </AppLayout>
  )
}
