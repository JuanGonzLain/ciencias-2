// Implementa funciones hash, inserción y sondeo para resolver colisiones.
import type {
  CollisionStrategy,
  HashFunctionName,
  HashMapConfiguration,
  HashMapStep,
} from './hashMap.types'

/** Mantiene el índice dentro de [0, bucketCount), incluso con claves negativas. */
function normalizeIndex(index: number, bucketCount: number) {
  return ((index % bucketCount) + bucketCount) % bucketCount
}

export function calculateHash(
  value: number,
  bucketCount: number,
  hashFunction: HashFunctionName,
) {
  const integerValue = Math.trunc(value)
  const digits = Math.abs(integerValue).toString()
  const groupSize = Math.max(1, (bucketCount - 1).toString().length)

  if (hashFunction === 'truncate') {
    // Truncamiento: toma los últimos dígitos necesarios para formar el índice.
    const truncatedDigits = digits.slice(-groupSize)
    return normalizeIndex(Number(truncatedDigits), bucketCount)
  }

  if (hashFunction === 'folding') {
    // Plegamiento: divide la clave en grupos y suma todos los fragmentos.
    const groups = digits.match(new RegExp(`.{1,${groupSize}}`, 'g')) ?? []
    const foldedValue = groups.reduce((sum, group) => sum + Number(group), 0)
    return normalizeIndex(foldedValue, bucketCount)
  }

  if (hashFunction === 'mid-square') {
    // Cuadrado medio: eleva la clave al cuadrado y extrae sus dígitos centrales.
    const squaredDigits = (Math.abs(integerValue) ** 2).toString()
    const middleStart = Math.max(
      0,
      Math.floor((squaredDigits.length - groupSize) / 2),
    )
    const middleDigits = squaredDigits.slice(
      middleStart,
      middleStart + groupSize,
    )

    return normalizeIndex(Number(middleDigits), bucketCount)
  }

  return normalizeIndex(integerValue, bucketCount)
}

function cloneBuckets(buckets: number[][]) {
  return buckets.map((bucket) => [...bucket])
}

function probeIndex(
  hashIndex: number,
  attempt: number,
  bucketCount: number,
  strategy: CollisionStrategy,
) {
  // SONDEO CUADRÁTICO: h(k, i) = (h(k) + i²) mod m
  if (strategy === 'quadratic-probing') {
    return normalizeIndex(hashIndex + attempt ** 2, bucketCount)
  }

  // SONDEO LINEAL: h(k, i) = (h(k) + i) mod m
  const offset = attempt
  return normalizeIndex(hashIndex + offset, bucketCount)
}

/**
 * Inserta todos los valores y guarda una instantánea después de cada acción.
 * Cada bucket es un arreglo: en encadenamiento puede tener varios valores;
 * en direccionamiento abierto tendrá cero o uno.
 */
export function createHashMapSteps({
  values,
  bucketCount,
  hashFunction,
  collisionStrategy,
}: HashMapConfiguration): HashMapStep[] {
  const buckets = Array.from({ length: bucketCount }, () => [] as number[])
  const steps: HashMapStep[] = [
    {
      buckets: cloneBuckets(buckets),
      currentValue: null,
      hashIndex: null,
      resolvedIndex: null,
      probedIndices: [],
      status: 'ready',
      message: `Tabla preparada con ${bucketCount} buckets.`,
    },
  ]

  for (const value of values) {
    const hashIndex = calculateHash(value, bucketCount, hashFunction)

    steps.push({
      buckets: cloneBuckets(buckets),
      currentValue: value,
      hashIndex,
      resolvedIndex: null,
      probedIndices: [hashIndex],
      status: 'hashing',
      message: `La función hash asigna ${value} inicialmente al bucket ${hashIndex}.`,
    })

    if (
      collisionStrategy === 'chaining' ||
      collisionStrategy === 'nested-arrays'
    ) {
      const hadCollision = buckets[hashIndex].length > 0

      /*
       * ENCADENAMIENTO:
       * cada valor colisionado se agrega al final de una cadena asociada
       * al bucket. En la visualización, los nodos se conectan con flechas.
       *
       * ARREGLOS ANIDADOS:
       * el bucket contiene un arreglo interno y los valores colisionados
       * se almacenan como elementos de ese mismo arreglo.
       *
       * En JavaScript ambas estructuras pueden representarse con number[][];
       * la diferencia es conceptual y se refleja en el mensaje y el dibujo.
       */
      buckets[hashIndex].push(value)

      const collisionMessage =
        collisionStrategy === 'chaining'
          ? `Colisión en ${hashIndex}: ${value} se enlazó al final de la cadena.`
          : `Colisión en ${hashIndex}: ${value} se añadió al arreglo interno del bucket.`

      steps.push({
        buckets: cloneBuckets(buckets),
        currentValue: value,
        hashIndex,
        resolvedIndex: hashIndex,
        probedIndices: [hashIndex],
        status: 'inserted',
        message: hadCollision
          ? collisionMessage
          : `${value} se insertó en el bucket ${hashIndex}.`,
      })

      continue
    }

    /*
     * DIRECCIONAMIENTO ABIERTO:
     * el valor no se queda en el bucket ocupado. Se genera una secuencia de
     * posiciones alternativas mediante sondeo lineal o sondeo cuadrático.
     */
    const probedIndices: number[] = []
    let resolvedIndex: number | null = null

    for (let attempt = 0; attempt < bucketCount; attempt += 1) {
      // probeIndex aplica aquí la fórmula lineal o cuadrática seleccionada.
      const candidateIndex = probeIndex(
        hashIndex,
        attempt,
        bucketCount,
        collisionStrategy,
      )

      // El sondeo cuadrático puede repetir posiciones; no las mostramos dos veces.
      if (!probedIndices.includes(candidateIndex)) {
        probedIndices.push(candidateIndex)
      }

      if (buckets[candidateIndex].length === 0) {
        // La primera posición libre termina la búsqueda de un lugar alternativo.
        resolvedIndex = candidateIndex
        break
      }
    }

    if (resolvedIndex === null) {
      const failureReason =
        collisionStrategy === 'quadratic-probing'
          ? 'la secuencia cuadrática no alcanzó una posición libre'
          : 'la tabla no tiene una posición libre'

      steps.push({
        buckets: cloneBuckets(buckets),
        currentValue: value,
        hashIndex,
        resolvedIndex: null,
        probedIndices,
        status: 'full',
        message: `No fue posible insertar ${value}: ${failureReason}.`,
      })
      continue
    }

    buckets[resolvedIndex].push(value)
    const collision = resolvedIndex !== hashIndex

    steps.push({
      buckets: cloneBuckets(buckets),
      currentValue: value,
      hashIndex,
      resolvedIndex,
      probedIndices,
      status: 'inserted',
      message: collision
        ? `Colisión en ${hashIndex}. Después del sondeo, ${value} se insertó en ${resolvedIndex}.`
        : `${value} se insertó directamente en el bucket ${resolvedIndex}.`,
    })
  }

  return steps
}

