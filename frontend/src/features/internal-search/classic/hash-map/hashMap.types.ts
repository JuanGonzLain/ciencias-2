// Define las funciones hash, estrategias de colisión y pasos de la tabla.
export type HashFunctionName = 'mod' | 'truncate' | 'folding' | 'mid-square'
export type CollisionStrategy =
  | 'chaining'
  | 'nested-arrays'
  | 'linear-probing'
  | 'quadratic-probing'
export type HashMapStepStatus =
  | 'ready'
  | 'hashing'
  | 'inserted'
  | 'searched'
  | 'deleted'
  | 'not-found'
  | 'full'

export interface HashMapConfiguration {
  values: number[]
  bucketCount: number
  hashFunction: HashFunctionName
  collisionStrategy: CollisionStrategy
}

export interface HashMapStep {
  buckets: number[][]
  currentValue: number | null
  hashIndex: number | null
  resolvedIndex: number | null
  probedIndices: number[]
  status: HashMapStepStatus
  message: string
}
