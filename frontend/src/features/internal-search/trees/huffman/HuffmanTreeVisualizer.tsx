import type { HuffmanNode } from './huffman.types'

function HuffmanNodeView({
  node,
  activeNodeIds,
}: {
  node: HuffmanNode
  activeNodeIds: string[]
}) {
  const active = activeNodeIds.includes(node.id)

  return (
    <div className="huffman-tree-node">
      <span className={`huffman-node${active ? ' huffman-node--active' : ''}`}>
        <strong>{node.character === ' ' ? '␠' : node.character ?? 'Σ'}</strong>
        <small>{node.frequency}</small>
      </span>
      {(node.left || node.right) && (
        <ul>
          {node.left && <li><b>0</b><HuffmanNodeView node={node.left} activeNodeIds={activeNodeIds} /></li>}
          {node.right && <li><b>1</b><HuffmanNodeView node={node.right} activeNodeIds={activeNodeIds} /></li>}
        </ul>
      )}
    </div>
  )
}

export function HuffmanTreeVisualizer({ root, activeNodeIds }: { root: HuffmanNode; activeNodeIds: string[] }) {
  return <div className="huffman-tree-scroll"><div className="huffman-tree"><HuffmanNodeView node={root} activeNodeIds={activeNodeIds} /></div></div>
}
