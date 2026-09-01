export interface MultilevelStructure {
  blocks: number[][]
  levels: number[][]
}

export interface MultilevelConfiguration {
  blockSize: number
  fanOut: number
}