export type HashMapAction = 'insert' | 'search' | 'delete'

interface HashMapActionConfiguration extends HashMapConfiguration {
  action: HashMapAction
  target: number
}

function findValueBucket(buckets: number[][], target: number, hashIndex: number) {
  for (let index = 0; index < buckets.length; index += 1) {
    const bucketIndex = (hashIndex + index) % buckets.length

    if (buckets[bucketIndex].includes(target)) return bucketIndex
  }

  return null
}

/** Ejecuta una acción individual sobre la tabla ya creada. */
export function createHashMapActionSteps({
  values,
  bucketCount,
  hashFunction,
  collisionStrategy,
  action,
  target,
}: HashMapActionConfiguration) {
  const hashIndex = calculateHash(target, bucketCount, hashFunction)
  const existingSteps = createHashMapSteps({
    values,
    bucketCount,
    hashFunction,
    collisionStrategy,
  })
  const currentBuckets = existingSteps.at(-1)?.buckets ?? []
  const foundIndex = findValueBucket(currentBuckets, target, hashIndex)

  if (action === 'insert') {
    if (foundIndex !== null) {
      return {
        steps: [...existingSteps, {
          buckets: currentBuckets,
          currentValue: target,
          hashIndex,
          resolvedIndex: foundIndex,
          probedIndices: [foundIndex],
          status: 'searched' as const,
          message: `${target} ya existe en el bucket ${foundIndex}.`,
        }],
        nextValues: values,
      }
    }

    const insertionSteps = createHashMapSteps({
      values: [...values, target],
      bucketCount,
      hashFunction,
      collisionStrategy,
    })

    const insertionResult = insertionSteps.at(-1)
    const wasInserted = insertionResult?.status === 'inserted'

    return {
      steps: insertionSteps,
      nextValues: wasInserted ? [...values, target] : values,
    }
  }

  const nextBuckets = currentBuckets.map((bucket) => [...bucket])
  if (action === 'delete' && foundIndex !== null) {
    nextBuckets[foundIndex] = nextBuckets[foundIndex].filter((value) => value !== target)
  }

  const status: HashMapStep['status'] = foundIndex === null
    ? 'not-found'
    : action === 'delete'
      ? 'deleted'
      : 'searched'
  const message = foundIndex === null
    ? `${target} no se encuentra en la tabla.`
    : action === 'delete'
      ? `${target} se eliminó del bucket ${foundIndex}.`
      : `${target} se encuentra en el bucket ${foundIndex}.`

  return {
    steps: [...existingSteps, {
      buckets: nextBuckets,
      currentValue: target,
      hashIndex,
      resolvedIndex: foundIndex,
      probedIndices: foundIndex === null ? [hashIndex] : [foundIndex],
      status,
      message,
    }],
    nextValues: action === 'delete' && foundIndex !== null
      ? values.filter((value) => value !== target)
      : values,
  }
}

export function parseBucketCount(rawValue: string) {
  const bucketCount = Number(rawValue)

  if (!Number.isInteger(bucketCount) || bucketCount < 2 || bucketCount > 20) {
    throw new Error('La cantidad de buckets debe ser un entero entre 2 y 20.')
  }

  return bucketCount
}

function isPrime(value: number) {
  if (value < 2) return false
  for (let divisor = 2; divisor * divisor <= value; divisor += 1) {
    if (value % divisor === 0) return false
  }
  return true
}

export function parsePrimeBucketCount(rawValue: string) {
  const bucketCount = Number(rawValue)

  if (!Number.isInteger(bucketCount) || bucketCount < 2 || bucketCount > 31 || !isPrime(bucketCount)) {
    throw new Error('El tamaño M debe ser un número primo entre 2 y 31.')
  }

  return bucketCount
}
