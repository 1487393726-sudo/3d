import { sceneRegistry, useScene, type WallNode } from '@pascal-app/core'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type Mesh, MeshStandardMaterial, Vector3 } from 'three'
import useViewer from '../../store/use-viewer'

const tmpVec = new Vector3()
const u = new Vector3()
const v = new Vector3()

// Use standard THREE materials to avoid TSL/R3F issues
const invisibleWallMaterial = new MeshStandardMaterial({
  transparent: true,
  opacity: 0.24,
  color: 'white',
  depthWrite: false,
  emissive: 'white',
})

const wallMaterial = new MeshStandardMaterial({
  color: 'white',
  roughness: 1,
  metalness: 0,
})

export const WallCutout = () => {
  const lastCameraPosition = useRef(new Vector3())
  const lastCameraTarget = useRef(new Vector3())
  const lastUpdateTime = useRef(0)
  const lastWallMode = useRef<string>(useViewer.getState().wallMode)
  const lastNumberOfWalls = useRef(0)

  useFrame(({ camera, clock }) => {
    const wallMode = useViewer.getState().wallMode
    const currentTime = clock.elapsedTime
    const currentCameraPosition = camera.position
    camera.getWorldDirection(tmpVec)
    tmpVec.add(currentCameraPosition)

    // Throttle: only update if camera moved significantly AND enough time passed
    const distanceMoved = currentCameraPosition.distanceTo(lastCameraPosition.current)
    const directionChanged = tmpVec.distanceTo(lastCameraTarget.current)
    const timeSinceUpdate = currentTime - lastUpdateTime.current

    // Update if moved > 0.5m OR direction changed > 0.3 AND at least 100ms passed
    if (
      ((distanceMoved > 0.5 || directionChanged > 0.3) && timeSinceUpdate > 0.1) ||
      lastWallMode.current !== wallMode ||
      sceneRegistry.byType.wall.size !== lastNumberOfWalls.current
    ) {
      // Camera has moved, update cutout logic here

      // Update last known positions and time
      lastCameraPosition.current.copy(currentCameraPosition)
      lastCameraTarget.current.copy(tmpVec)
      lastUpdateTime.current = currentTime
      camera.getWorldDirection(u)

      const walls = sceneRegistry.byType.wall
      walls.forEach((wallId) => {
        const wallMesh = sceneRegistry.nodes.get(wallId)
        if (!wallMesh) return
        const wallNode = useScene.getState().nodes[wallId as WallNode['id']]
        if (!wallNode || wallNode.type !== 'wall') return
        let hideWall = wallNode.frontSide === 'interior' && wallNode.backSide === 'interior'

        if (wallMode === 'up') {
          hideWall = false
        } else if (wallMode === 'down') {
          hideWall = true
        } else {
          wallMesh.getWorldDirection(v)
          if (v.dot(u) < 0) {
            // Front side
            if (wallNode.frontSide === 'exterior' && wallNode.backSide !== 'exterior') {
              hideWall = true
            }
          } else if (wallNode.backSide === 'exterior' && wallNode.frontSide !== 'exterior') {
            // Back side
            hideWall = true
          }
        }
        ;(wallMesh as Mesh).material = hideWall ? invisibleWallMaterial : wallMaterial
      })
      lastWallMode.current = wallMode
      lastNumberOfWalls.current = sceneRegistry.byType.wall.size
    }
  })
  return null
}
