'use client'

import { sceneRegistry } from '@pascal-app/core'
import { useViewer } from '@pascal-app/viewer'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import { MathUtils, type Mesh, MeshBasicMaterial } from 'three'
import { useGridEvents } from '../../hooks/use-grid-events'
import { EDITOR_LAYER } from '../../lib/constants'

export const Grid = ({
  cellSize = 0.5,
  cellColor = '#888888',
  sectionSize = 1,
  sectionColor = '#000000',
  fadeDistance = 100,
}: {
  cellSize?: number
  cellColor?: string
  sectionSize?: number
  sectionColor?: string
  fadeDistance?: number
}) => {
  const theme = useViewer((state) => state.theme)

  // Use slightly lighter colors for dark mode grid
  const effectiveCellColor = theme === 'dark' ? '#555566' : cellColor
  const effectiveSectionColor = theme === 'dark' ? '#666677' : sectionColor

  // Create a simple grid material
  const material = useRef(
    new MeshBasicMaterial({
      color: effectiveCellColor,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  )

  const gridRef = useRef<Mesh>(null!)
  const [gridY, setGridY] = useState(0)

  // Use custom raycasting for grid events
  useGridEvents(gridY)

  // Update color when theme changes
  useEffect(() => {
    material.current.color.set(effectiveCellColor)
  }, [effectiveCellColor])

  useFrame((_, delta) => {
    const currentLevelId = useViewer.getState().selection.levelId
    let targetY = 0
    if (currentLevelId) {
      const levelMesh = sceneRegistry.nodes.get(currentLevelId)
      if (levelMesh) {
        targetY = levelMesh.position.y
      }
    }
    const newY = MathUtils.lerp(gridRef.current.position.y, targetY, 12 * delta)
    gridRef.current.position.y = newY
    setGridY(newY)
  })

  const showGrid = useViewer((state) => state.showGrid)

  return (
    <mesh
      layers={EDITOR_LAYER}
      material={material.current}
      ref={gridRef}
      rotation-x={-Math.PI / 2}
      visible={showGrid}
      dispose={null}
    >
      <planeGeometry args={[fadeDistance * 2, fadeDistance * 2]} />
    </mesh>
  )
}
