import { useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../../components/layout/AppLayout'
import { PageContainer } from '../../../../components/layout/PageContainer'
import { NavigationContext } from '../../../../components/navigation/NavigationContext'
import { Badge } from '../../../../components/ui/Badge'
import { buildHuffmanTree } from './huffman'
import { HuffmanTreeVisualizer } from './HuffmanTreeVisualizer'
import './huffman.css'

const INITIAL_TEXT = 'estructura de datos'

export function HuffmanPage() {
  const [textInput, setTextInput] = useState('')
  const [text, setText] = useState(INITIAL_TEXT)
  const [hasTree, setHasTree] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [error, setError] = useState('')
  const result = useMemo(() => buildHuffmanTree(text), [text])
  const step = result.steps[currentStep]

  function prepareCompression(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (textInput.length < 1 || textInput.length > 80) {
      setError('El texto debe contener entre 1 y 80 caracteres.')
      return
    }

    setText(textInput)
    setHasTree(true)
    setCurrentStep(0)
    setError('')
  }

  const originalBits = new TextEncoder().encode(text).length * 8
  const compressionPercentage = Math.max(
    0,
    Math.round((1 - result.encodedText.length / originalBits) * 100),
  )

  return (
    <AppLayout>
      <PageContainer className="huffman-page">
        <NavigationContext
          backTo="/busquedas/internas"
          backLabel="Volver a búsquedas internas"
          items={[{ label: 'Inicio', to: '/' }, { label: 'Internas', to: '/busquedas/internas' }, { label: 'Huffman' }]}
        />

        <header className="huffman-intro">
          <Badge>Compresión sin pérdida</Badge>
          <h1>Codificación Huffman</h1>
          <p>Asigna códigos cortos a los caracteres frecuentes y códigos más largos a los menos frecuentes.</p>
        </header>

        <form className="huffman-form" onSubmit={prepareCompression}>
          <label>Texto para comprimir<textarea value={textInput} onChange={(event) => setTextInput(event.target.value)} rows={3} /></label>
          <button className="primary-button" type="submit">Construir árbol</button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>

        {hasTree ? <><section className="huffman-summary">
          <div><span>Original</span><strong>{originalBits} bits</strong></div>
          <div><span>Codificado</span><strong>{result.encodedText.length} bits</strong></div>
          <div><span>Reducción teórica</span><strong>{compressionPercentage}%</strong></div>
        </section>

        <section className="huffman-visualizer" aria-live="polite">
          <HuffmanTreeVisualizer root={result.root} activeNodeIds={step.activeNodeIds} />
          <p>{step.message}</p>
        </section>

        <div className="tree-controls">
          <button type="button" disabled={currentStep === 0} onClick={() => setCurrentStep((value) => value - 1)}>Anterior</button>
          <button className="primary-button" type="button" disabled={currentStep === result.steps.length - 1} onClick={() => setCurrentStep((value) => value + 1)}>Siguiente</button>
          <span>Paso {currentStep + 1} de {result.steps.length}</span>
        </div>

        <section className="huffman-results">
          <div><h2>Frecuencias y códigos</h2><table><thead><tr><th>Carácter</th><th>Frecuencia</th><th>Código</th></tr></thead><tbody>{result.frequencies.map(({ character, frequency }) => <tr key={character}><td>{character === ' ' ? '␠ espacio' : character}</td><td>{frequency}</td><td><code>{result.codes[character]}</code></td></tr>)}</tbody></table></div>
          <div><h2>Secuencia comprimida</h2><code className="encoded-output">{result.encodedText}</code></div>
        </section></> : <section className="empty-structure"><strong>Árbol vacío</strong><span>Ingresa el texto para construir la estructura.</span></section>}
      </PageContainer>
    </AppLayout>
  )
}
