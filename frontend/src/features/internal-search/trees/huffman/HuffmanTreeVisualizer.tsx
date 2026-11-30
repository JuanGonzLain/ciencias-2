// Representa visualmente el árbol de Huffman y sus nodos activos.
import type { HuffmanNode } from './huffman.types'

// Renderiza un nodo y sus subárboles de forma recursiva.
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
      {/* HTML y vista de nodo: muestra el carácter, su frecuencia y el resaltado. */}
      <span className={`huffman-node${active ? ' huffman-node--active' : ''}`}>
        <strong>{node.character === ' ' ? '␠' : node.character ?? 'Σ'}</strong>
        <small>{node.frequency}</small>
      </span>
      {/* HTML y vista de ramas: muestra 0 para la izquierda y 1 para la derecha. */}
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
  // HTML y vista del lienzo: permite desplazar horizontalmente árboles grandes.
  return <div className="huffman-tree-scroll"><div className="huffman-tree"><HuffmanNodeView node={root} activeNodeIds={activeNodeIds} /></div></div>
}
