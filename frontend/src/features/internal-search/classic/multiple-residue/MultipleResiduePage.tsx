// HTML y vista de la búsqueda por residuos múltiples.
import { useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { MultipleResidueVisualizer } from './MultipleResidueVisualizer'
import {
  createMultipleResidueActionSteps,
  createMultipleResidueSteps,
  parseMultipleResidueKey,
  validateMultipleResidueConfiguration,
} from './multipleResidue'
import type { MultipleResidueAction, MultipleResidueConfiguration, MultipleResidueMode, MultipleResidueStep } from './multipleResidue.types'
import './multipleResidue.css'

const INITIAL_CONFIGURATION: MultipleResidueConfiguration = {
  mode: 'double-hashing',
  bucketCount: 7,
  secondaryModulus: 5,
  blockModuli: [5, 7, 11],
  blockWeights: [1, 10, 100],
}

export function MultipleResiduePage() {
  const [mode, setMode] = useState<MultipleResidueMode>('double-hashing')
  const [bucketCountInput, setBucketCountInput] = useState('7')
  const [secondaryModulusInput, setSecondaryModulusInput] = useState('5')
  const [blockModuliInput, setBlockModuliInput] = useState('5, 7, 11')
  const [blockWeightsInput, setBlockWeightsInput] = useState('1, 10, 100')
  const [keyInput, setKeyInput] = useState('')
  const [configuration, setConfiguration] = useState(INITIAL_CONFIGURATION)
  const [cells, setCells] = useState<MultipleResidueStep['cells']>(Array(7).fill(null))
  const [tombstones, setTombstones] = useState<boolean[]>(Array(7).fill(false))
  const [steps, setSteps] = useState<MultipleResidueStep[]>(() => createMultipleResidueSteps(INITIAL_CONFIGURATION))
  const [currentStep, setCurrentStep] = useState(0)
  const [tableCreated, setTableCreated] = useState(false)
  const [error, setError] = useState('')

  function parseList(rawValue: string) {
    return rawValue.split(',').map((value) => Number(value.trim()))
  }

  function createTable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const nextConfiguration: MultipleResidueConfiguration = {
        mode,
        bucketCount: Number(bucketCountInput),
        secondaryModulus: Number(secondaryModulusInput),
        blockModuli: parseList(blockModuliInput),
        blockWeights: parseList(blockWeightsInput),
      }
      validateMultipleResidueConfiguration(nextConfiguration)
      const initialSteps = createMultipleResidueSteps(nextConfiguration)
      setConfiguration(nextConfiguration)
      setCells(initialSteps[0].cells)
      setTombstones(initialSteps[0].tombstones)
      setSteps(initialSteps)
      setCurrentStep(0)
      setTableCreated(true)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible crear la tabla.')
    }
  }

  function runAction(action: MultipleResidueAction) {
    try {
      const key = parseMultipleResidueKey(keyInput, configuration.mode)
      if (configuration.mode === 'partitioned' && Array.isArray(key) && key.length !== configuration.blockModuli.length) {
        throw new Error(`La clave debe tener ${configuration.blockModuli.length} bloques.`)
      }
      const result = createMultipleResidueActionSteps({ cells, tombstones, configuration, action, key })
      setCells(result.nextCells)
      setTombstones(result.nextTombstones)
      setSteps(result.steps)
      setCurrentStep(result.steps.length - 1)
      setKeyInput('')
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible ejecutar la operación.')
    }
  }

  const displayedStep = steps[currentStep]
  const isDoubleHashing = mode === 'double-hashing'

  // HTML y vista del formulario y de la tabla de residuos múltiples.
  return (
    <AppLayout>
      <PageContainer className="multiple-residue-page">
        <NavigationContext
          backTo="/busquedas/internas"
          backLabel="Volver a búsquedas internas"
          items={[{ label: 'Inicio', to: '/' }, { label: 'Búsquedas', to: '/busquedas' }, { label: 'Internas', to: '/busquedas/internas' }, { label: 'Residuos múltiples' }]}
        />
        <header className="multiple-residue-intro">
          <Badge>O(1) promedio</Badge>
          <h1>Búsqueda de residuos múltiples</h1>
          <p>Combina varios residuos para distribuir las claves y resolver colisiones con una secuencia de sondeo explicable.</p>
        </header>

        <section className="multiple-residue-explanation">
          <div>
            <h2>{isDoubleHashing ? 'Doble hashing' : 'Residuos particionados'}</h2>
            <p>{isDoubleHashing ? 'La primera función calcula la posición base y la segunda determina el salto constante de cada intento.' : 'Cada bloque obtiene un residuo y todos se combinan con sus pesos para calcular la dirección inicial.'}</p>
            <p><strong>{isDoubleHashing ? 'H(k, i) = (h1(k) + i · h2(k)) mod M' : 'h(k) = (Σ rj · Cj) mod M'}</strong></p>
          </div>
          <dl><div><dt>Promedio</dt><dd>O(1)</dd></div><div><dt>Peor caso</dt><dd>O(M)</dd></div></dl>
        </section>

        <form className="multiple-residue-form" onSubmit={createTable}>
          <label>Variante<select value={mode} onChange={(event) => setMode(event.target.value as MultipleResidueMode)}><option value="double-hashing">Doble hashing</option><option value="partitioned">Residuos particionados</option></select></label>
          <label>Tamaño de tabla M<input type="number" min="2" max="31" value={bucketCountInput} onChange={(event) => setBucketCountInput(event.target.value)} /></label>
          <label>M' (segundo módulo)<input type="number" min="1" value={secondaryModulusInput} onChange={(event) => setSecondaryModulusInput(event.target.value)} disabled={!isDoubleHashing} /></label>
          <label>Módulos por bloque<input value={blockModuliInput} onChange={(event) => setBlockModuliInput(event.target.value)} disabled={isDoubleHashing} /></label>
          <label>Pesos Cj<input value={blockWeightsInput} onChange={(event) => setBlockWeightsInput(event.target.value)} disabled={isDoubleHashing} /></label>
          <button type="submit">Crear tabla</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <section className="multiple-residue-actions" aria-label="Operaciones con la clave">
          <label>Clave {isDoubleHashing ? <input type="number" step="1" value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Ejemplo: 25" disabled={!tableCreated} /> : <input value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Ejemplo: 12, 34, 56" disabled={!tableCreated} />}</label>
          <div className="multiple-residue-action-buttons"><button type="button" onClick={() => runAction('insert')} disabled={!tableCreated || !keyInput.trim()}>Insertar</button><button type="button" onClick={() => runAction('search')} disabled={!tableCreated || !keyInput.trim()}>Buscar</button><button type="button" onClick={() => runAction('delete')} disabled={!tableCreated || !keyInput.trim()}>Eliminar</button></div>
          <div className="multiple-residue-playback"><button className="secondary" type="button" onClick={() => setCurrentStep((step) => Math.max(0, step - 1))} disabled={currentStep === 0}>Anterior</button><span>Paso {currentStep + 1} de {steps.length}</span><button className="secondary" type="button" onClick={() => setCurrentStep((step) => Math.min(steps.length - 1, step + 1))} disabled={currentStep === steps.length - 1}>Siguiente</button></div>
        </section>

        <MultipleResidueVisualizer step={displayedStep} mode={configuration.mode} />
      </PageContainer>
    </AppLayout>
  )
}
