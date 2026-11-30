// HTML y vista de la búsqueda mediante índices multinivel.
import { useMemo, useState, type FormEvent } from 'react'
import { AppLayout } from '../../../components/layout/AppLayout'
import { PageContainer } from '../../../components/layout/PageContainer'
import { NavigationContext } from '../../../components/navigation/NavigationContext'
import { Badge } from '../../../components/ui/Badge'
import { IntegerStepper } from '../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../components/ui/NumberListBuilder'
import { buildMultilevelStructure, findCandidateBlock } from './multilevelBlock'
import { MultilevelBlockVisualizer } from './MultilevelBlockVisualizer'
import type { MultilevelConfiguration } from './multilevelBlock.types'
import './multilevelBlock.css'

export function MultilevelBlockPage() {
  const [blockSizeInput, setBlockSizeInput] = useState('3')
  const [fanOutInput, setFanOutInput] = useState('3')
  const [settings, setSettings] = useState<MultilevelConfiguration | null>(null)
  const [valuesInput, setValuesInput] = useState('')
  const [targetInput, setTargetInput] = useState('')
  const [step, setStep] = useState(0)
  const values = useMemo(() => valuesInput.split(',').map(Number).filter(Number.isFinite), [valuesInput])
  const structure = useMemo(() => settings ? buildMultilevelStructure(values, settings.blockSize, settings.fanOut) : { blocks: [], levels: [] }, [settings, values])
  const target = Number(targetInput)
  const targetBlock = findCandidateBlock(structure, target)
  const totalSteps = Math.max(1, structure.levels.length + 2)

  function createEmpty(event: FormEvent) {
    event.preventDefault()
    setSettings({ blockSize: Number(blockSizeInput), fanOut: Number(fanOutInput) })
    setValuesInput(''); setTargetInput(''); setStep(0)
  }

  // HTML y vista del formulario y de los niveles de índice.
  return <AppLayout><PageContainer className="multilevel-page">
    <NavigationContext backTo="/busquedas/externas" backLabel="Volver a búsquedas externas" items={[{ label: 'Inicio', to: '/' }, { label: 'Externas', to: '/busquedas/externas' }, { label: 'Bloques multinivel' }]} />
    <header className="multilevel-intro"><Badge>Índice jerárquico</Badge><h1>Búsqueda por bloques multinivel</h1><p>Primero crea la estructura vacía. Después inserta cada registro y observa cómo crecen sus niveles.</p></header>
    <ol className="flow-steps"><li className={!settings ? 'is-current' : 'is-done'}>1. Definir tamaños</li><li className={settings && !values.length ? 'is-current' : values.length ? 'is-done' : ''}>2. Insertar valores</li><li className={values.length ? 'is-current' : ''}>3. Buscar</li></ol>

    {!settings ? <form className="multilevel-form" onSubmit={createEmpty}>
      <IntegerStepper label="Registros por bloque" value={blockSizeInput} onChange={setBlockSizeInput} min={2} max={8} />
      <IntegerStepper label="Entradas por nivel" value={fanOutInput} onChange={setFanOutInput} min={2} max={6} />
      <button className="primary-button" type="submit">Crear estructura vacía</button>
    </form> : <section className="insertion-panel">
      <div><strong>Estructura creada</strong><span>Bloques de {settings.blockSize} · niveles de {settings.fanOut}</span><button type="button" className="text-button" onClick={() => setSettings(null)}>Cambiar tamaños</button></div>
      <NumberListBuilder label="Insertar registros" value={valuesInput} onChange={(next) => { setValuesInput(next); setStep(0) }} help="Cada valor se inserta inmediatamente en la estructura." requireCreate={false} />
    </section>}

    {settings && <MultilevelBlockVisualizer structure={structure} target={target} targetBlock={targetBlock} step={step} totalSteps={totalSteps} />}

    {settings && values.length > 0 && <section className="search-panel"><label>Valor buscado<input type="number" value={targetInput} onChange={(event) => { setTargetInput(event.target.value); setStep(0) }} /></label><button type="button" disabled={!targetInput} onClick={() => setStep(1)}>Iniciar búsqueda</button>{step > 0 && <div className="multilevel-controls"><button type="button" disabled={step === 1} onClick={() => setStep(step - 1)}>Anterior</button><button className="primary-button" type="button" disabled={step === totalSteps - 1} onClick={() => setStep(step + 1)}>Siguiente</button><span>Paso {step} de {totalSteps - 1}</span></div>}</section>}
  </PageContainer></AppLayout>
}
