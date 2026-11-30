// Define la estructura de los niveles y los pasos de la búsqueda multinivel.
export interface MultilevelStructure {
  blocks: number[][]
  levels: number[][]
}

export interface MultilevelConfiguration {
  blockSize: number
  fanOut: number
}
