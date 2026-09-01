import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../../components/ui/NumberListBuilder'
import { createLinearSearchSteps } from './linearSearch'
import {
  parseArraySize,
  parseNumberList,
} from '../shared/numberArrayInput'
import { LinearSearchControls } from './LinearSearchControls'
import { LinearSearchVisualizer } from './LinearSearchVisualizer'
import './linearSearch.css'

const INITIAL_VALUES = ''
const INITIAL_SIZE = '6'
const INITIAL_TARGET = ''

export function LinearSearchPage() {
  // Estos estados pertenecen al formulario y pueden cambiar sin alterar
  // la ejecución que el usuario está observando actualmente.
  const [sizeInput, setSizeInput] = useState(INITIAL_SIZE)
  const [valuesInput, setValuesInput] = useState(INITIAL_VALUES)
  const [targetInput, setTargetInput] = useState(INITIAL_TARGET)
  const [structureSize, setStructureSize] = useState(0)

  // La búsqueda usa una copia validada de los datos del formulario.
  const [values, setValues] = useState<number[]>([])
  const [target, setTarget] = useState(Number(INITIAL_TARGET))
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(700)
  const [error, setError] = useState('')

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

  function prepareSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      const expectedSize = structureSize || parseArraySize(sizeInput)
      const nextValues = parseNumberList(valuesInput)

      if (nextValues.length > expectedSize) throw new Error(`La estructura solo tiene ${expectedSize} espacios.`)

      if (targetInput.trim() === '') {
        throw new Error('Ingresa el valor que deseas buscar.')
      }

      const nextTarget = Number(targetInput)

      if (!Number.isFinite(nextTarget)) {
        throw new Error('Ingresa un objetivo numérico válido.')
      }

      setValues(nextValues)
      setTarget(nextTarget)
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'No fue posible preparar la búsqueda.'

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

        <form className="linear-form" onSubmit={prepareSearch}>
          <IntegerStepper label="Tamaño del arreglo" value={sizeInput} onChange={setSizeInput} min={1} max={30} />
          <NumberListBuilder label="Valores del arreglo" value={valuesInput} onChange={setValuesInput} maxItems={structureSize || Number(sizeInput)} help="Cada valor se inserta y se muestra inmediatamente." onCreate={() => { setStructureSize(Number(sizeInput)); setValues([]); setCurrentStep(0); setIsPlaying(false) }} onInsert={(_, next) => { setValues(next); setCurrentStep(0); setIsPlaying(false) }} />

          <label>
            Valor buscado
            <input
              type="number"
              value={targetInput}
              onChange={(event) => setTargetInput(event.target.value)}
            />
          </label>

          <button className="primary-button" type="submit">
            Preparar búsqueda
          </button>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>

        <LinearSearchVisualizer
          values={values}
          step={steps[currentStep]}
          capacity={structureSize}
        />

        <LinearSearchControls
          currentStep={currentStep}
          totalSteps={steps.length}
          isPlaying={isPlaying}
          speed={speed}
          onPrevious={goToPreviousStep}
          onNext={goToNextStep}
          onTogglePlay={() => setIsPlaying((playing) => !playing)}
          onReset={resetSearch}
          onSpeedChange={setSpeed}
        />
      </PageContainer>
    </AppLayout>
  )
}
