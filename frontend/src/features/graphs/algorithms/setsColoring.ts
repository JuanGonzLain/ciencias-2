// Calcula conjuntos independientes, coloraciones y polinomios cromáticos.
import type { GraphInput, NodeResultStyle, ResultOverlay } from '../editor/graphTypes'

const MAX_EXACT_VERTEX_COUNT = 15
const MAX_POLYNOMIAL_VERTEX_COUNT = 10

interface SimpleGraph {
  ids: number[]
  adjacency: Set<number>[]
}

function createSimpleGraph(input: GraphInput): SimpleGraph {
  const ids = input.vertices.map(({ id }) => id)
  const indexById = new Map(ids.map((id, index) => [id, index]))
  const adjacency = ids.map(() => new Set<number>())
  for (const edge of input.edges) {
    const source = indexById.get(edge.source)
    const target = indexById.get(edge.target)
    if (source === undefined || target === undefined || source === target) continue
    adjacency[source].add(target)
    adjacency[target].add(source)
  }
  return { ids, adjacency }
}

function emptyResult(): ResultOverlay {
  return {
    nodeStyles: new Map(),
    edgeStyles: new Map(),
    summary: [],
  }
}

function exactLimitWarning(input: GraphInput, algorithm: string): ResultOverlay | null {
  if (input.vertices.length <= MAX_EXACT_VERTEX_COUNT) return null
  return {
    ...emptyResult(),
    summary: [`${algorithm} es exacto y está limitado a ${MAX_EXACT_VERTEX_COUNT} vértices; el grafo tiene ${input.vertices.length}.`],
  }
}

function polynomialLimitWarning(input: GraphInput): ResultOverlay | null {
  if (input.vertices.length <= MAX_POLYNOMIAL_VERTEX_COUNT) return null
  return {
    ...emptyResult(),
    summary: [`El polinomio cromático está limitado a ${MAX_POLYNOMIAL_VERTEX_COUNT} vértices para mantener el cálculo ágil; el grafo tiene ${input.vertices.length}.`],
  }
}

function setResult(
  vertices: number[],
  tag: string,
  summary: string[],
  colorIndex = 0,
): ResultOverlay {
  const nodeStyles = new Map<number, NodeResultStyle>()
  for (const id of vertices) nodeStyles.set(id, { colorIndex, tag })
  return { ...emptyResult(), nodeStyles, summary }
}

export function maximalIndependentSet(input: GraphInput): ResultOverlay {
  const { ids, adjacency } = createSimpleGraph(input)
  const selected: number[] = []
  for (let vertex = 0; vertex < ids.length; vertex += 1) {
    const hasSelectedNeighbor = [...adjacency[vertex]].some(
      (neighbor) => selected.includes(ids[neighbor]),
    )
    if (!hasSelectedNeighbor) {
      selected.push(ids[vertex])
    }
  }
  return setResult(
    selected,
    'I',
    [`Conjunto independiente maximal (algoritmo voraz): {${selected.join(', ')}}; tamaño ${selected.length}.`],
    2,
  )
}

export function maximumIndependentSet(input: GraphInput): ResultOverlay {
  const warning = exactLimitWarning(input, 'El conjunto independiente máximo')
  if (warning) return warning

  const { ids, adjacency } = createSimpleGraph(input)
  let bestMask = 0
  let bestSize = 0
  const subsetCount = 1 << ids.length
  for (let mask = 1; mask < subsetCount; mask += 1) {
    let size = 0
    let remaining = mask
    while (remaining > 0) {
      size += remaining & 1
      remaining >>>= 1
    }
    if (size <= bestSize) continue

    let independent = true
    for (let vertex = 0; vertex < ids.length && independent; vertex += 1) {
      if ((mask & (1 << vertex)) === 0) continue
      for (const neighbor of adjacency[vertex]) {
        if ((mask & (1 << neighbor)) !== 0) {
          independent = false
          break
        }
      }
    }
    if (independent) {
      bestMask = mask
      bestSize = size
    }
  }

  const selected = ids.filter((_, index) => (bestMask & (1 << index)) !== 0)
  return setResult(
    selected,
    'I',
    [
      `Conjunto independiente máximo: {${selected.join(', ')}}; α(G) = ${bestSize}.`,
      'Todo conjunto independiente máximo es maximal, pero un conjunto maximal no necesariamente es máximo.',
    ],
    2,
  )
}

