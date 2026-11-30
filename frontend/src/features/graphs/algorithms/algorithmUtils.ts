// Utilidades compartidas para recorrer grafos y trabajar con sus componentes.
export class DisjointSet {
  private readonly parent = new Map<number, number>()
  private readonly rank = new Map<number, number>()

  constructor(ids: number[]) {
    for (const id of ids) {
      this.parent.set(id, id)
      this.rank.set(id, 0)
    }
  }

  find(id: number): number {
    const parent = this.parent.get(id)
    if (parent === undefined) return id
    if (parent === id) return id
    const root = this.find(parent)
    this.parent.set(id, root)
    return root
  }

  union(left: number, right: number): boolean {
    let leftRoot = this.find(left)
    let rightRoot = this.find(right)
    if (leftRoot === rightRoot) return false

    const leftRank = this.rank.get(leftRoot) ?? 0
    const rightRank = this.rank.get(rightRoot) ?? 0
    if (leftRank < rightRank) [leftRoot, rightRoot] = [rightRoot, leftRoot]
    this.parent.set(rightRoot, leftRoot)
    if (leftRank === rightRank) this.rank.set(leftRoot, leftRank + 1)
    return true
  }

  componentCount(): number {
    return new Set([...this.parent.keys()].map((id) => this.find(id))).size
  }
}
