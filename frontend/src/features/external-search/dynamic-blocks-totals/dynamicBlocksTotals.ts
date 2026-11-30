// Construye y recorre un índice de bloques dinámicos con totales acumulados.
import type { TotalsConfiguration, TotalsIndexEntry, TotalsLeaf, TotalsStep } from './dynamicBlocksTotals.types'

function hash(value: number, bucketCount: number) {
  return ((value % bucketCount) + bucketCount) % bucketCount
}

function cloneLeaves(leaves: TotalsLeaf[]) {
  return leaves.map((leaf) => ({ ...leaf, values: [...leaf.values] }))
}

function snapshot(indexEntries: TotalsIndexEntry[], leaves: TotalsLeaf[], currentValue: number | null, hashIndex: number | null, activeLeafId: string | null, activeValuePosition: number | null, columns: number, rows: number, expansionPercentage: number, activeOccupancy: number | null, status: TotalsStep['status'], message: string): TotalsStep {
  return { indexEntries: [...indexEntries], leaves: cloneLeaves(leaves), currentValue, hashIndex, activeLeafId, activeValuePosition, columns, rows, expansionPercentage, activeOccupancy, status, message }
}

function validate(configuration: TotalsConfiguration) {
  if (!Number.isInteger(configuration.columns) || configuration.columns < 2 || configuration.columns > 12) throw new Error('El número de columnas n debe ser un entero entre 2 y 12.')
  if (!Number.isInteger(configuration.rows) || configuration.rows < 1 || configuration.rows > 12) throw new Error('El número de filas r debe ser un entero entre 1 y 12.')
  if (!Number.isInteger(configuration.expansionPercentage) || configuration.expansionPercentage < 1 || configuration.expansionPercentage > 100) throw new Error('El porcentaje de expansión debe estar entre 1 y 100.')
  if (configuration.values.some((value) => !Number.isInteger(value)) || (configuration.target !== null && !Number.isInteger(configuration.target))) throw new Error('Las claves deben ser números enteros.')
}

function createStructure(bucketCount: number): { indexEntries: TotalsIndexEntry[]; leaves: TotalsLeaf[] } {
  const leaves = Array.from({ length: bucketCount }, (_, bucket) => ({ id: `leaf-${bucket}`, bucket, values: [] }))
  return { indexEntries: leaves.map((leaf) => ({ bucket: leaf.bucket, leafId: leaf.id })), leaves }
}

function redistribute(values: number[], columns: number) {
  const structure = createStructure(columns)
  values.forEach((value) => structure.leaves[hash(value, columns)].values.push(value))
  return structure
}

export function createTotalsInsertionSteps({ step, value }: { step: TotalsStep; value: number }) {
  if (!Number.isInteger(value)) throw new Error('La clave debe ser un número entero.')
  let columns = step.columns
  const rows = step.rows
  let indexEntries = [...step.indexEntries]
  let leaves = cloneLeaves(step.leaves)
  const steps: TotalsStep[] = []
  const hashIndex = hash(value, columns)
  const leafId = indexEntries[hashIndex].leafId
  const leaf = leaves.find((candidate) => candidate.id === leafId)!

  steps.push(snapshot(indexEntries, leaves, value, hashIndex, null, null, columns, rows, step.expansionPercentage, null, 'hashing', `Solo se calcula la nueva clave: H(${value}) = ${value} mod n (${columns}) = ${hashIndex}.`))
  steps.push(snapshot(indexEntries, leaves, value, hashIndex, null, null, columns, rows, step.expansionPercentage, null, 'index-loaded', `La estructura existente permanece intacta; el índice dirige a ${leafId}.`))
  steps.push(snapshot(indexEntries, leaves, value, hashIndex, leafId, null, columns, rows, step.expansionPercentage, (leaf.values.length / rows) * 100, 'leaf-loaded', `Se carga ${leafId} sin recalcular las claves anteriores.`))
  leaf.values.push(value)
  const occupiedCells = leaves.reduce((total, candidate) => total + candidate.values.length, 0)
  const occupancy = (occupiedCells / (columns * rows)) * 100

  if (occupancy > step.expansionPercentage) {
    const previousColumns = columns
    columns = previousColumns * 2
    const redistributed = redistribute(leaves.flatMap((candidate) => candidate.values), columns)
    indexEntries = redistributed.indexEntries
    leaves = redistributed.leaves
    steps.push(snapshot(indexEntries, leaves, value, hash(value, columns), null, null, columns, rows, step.expansionPercentage, occupancy, 'expanded', `DO = ${occupiedCells}/${previousColumns} × ${rows} = ${occupancy.toFixed(0)}%, supera el ${step.expansionPercentage}%. Se expande n = ${previousColumns} × 2 = ${columns} y se recalculan todas las claves.`))
  } else {
    steps.push(snapshot(indexEntries, leaves, value, hashIndex, leafId, leaf.values.length - 1, columns, rows, step.expansionPercentage, occupancy, 'inserted', `${value} se insertó en ${leafId}; las claves anteriores conservaron sus posiciones.`))
  }

  return steps
}

