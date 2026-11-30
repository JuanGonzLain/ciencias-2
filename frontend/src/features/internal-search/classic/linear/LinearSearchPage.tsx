// HTML y vista de la página de búsqueda lineal.
import { useEffect, useMemo, useState } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { createLinearSearchSteps } from './linearSearch'
import { parseArraySize } from '../shared/numberArrayInput'
import { LinearSearchControls } from './LinearSearchControls'
import { LinearSearchVisualizer } from './LinearSearchVisualizer'
import './linearSearch.css'

const INITIAL_SIZE = '6'

export function LinearSearchPage() {
  // Estos estados pertenecen al formulario y pueden cambiar sin alterar
  // la ejecución que el usuario está observando actualmente.
  const [sizeInput, setSizeInput] = useState(INITIAL_SIZE)
  const [keyInput, setKeyInput] = useState('')
  const [structureSize, setStructureSize] = useState(0)

  // La búsqueda usa una copia validada de los datos del formulario.
  const [values, setValues] = useState<number[]>([])
  const [target, setTarget] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(700)
  const [error, setError] = useState('')
  const [operationMessage, setOperationMessage] = useState('')

  const steps = useMemo(
    () => createLinearSearchSteps({ values, target }),
    [values, target],
  )

  // Cada temporizador avanza exactamente un paso. La limpieza evita que
  // queden animaciones pendientes al pausar o abandonar la página.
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
      setKeyInput('')
      const capacity = structureSize || parseArraySize(sizeInput)
      if (values.length >= capacity) throw new Error(`El arreglo ya tiene ${capacity} espacios ocupados.`)
      const nextValues = [...values, key]
      setStructureSize(capacity)
      setValues(nextValues)
      setTarget(key)
      setCurrentStep(0)
      setIsPlaying(false)
      setOperationMessage(`${key} se agregó al arreglo.`)
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible insertar la clave.')
    }
  }

  function searchKey() {
    try {
      const key = readKey()
      setKeyInput('')
      setTarget(key)
      setCurrentStep(0)
      setIsPlaying(true)
      setOperationMessage(`Buscando ${key} en el arreglo.`)
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible buscar la clave.')
    }
  }

  function deleteKey() {
    try {
      const key = readKey()
      setKeyInput('')
      const found = values.includes(key)
      setTarget(key)
      if (found) {
        setValues(values.filter((value) => value !== key))
        setOperationMessage(`${key} fue encontrado y eliminado del arreglo.`)
      } else {
        setOperationMessage(`${key} no se encuentra en el arreglo.`)
      }
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'No fue posible eliminar la clave.'

      setError(message)
    }
  }

  function goToPreviousStep() {
    setIsPlaying(false)
    setCurrentStep((step) => Math.max(0, step - 1))
  }

  function goToNextStep() {
    setIsPlaying(false)
    setCurrentStep((step) => Math.min(steps.length - 1, step + 1))
  }

  function resetSearch() {
    setIsPlaying(false)
    setCurrentStep(0)
  }

  return (
    <AppLayout>
      <PageContainer className="linear-page">
        <NavigationContext
          backTo="/busquedas/internas"
          backLabel="Volver a búsquedas internas"
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Búsquedas', to: '/busquedas' },
            { label: 'Internas', to: '/busquedas/internas' },
            { label: 'Búsqueda lineal' },
          ]}
        />

        <header className="linear-intro">
          <Badge>O(n)</Badge>
          <h1>Búsqueda lineal</h1>
          <p>
            Recorre los elementos en orden y compara cada valor con el objetivo
            hasta encontrarlo o terminar el arreglo.
          </p>
        </header>

        <section className="algorithm-explanation">
          <div>
            <h2>Idea del algoritmo</h2>
            <p>
              No requiere que los datos estén ordenados. En el mejor caso
              encuentra el objetivo en la primera posición; en el peor, revisa
              todo el arreglo.
            </p>
          </div>

          <dl>
            <div>
              <dt>Tiempo</dt>
              <dd>O(n)</dd>
            </div>
            <div>
              <dt>Espacio</dt>
              <dd>O(1)</dd>
            </div>
          </dl>
        </section>

        <section className="linear-form" aria-label="Operaciones del arreglo">
          <IntegerStepper label="Tamaño del arreglo" value={sizeInput} onChange={setSizeInput} min={1} max={30} />
          <label>
            Clave
            <input
              type="number"
              value={keyInput}
              onChange={(event) => setKeyInput(event.target.value)}
              placeholder="Ingresa una clave"
            />
          </label>

          <div className="linear-key-actions">
            <button type="button" onClick={insertKey}>Insertar</button>
            <button type="button" onClick={deleteKey} disabled={values.length === 0}>Eliminar</button>
            <button type="button" onClick={searchKey} disabled={values.length === 0}>Buscar</button>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {operationMessage && !error && <p className="linear-operation-message">{operationMessage}</p>}
        </section>

        <LinearSearchVisualizer
          values={values}
          step={steps[currentStep]}
          capacity={structureSize}
        />

        <LinearSearchControls
          currentStep={currentStep}
          totalSteps={steps.length}
          speed={speed}
          onPrevious={goToPreviousStep}
          onNext={goToNextStep}
          onReset={resetSearch}
          onSpeedChange={setSpeed}
        />
      </PageContainer>
    </AppLayout>
  )
}
