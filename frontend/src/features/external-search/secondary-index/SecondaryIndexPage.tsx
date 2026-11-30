// HTML y vista de la búsqueda mediante un índice secundario denso.
import { useMemo, useState } from 'react'
import { AppLayout } from '../../../components/layout/AppLayout'
import { PageContainer } from '../../../components/layout/PageContainer'
import { NavigationContext } from '../../../components/navigation/NavigationContext'
import { Badge } from '../../../components/ui/Badge'
import { IntegerStepper } from '../../../components/ui/IntegerStepper'
import { NumberListBuilder } from '../../../components/ui/NumberListBuilder'
import { buildSecondaryIndex, searchSecondaryIndex } from './secondaryIndex'
import { SecondaryIndexVisualizer } from './SecondaryIndexVisualizer'
import './secondaryIndex.css'

export function SecondaryIndexPage() {
  const [capacityInput, setCapacityInput] = useState('6')
  const [capacity, setCapacity] = useState(0)
  const [keysInput, setKeysInput] = useState('')
  const [keys, setKeys] = useState<number[]>([])
  const [targetInput, setTargetInput] = useState('')
  const [searchedTarget, setSearchedTarget] = useState<number | null>(null)
  const structure = useMemo(() => buildSecondaryIndex(keys), [keys])
  const matches = searchedTarget === null ? [] : searchSecondaryIndex(structure, searchedTarget)

  // HTML y vista del formulario y del índice secundario.
  return <AppLayout><PageContainer className="secondary-page">
    <NavigationContext backTo="/busquedas/externas/indices" backLabel="Volver a índices" items={[{ label: 'Inicio', to: '/' }, { label: 'Externas', to: '/busquedas/externas' }, { label: 'Índices', to: '/busquedas/externas/indices' }, { label: 'Secundario' }]} />
    <header className="secondary-intro"><Badge>Índice denso</Badge><h1>Índice secundario</h1><p>Relaciona una clave no ordenada con uno o varios registros del archivo.</p></header>
    <section className="secondary-form">
      <IntegerStepper label="Cantidad de registros" value={capacityInput} onChange={setCapacityInput} min={1} max={20} />
      <NumberListBuilder label="Claves secundarias" value={keysInput} onChange={setKeysInput} integersOnly maxItems={capacity || Number(capacityInput)} onCreate={() => { setCapacity(Number(capacityInput)); setKeys([]); setSearchedTarget(null) }} onInsert={(_, next) => { setKeys(next); setSearchedTarget(null) }} help="Cada clave crea un registro; las repetidas comparten una entrada del índice." />
      <label>Clave buscada<input type="number" value={targetInput} onChange={(event) => setTargetInput(event.target.value)} /></label>
      <button className="primary-button" type="button" disabled={!targetInput || keys.length === 0} onClick={() => setSearchedTarget(Number(targetInput))}>Buscar referencias</button>
    </section>
    {capacity > 0 && <SecondaryIndexVisualizer structure={structure} target={searchedTarget} />}
    {searchedTarget !== null && <p className={`secondary-result ${matches.length ? 'is-found' : ''}`}>{matches.length ? `La clave ${searchedTarget} referencia: ${matches.map((id) => `R${id}`).join(', ')}.` : `No existen registros con la clave ${searchedTarget}.`}</p>}
  </PageContainer></AppLayout>
}
