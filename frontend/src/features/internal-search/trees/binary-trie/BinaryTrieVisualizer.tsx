// HTML y vista recursiva de los niveles y nodos del trie binario.
import type {
  BinaryTrieNode,
  BinaryTrieSearchStep,
} from './binaryTrie.types'

function BinaryTrieNodeView({
  node,
  step,
}: {
  node: BinaryTrieNode
  step: BinaryTrieSearchStep
}) {
  const active = step.activeNodeId === node.id
  const visited = step.visitedNodeIds.includes(node.id)

  return (
    <div className="binary-trie-node-wrapper">
      <span
        className={`binary-trie-node${visited ? ' binary-trie-node--visited' : ''}${active ? ' binary-trie-node--active' : ''}`}
      >
        <strong>{node.bit ?? 'R'}</strong>
        {node.storedValue !== null && <small>{node.storedValue}</small>}
      </span>

      {(node.zero || node.one) && (
        <ul>
          {node.zero && (
            <li>
              <span className="binary-branch-label">0</span>
              <BinaryTrieNodeView node={node.zero} step={step} />
            </li>
          )}
          {node.one && (
            <li>
              <span className="binary-branch-label">1</span>
              <BinaryTrieNodeView node={node.one} step={step} />
            </li>
          )}
        </ul>
      )}
    </div>
  )
}

export function BinaryTrieVisualizer({
  root,
  step,
}: {
  root: BinaryTrieNode
  step: BinaryTrieSearchStep
}) {
  return (
    <section className="binary-trie-visualizer" aria-live="polite">
      <div className="binary-trie-scroll">
        <BinaryTrieNodeView node={root} step={step} />
      </div>
      <p className={`tree-message tree-message--${step.status}`}>
        {step.message}
      </p>
    </section>
  )
}