function findColoring(adjacency: Set<number>[], colorLimit: number): number[] | null {
  const colors = Array(adjacency.length).fill(-1) as number[]

  function chooseVertex(): number {
    let chosen = -1
    let bestSaturation = -1
    let bestDegree = -1
    for (let vertex = 0; vertex < adjacency.length; vertex += 1) {
      if (colors[vertex] !== -1) continue
      const neighborColors = new Set<number>()
      for (const neighbor of adjacency[vertex]) {
        if (colors[neighbor] !== -1) neighborColors.add(colors[neighbor])
      }
      if (
        neighborColors.size > bestSaturation
        || (neighborColors.size === bestSaturation && adjacency[vertex].size > bestDegree)
      ) {
        chosen = vertex
        bestSaturation = neighborColors.size
        bestDegree = adjacency[vertex].size
      }
    }
    return chosen
  }

  function search(coloredCount: number, usedColors: number): boolean {
    if (coloredCount === adjacency.length) return true
    const vertex = chooseVertex()
    const forbidden = new Set<number>()
    for (const neighbor of adjacency[vertex]) {
      if (colors[neighbor] !== -1) forbidden.add(colors[neighbor])
    }

    for (let color = 0; color < Math.min(colorLimit, usedColors + 1); color += 1) {
      if (forbidden.has(color)) continue
      colors[vertex] = color
      if (search(coloredCount + 1, Math.max(usedColors, color + 1))) return true
      colors[vertex] = -1
    }
    return false
  }

  return search(0, 0) ? colors : null
}

export function exactColoring(input: GraphInput): ResultOverlay {
  const warning = exactLimitWarning(input, 'El número cromático exacto')
  if (warning) return warning

  const { ids, adjacency } = createSimpleGraph(input)
  let colors: number[] = []
  let chromaticNumber = 0
  if (ids.length > 0) {
    for (let limit = 1; limit <= ids.length; limit += 1) {
      const candidate = findColoring(adjacency, limit)
      if (!candidate) continue
      colors = candidate
      chromaticNumber = limit
      break
    }
  }

  const nodeStyles = new Map<number, { colorIndex: number; tag: string }>()
  const classes = new Map<number, number[]>()
  ids.forEach((id, index) => {
    const color = colors[index] ?? 0
    nodeStyles.set(id, { colorIndex: color, tag: `c=${color + 1}` })
    const colorClass = classes.get(color) ?? []
    colorClass.push(id)
    classes.set(color, colorClass)
  })
  return {
    ...emptyResult(),
    nodeStyles,
    summary: [
      `Coloración óptima: χ(G) = ${chromaticNumber}.`,
      ...[...classes].map(([color, vertices]) => `Color ${color + 1}: {${vertices.join(', ')}}.`),
    ],
    table: {
      headers: ['Color', 'Clase independiente'],
      rows: [...classes].map(([color, vertices]) => [color + 1, `{${vertices.join(', ')}}`]),
    },
  }
}

export function exactColoringSteps(input: GraphInput): ResultOverlay[] {
  const finalResult = exactColoring(input)
  if (input.vertices.length === 0 || input.vertices.length > MAX_EXACT_VERTEX_COUNT) {
    return [finalResult]
  }

  const { ids, adjacency } = createSimpleGraph(input)
  const remaining = new Set(ids.map((_, index) => index))
  const colored = new Set<number>()
  const nodeStyles = new Map<number, NodeResultStyle>()
  const steps: ResultOverlay[] = []

  while (remaining.size > 0) {
    let selected = -1
    let bestSaturation = -1
    let bestDegree = -1
    for (const vertex of remaining) {
      const neighborColors = new Set<number>()
      for (const neighbor of adjacency[vertex]) {
        if (!colored.has(neighbor)) continue
        const color = finalResult.nodeStyles.get(ids[neighbor])?.colorIndex
        if (color !== undefined) neighborColors.add(color)
      }
      if (
        neighborColors.size > bestSaturation
        || (neighborColors.size === bestSaturation && adjacency[vertex].size > bestDegree)
      ) {
        selected = vertex
        bestSaturation = neighborColors.size
        bestDegree = adjacency[vertex].size
      }
    }

    if (selected === -1) break
    const vertexId = ids[selected]
    const style = finalResult.nodeStyles.get(vertexId)
    if (style) nodeStyles.set(vertexId, style)
    colored.add(selected)
    remaining.delete(selected)
    steps.push({
      nodeStyles: new Map(nodeStyles),
      edgeStyles: new Map(),
      summary: [`Paso ${steps.length + 1} de ${ids.length}: vértice ${vertexId} coloreado con el color ${(style?.colorIndex ?? 0) + 1}.`],
    })
  }

  steps[steps.length - 1].summary.push(...finalResult.summary)
  steps[steps.length - 1].table = finalResult.table
  return steps
}

