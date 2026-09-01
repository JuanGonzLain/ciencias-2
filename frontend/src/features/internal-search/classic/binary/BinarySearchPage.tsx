import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../../components/ui/NumberListBuilder'
import {
  parseArraySize,
  parseNumberList,
  sortNumbersAscending,
} from '../shared/numberArrayInput'
import { createBinarySearchSteps } from './binarySearch'
import { BinarySearchControls } from './BinarySearchControls'
import { BinarySearchVisualizer } from './BinarySearchVisualizer'
import './binarySearch.css'

const INITIAL_VALUES = ''
const INITIAL_SIZE = '7'
const INITIAL_TARGET = ''

export function BinarySearchPage() {
  const [sizeInput, setSizeInput] = useState(INITIAL_SIZE)
  const [valuesInput, setValuesInput] = useState(INITIAL_VALUES)
  const [targetInput, setTargetInput] = useState(INITIAL_TARGET)
  const [structureSize, setStructureSize] = useState(0)

  const [values, setValues] = useState<number[]>([])
  const [target, setTarget] = useState(Number(INITIAL_TARGET))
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

      // La búsqueda binaria trabaja sobre una copia ordenada; el texto que
      // escribió el usuario se conserva para no alterar silenciosamente el formulario.
      setValues(sortNumbersAscending(nextValues))
      setTarget(nextTarget)
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'No fue posible preparar la búsqueda.',
      )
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

        <form className="binary-form" onSubmit={prepareSearch}>
          <IntegerStepper label="Tamaño del arreglo" value={sizeInput} onChange={setSizeInput} min={1} max={30} />
          <NumberListBuilder label="Valores del arreglo" value={valuesInput} onChange={setValuesInput} maxItems={structureSize || Number(sizeInput)} help="Cada valor se inserta en su posición ordenada." onCreate={() => { setStructureSize(Number(sizeInput)); setValues([]); setCurrentStep(0); setIsPlaying(false) }} onInsert={(_, next) => { setValues(sortNumbersAscending(next)); setCurrentStep(0); setIsPlaying(false) }} />
          <label>
            Valor buscado
            <input type="number" value={targetInput} onChange={(event) => setTargetInput(event.target.value)} />
          </label>
          <button className="primary-button" type="submit">Preparar búsqueda</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <BinarySearchVisualizer values={values} step={steps[currentStep]} capacity={structureSize} />

        <BinarySearchControls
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
