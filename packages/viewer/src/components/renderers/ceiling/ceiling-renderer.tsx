import { type CeilingNode, useRegistry } from '@pascal-app/core'
import { useRef } from 'react'
import { BackSide, FrontSide, type Mesh, MeshBasicMaterial } from 'three'
import { useNodeEvents } from '../../../hooks/use-node-events'
import { NodeRenderer } from '../node-renderer'

// Use standard THREE materials to avoid TSL/R3F issues
const ceilingTopMaterial = new MeshBasicMaterial({
  color: 0xb5_a7_8d,
  transparent: true,
  depthWrite: false,
  side: FrontSide,
  opacity: 0.6,
})

const ceilingBottomMaterial = new MeshBasicMaterial({
  color: 0x99_99_99,
  transparent: true,
  side: BackSide,
})

export const CeilingRenderer = ({ node }: { node: CeilingNode }) => {
  const ref = useRef<Mesh>(null!)

  useRegistry(node.id, 'ceiling', ref)
  const handlers = useNodeEvents(node, 'ceiling')

  return (
    <mesh dispose={null} material={ceilingBottomMaterial} ref={ref}>
      {/* CeilingSystem will replace this geometry in the next frame */}
      <boxGeometry args={[0, 0, 0]} />
      <mesh
        material={ceilingTopMaterial}
        name="ceiling-grid"
        {...handlers}
        scale={0}
        visible={false}
      >
        <boxGeometry args={[0, 0, 0]} />
      </mesh>
      {node.children.map((childId) => (
        <NodeRenderer key={childId} nodeId={childId} />
      ))}
    </mesh>
  )
}