export function createTotalsSteps(configuration: TotalsConfiguration): TotalsStep[] {
  validate(configuration)
  let columns = configuration.columns
  const rows = configuration.rows
  let { indexEntries, leaves } = createStructure(columns)
  const steps: TotalsStep[] = [snapshot(indexEntries, leaves, null, null, null, null, columns, rows, configuration.expansionPercentage, null, 'ready', `Se creó una matriz de ${columns} columnas × ${rows} filas. La expansión se activa sobre ${configuration.expansionPercentage}% de ocupación.`)]

  for (const value of configuration.values) {
    const hashIndex = hash(value, columns)
    const leafId = indexEntries[hashIndex].leafId
    steps.push(snapshot(indexEntries, leaves, value, hashIndex, null, null, columns, rows, configuration.expansionPercentage, null, 'hashing', `H(${value}) = ${value} mod n (${columns}) = ${hashIndex}.`))
    steps.push(snapshot(indexEntries, leaves, value, hashIndex, null, null, columns, rows, configuration.expansionPercentage, null, 'index-loaded', `Se carga el bloque índice raíz y se selecciona la columna ${hashIndex} → ${leafId}.`))
    const leaf = leaves.find((candidate) => candidate.id === leafId)!
    steps.push(snapshot(indexEntries, leaves, value, hashIndex, leafId, null, columns, rows, configuration.expansionPercentage, (leaf.values.length / rows) * 100, 'leaf-loaded', `Se carga ${leafId} en memoria RAM para evaluar sus registros.`))
    leaf.values.push(value)
    const occupiedCells = leaves.reduce((total, candidate) => total + candidate.values.length, 0)
    const occupancy = (occupiedCells / (columns * rows)) * 100
    if (occupancy > configuration.expansionPercentage) {
      const previousColumns = columns
      columns *= 2
      const redistributed = redistribute(leaves.flatMap((candidate) => candidate.values), columns)
      indexEntries = redistributed.indexEntries
      leaves = redistributed.leaves
      steps.push(snapshot(indexEntries, leaves, value, hash(value, columns), null, null, columns, rows, configuration.expansionPercentage, occupancy, 'expanded', `DO = ${occupiedCells}/${previousColumns} × ${rows} = ${occupancy.toFixed(0)}%, supera el ${configuration.expansionPercentage}%. Se expande n: ${previousColumns} → ${columns} y se recalcula H(k) = k mod ${columns}.`))
    } else {
      steps.push(snapshot(indexEntries, leaves, value, hashIndex, leafId, leaf.values.length - 1, columns, rows, configuration.expansionPercentage, occupancy, 'inserted', `${value} se insertó en ${leafId}; ocupación de la columna: ${occupancy.toFixed(0)}%.`))
    }
  }

  if (configuration.target === null) return steps

  const targetHash = hash(configuration.target, columns)
  const targetLeafId = indexEntries[targetHash].leafId
  steps.push(snapshot(indexEntries, leaves, configuration.target, targetHash, null, null, columns, rows, configuration.expansionPercentage, null, 'hashing', `H(${configuration.target}) = ${configuration.target} mod n (${columns}) = ${targetHash}.`))
  steps.push(snapshot(indexEntries, leaves, configuration.target, targetHash, null, null, columns, rows, configuration.expansionPercentage, null, 'index-loaded', `El índice raíz dirige la búsqueda hacia la columna ${targetHash}, ${targetLeafId}.`))
  const targetLeaf = leaves.find((leaf) => leaf.id === targetLeafId)!
  steps.push(snapshot(indexEntries, leaves, configuration.target, targetHash, targetLeafId, null, columns, rows, configuration.expansionPercentage, (targetLeaf.values.length / rows) * 100, 'leaf-loaded', `Se carga ${targetLeafId}; no existen bloques de desbordamiento que consultar.`))
  for (let position = 0; position < targetLeaf.values.length; position += 1) {
    steps.push(snapshot(indexEntries, leaves, configuration.target, targetHash, targetLeafId, position, columns, rows, configuration.expansionPercentage, (targetLeaf.values.length / rows) * 100, 'scanning', `Búsqueda interna: se compara ${configuration.target} con la clave ${targetLeaf.values[position]}.`))
    if (targetLeaf.values[position] === configuration.target) {
      steps.push(snapshot(indexEntries, leaves, configuration.target, targetHash, targetLeafId, position, columns, rows, configuration.expansionPercentage, (targetLeaf.values.length / rows) * 100, 'found', `Coincidencia positiva: ${configuration.target} está en ${targetLeafId}, posición ${position}.`))
      return steps
    }
  }
  steps.push(snapshot(indexEntries, leaves, configuration.target, targetHash, targetLeafId, null, columns, rows, configuration.expansionPercentage, (targetLeaf.values.length / rows) * 100, 'not-found', `${configuration.target} no está en el bloque hoja; la búsqueda termina sin consultar otros bloques.`))
  return steps
}

export function parseTotalsInteger(rawValue: string, label: string, min: number, max: number) {
  const value = Number(rawValue)
  if (!Number.isInteger(value) || value < min || value > max) throw new Error(`${label} debe ser un entero entre ${min} y ${max}.`)
  return value
}
