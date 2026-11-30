// HTML y vista de la página de búsqueda en un trie binario.
import { useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { IntegerStepper } from '../../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../../components/ui/NumberListBuilder'
import { parseNumberList } from '../../classic/shared/numberArrayInput'
import {
  buildBinaryTrie,
  createBinaryTrieSearchSteps,
  toFixedBinary,
  validateBinaryTrieValues,
} from './binaryTrie'
import { BinaryTrieVisualizer } from './BinaryTrieVisualizer'
import './binaryTrie.css'

const INITIAL_VALUES = ''
const INITIAL_TARGET = ''
const INITIAL_BIT_WIDTH = '4'

export function BinaryTriePage() {
  const [valuesInput, setValuesInput] = useState(INITIAL_VALUES)
  const [targetInput, setTargetInput] = useState(INITIAL_TARGET)
  const [bitWidthInput, setBitWidthInput] = useState(INITIAL_BIT_WIDTH)
  const [values, setValues] = useState<number[]>([])
  const [target, setTarget] = useState(Number(INITIAL_TARGET))
  const [bitWidth, setBitWidth] = useState(Number(INITIAL_BIT_WIDTH))
  const [currentStep, setCurrentStep] = useState(0)
  const [error, setError] = useState('')

  const root = useMemo(
    () => buildBinaryTrie(values, bitWidth),
    [bitWidth, values],
  )
  const steps = useMemo(
    () => createBinaryTrieSearchSteps(root, target, bitWidth),
    [bitWidth, root, target],
  )

  function prepareTrie(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      const nextValues = parseNumberList(valuesInput)
      const nextBitWidth = Number(bitWidthInput)
      const nextTarget = Number(targetInput)

      if (!Number.isInteger(nextBitWidth) || nextBitWidth < 2 || nextBitWidth > 8) {
        throw new Error('El ancho debe ser un entero entre 2 y 8 bits.')
      }

      if (targetInput.trim() === '' || !Number.isInteger(nextTarget)) {
        throw new Error('Ingresa una clave entera para buscar.')
      }

      validateBinaryTrieValues([...nextValues, nextTarget], nextBitWidth)

      setValues([...new Set(nextValues)])
      setTarget(nextTarget)
      setBitWidth(nextBitWidth)
      setCurrentStep(0)
      setError('')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'No fue posible construir el trie.')
    }
  }

  // HTML y vista del formulario y del recorrido del trie binario.
  return (
    <AppLayout>
      <PageContainer className="binary-trie-page">
        <NavigationContext
          backTo="/busquedas/internas"
          backLabel="Volver a búsquedas internas"
          items={[{ label: 'Inicio', to: '/' }, { label: 'Internas', to: '/busquedas/internas' }, { label: 'Trie binario' }]}
        />

        <header className="binary-trie-intro">
          <Badge>Árbol digital</Badge>
          <h1>Trie binario</h1>
          <p>Cada nivel consume un bit de la clave. Los prefijos binarios comunes comparten el mismo camino.</p>
        </header>

        <form className="binary-trie-form" onSubmit={prepareTrie}>
          <NumberListBuilder label="Claves enteras" value={valuesInput} onChange={setValuesInput} integersOnly onCreate={() => { setValues([]); setBitWidth(Number(bitWidthInput)); setCurrentStep(0) }} onInsert={(_, next) => { setValues([...new Set(next)]); setBitWidth(Number(bitWidthInput)); setCurrentStep(0) }} />
          <IntegerStepper label="Ancho en bits" value={bitWidthInput} onChange={setBitWidthInput} min={2} max={8} />
          <label>Clave buscada<input type="number" min="0" value={targetInput} onChange={(event) => setTargetInput(event.target.value)} /></label>
          <button className="primary-button" type="submit">Construir y buscar</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        <section className="binary-key-list">
          <h2>Representaciones binarias</h2>
          <div>{values.map((value) => <code key={value}>{value} = {toFixedBinary(value, bitWidth)}</code>)}</div>
        </section>

        <BinaryTrieVisualizer root={root} step={steps[currentStep]} />

        <div className="tree-controls">
          <button type="button" disabled={currentStep === 0} onClick={() => setCurrentStep((step) => step - 1)}>Anterior</button>
          <button className="primary-button" type="button" disabled={currentStep === steps.length - 1} onClick={() => setCurrentStep((step) => step + 1)}>Siguiente</button>
          <span>Paso {currentStep + 1} de {steps.length}</span>
        </div>
      </PageContainer>
    </AppLayout>
  )
}