function countBits(mask: number): number {
  let count = 0
  let remaining = mask
  while (remaining > 0) {
    count += remaining & 1
    remaining >>>= 1
  }
  return count
}

export function minimumDominatingSet(input: GraphInput): ResultOverlay {
  const warning = exactLimitWarning(input, 'El conjunto dominante mínimo')
  if (warning) return warning

  const { ids, adjacency } = createSimpleGraph(input)
  const closedNeighborhoods = adjacency.map((neighbors, index) => {
    let mask = 1 << index
    for (const neighbor of neighbors) mask |= 1 << neighbor
    return mask
  })
  const fullMask = (1 << ids.length) - 1
  let bestMask = fullMask
  let bestSize = ids.length

  for (let mask = 0; mask <= fullMask; mask += 1) {
    const size = countBits(mask)
    if (size >= bestSize) continue
    let dominated = 0
    for (let vertex = 0; vertex < ids.length; vertex += 1) {
      if ((mask & (1 << vertex)) !== 0) dominated |= closedNeighborhoods[vertex]
    }
    if (dominated === fullMask) {
      bestMask = mask
      bestSize = size
    }
  }

  const selected = ids.filter((_, index) => (bestMask & (1 << index)) !== 0)
  return setResult(
    selected,
    'D',
    [`Conjunto dominante mínimo: {${selected.join(', ')}}; γ(G) = ${bestSize}.`],
    1,
  )
}

function toBitAdjacency(adjacency: Set<number>[]): number[] {
  return adjacency.map((neighbors) => {
    let mask = 0
    for (const neighbor of neighbors) mask |= 1 << neighbor
    return mask
  })
}

function formatPolynomial(coefficients: number[]): string {
  const terms: string[] = []
  for (let power = coefficients.length - 1; power >= 0; power -= 1) {
    const coefficient = coefficients[power]
    if (coefficient === 0) continue
    const absolute = Math.abs(coefficient)
    const variable = power === 0 ? '' : power === 1 ? 'x' : `x^${power}`
    const magnitude = variable && absolute === 1 ? variable : `${absolute}${variable}`
    if (terms.length === 0) {
      terms.push(coefficient < 0 ? `-${magnitude}` : magnitude)
    } else {
      terms.push(`${coefficient < 0 ? '−' : '+'} ${magnitude}`)
    }
  }
  return terms.length > 0 ? terms.join(' ') : '0'
}

export function chromaticPolynomial(input: GraphInput): ResultOverlay {
  const warning = polynomialLimitWarning(input)
  if (warning) return warning

  const { ids, adjacency } = createSimpleGraph(input)
  const bitAdjacency = toBitAdjacency(adjacency)
  const fallingFactorials: number[][] = [[1]]
  for (let colorCount = 1; colorCount <= ids.length; colorCount += 1) {
    const previous = fallingFactorials[colorCount - 1]
    const current = Array(colorCount + 1).fill(0) as number[]
    for (let power = 0; power < previous.length; power += 1) {
      current[power] -= (colorCount - 1) * previous[power]
      current[power + 1] += previous[power]
    }
    fallingFactorials.push(current)
  }

  const coefficients = Array(ids.length + 1).fill(0) as number[]
  const classMasks: number[] = []
  function enumeratePartitions(vertex: number) {
    if (vertex === ids.length) {
      for (let power = 0; power < fallingFactorials[classMasks.length].length; power += 1) {
        coefficients[power] += fallingFactorials[classMasks.length][power]
      }
      return
    }

    for (let colorClass = 0; colorClass < classMasks.length; colorClass += 1) {
      if ((bitAdjacency[vertex] & classMasks[colorClass]) !== 0) continue
      classMasks[colorClass] |= 1 << vertex
      enumeratePartitions(vertex + 1)
      classMasks[colorClass] ^= 1 << vertex
    }
    classMasks.push(1 << vertex)
    enumeratePartitions(vertex + 1)
    classMasks.pop()
  }
  enumeratePartitions(0)

  const polynomial = formatPolynomial(coefficients)
  return {
    ...emptyResult(),
    summary: [`Polinomio cromático: P_G(x) = ${polynomial}.`],
    table: {
      headers: ['Potencia de x', 'Coeficiente'],
      rows: coefficients
        .map((coefficient, power) => [power, coefficient] as const)
        .filter(([, coefficient]) => coefficient !== 0)
        .reverse()
        .map(([power, coefficient]) => [`x^${power}`, coefficient]),
    },
  }
}
