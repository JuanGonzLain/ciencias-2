// HTML y vista de la búsqueda secuencial indexada por bloques.
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../components/layout/AppLayout'
import { PageContainer } from '../../../components/layout/PageContainer'
import { NavigationContext } from '../../../components/navigation/NavigationContext'
import { Badge } from '../../../components/ui/Badge'
import { IntegerStepper } from '../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../components/ui/NumberListBuilder'
import {
  buildIndexedSequentialStructure,
  createIndexedSequentialSteps,
  parseBlockSize,
  parseExternalValues,
} from './indexedSequential'
import { IndexedSequentialVisualizer } from './IndexedSequentialVisualizer'
import './indexedSequential.css'

const INITIAL_VALUES = ''
const INITIAL_BLOCK_SIZE = '4'
const INITIAL_TARGET = ''

export function IndexedSequentialPage() {
  const [valuesInput, setValuesInput] = useState(INITIAL_VALUES)
  const [blockSizeInput, setBlockSizeInput] = useState(INITIAL_BLOCK_SIZE)
  const [targetInput, setTargetInput] = useState(INITIAL_TARGET)
  const [values, setValues] = useState<number[]>([])
  const [blockSize, setBlockSize] = useState(Number(INITIAL_BLOCK_SIZE))
  const [target, setTarget] = useState(Number(INITIAL_TARGET))
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [speed, setSpeed] = useState(800)
  const [error, setError] = useState('')

  const structure = useMemo(
    () => buildIndexedSequentialStructure(values, blockSize),
    [blockSize, values],
  )
  const steps = useMemo(
    () => createIndexedSequentialSteps(structure, target),
    [structure, target],
  )

  useEffect(() => {
    if (!isPlaying || currentStep >= steps.length - 1) return
    const nextStep = currentStep + 1
    const timer = window.setTimeout(() => {
      setCurrentStep(nextStep)
      if (nextStep >= steps.length - 1) setIsPlaying(false)
    }, speed)
    return () => window.clearTimeout(timer)
  }, [currentStep, isPlaying, speed, steps.length])

  function prepareSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      const nextValues = parseExternalValues(valuesInput)
      const nextBlockSize = parseBlockSize(blockSizeInput)

      if (targetInput.trim() === '' || !Number.isFinite(Number(targetInput))) {
        throw new Error('Ingresa un valor numérico para buscar.')
      }

      setValues(nextValues)
      setBlockSize(nextBlockSize)
      setTarget(Number(targetInput))
      setCurrentStep(0)
      setIsPlaying(false)
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible preparar la búsqueda.')
    }
  }

  function stopAndMove(step: number) {
    setIsPlaying(false)
    setCurrentStep(step)
  }

  // HTML y vista del formulario y de la búsqueda secuencial indexada.
  return (
    <AppLayout>
      <PageContainer className="indexed-page">
        <NavigationContext
          backTo="/busquedas/externas"
          backLabel="Volver a búsquedas externas"
          items={[{ label: 'Inicio', to: '/' }, { label: 'Externas', to: '/busquedas/externas' }, { label: 'Secuencial indexada' }]}
        />

        <header className="indexed-intro">
          <Badge>Índice + recorrido secuencial</Badge>
          <h1>Búsqueda secuencial indexada</h1>
          <p>Usa un índice pequeño para localizar el bloque correcto y después revisa únicamente sus registros.</p>
        </header>

        <section className="indexed-explanation">
          <div><h2>Índice disperso</h2><p>El archivo se ordena y divide en bloques. El índice conserva la primera clave de cada bloque para reducir accesos.</p></div>
          <dl><div><dt>Índice</dt><dd>O(b)</dd></div><div><dt>Bloque</dt><dd>O(k)</dd></div></dl>
        </section>

        <form className="indexed-form" onSubmit={prepareSearch}>
          <NumberListBuilder label="Valores del archivo" value={valuesInput} onChange={setValuesInput} help="Cada registro se inserta y reorganiza los bloques." onCreate={() => { setValues([]); setBlockSize(Number(blockSizeInput)); setCurrentStep(0); setIsPlaying(false) }} onInsert={(_, next) => { setValues(next); setBlockSize(Number(blockSizeInput)); setCurrentStep(0); setIsPlaying(false) }} />
          <IntegerStepper label="Tamaño de bloque" value={blockSizeInput} onChange={setBlockSizeInput} min={2} max={10} />
          <label>Valor buscado<input type="number" value={targetInput} onChange={(event) => setTargetInput(event.target.value)} /></label>
          <button className="primary-button" type="submit">Organizar y buscar</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <IndexedSequentialVisualizer structure={structure} step={steps[currentStep]} />

        <div className="indexed-controls">
          <div><button type="button" disabled={currentStep === 0} onClick={() => stopAndMove(currentStep - 1)}>Anterior</button><button className="primary-button" type="button" disabled={currentStep === steps.length - 1} onClick={() => setIsPlaying((playing) => !playing)}>{isPlaying ? 'Pausar' : 'Reproducir'}</button><button type="button" disabled={currentStep === steps.length - 1} onClick={() => stopAndMove(currentStep + 1)}>Siguiente</button><button type="button" disabled={currentStep === 0} onClick={() => stopAndMove(0)}>Reiniciar</button></div>
          <label>Velocidad<select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}><option value="1300">Lenta</option><option value="800">Normal</option><option value="400">Rápida</option></select></label>
          <span>Paso {currentStep + 1} de {steps.length}</span>
        </div>
      </PageContainer>
    </AppLayout>
  )
}
