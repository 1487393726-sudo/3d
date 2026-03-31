import {
  type DoorNode,
  DoorNode as DoorSchema,
  useScene,
  type WallNode,
  WallNode as WallSchema,
  type WindowNode,
  WindowNode as WindowSchema,
} from '@pascal-app/core'
import { useViewer } from '@pascal-app/viewer'
import type { FloorPlanData } from './ai-service'

export async function importFloorPlanToScene(floorPlan: FloorPlanData): Promise<{
  walls: WallNode[]
  doors: DoorNode[]
  windows: WindowNode[]
}> {
  const currentLevelId = useViewer.getState().selection.levelId
  const { createNode, nodes } = useScene.getState()

  if (!currentLevelId) {
    throw new Error('No level selected')
  }

  const walls: WallNode[] = []
  const doors: DoorNode[] = []
  const windows: WindowNode[] = []

  const wallCount = Object.values(nodes).filter((n) => n.type === 'wall').length
  const doorCount = Object.values(nodes).filter((n) => n.type === 'door').length
  const windowCount = Object.values(nodes).filter((n) => n.type === 'window').length

  for (let i = 0; i < floorPlan.walls.length; i++) {
    const wallData = floorPlan.walls[i]
    if (!wallData) continue
    const wall = WallSchema.parse({
      name: `AI Wall ${wallCount + i + 1}`,
      start: wallData.start,
      end: wallData.end,
      thickness: wallData.thickness ?? 0.15,
      height: wallData.height ?? 2.5,
    })
    createNode(wall, currentLevelId)
    walls.push(wall)
  }

  for (let i = 0; i < floorPlan.doors.length; i++) {
    const doorData = floorPlan.doors[i]
    if (!doorData) continue
    const wallIndex = doorData.wallIndex
    if (wallIndex < 0 || wallIndex >= walls.length) continue

    const wall = walls[wallIndex]
    if (!wall) continue
    const door = DoorSchema.parse({
      name: `AI Door ${doorCount + i + 1}`,
      position: doorData.position,
      width: doorData.width ?? 0.9,
      doorType: doorData.doorType ?? 'single',
      parentId: wall.id,
    })
    createNode(door, wall.id)
    doors.push(door)
  }

  for (let i = 0; i < floorPlan.windows.length; i++) {
    const windowData = floorPlan.windows[i]
    if (!windowData) continue
    const wallIndex = windowData.wallIndex
    if (wallIndex < 0 || wallIndex >= walls.length) continue

    const wall = walls[wallIndex]
    if (!wall) continue
    const windowNode = WindowSchema.parse({
      name: `AI Window ${windowCount + i + 1}`,
      position: windowData.position,
      width: windowData.width ?? 1.2,
      parentId: wall.id,
    })
    createNode(windowNode, wall.id)
    windows.push(windowNode)
  }

  return { walls, doors, windows }
}
