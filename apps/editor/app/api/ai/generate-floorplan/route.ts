import { type NextRequest, NextResponse } from 'next/server'

interface WallData {
  start: [number, number]
  end: [number, number]
  thickness?: number
  height?: number
}

interface DoorData {
  wallIndex: number
  position: [number, number]
  width: number
  doorType?: 'single' | 'double' | 'sliding'
}

interface WindowData {
  wallIndex: number
  position: [number, number]
  width: number
}

interface FloorPlanData {
  walls: WallData[]
  doors: DoorData[]
  windows: WindowData[]
}

function parsePromptToFloorPlan(prompt: string): FloorPlanData {
  const lowerPrompt = prompt.toLowerCase()

  const rooms: Array<{ name: string; width: number; depth: number }> = []

  const bedroomMatch = lowerPrompt.match(/(\d+)\s*bedroom/i)
  const bedroomCount = bedroomMatch ? parseInt(bedroomMatch[1], 10) : 1

  for (let i = 0; i < bedroomCount; i++) {
    rooms.push({ name: `bedroom${i + 1}`, width: 4, depth: 3.5 })
  }

  if (lowerPrompt.includes('kitchen') || lowerPrompt.includes('open kitchen')) {
    rooms.push({ name: 'kitchen', width: 3, depth: 4 })
  }

  if (lowerPrompt.includes('living') || lowerPrompt.includes('living room')) {
    rooms.push({ name: 'living', width: 5, depth: 4 })
  }

  if (lowerPrompt.includes('bathroom')) {
    rooms.push({ name: 'bathroom', width: 2.5, depth: 2 })
  }

  if (rooms.length === 0) {
    rooms.push({ name: 'living', width: 5, depth: 4 })
  }

  const walls: WallData[] = []
  const doors: DoorData[] = []
  const windows: WindowData[] = []

  let wallIndex = 0
  const roomPositions: Array<{ x: number; z: number; width: number; depth: number }> = []

  for (let i = 0; i < rooms.length; i++) {
    const room = rooms[i]
    const row = Math.floor(i / 2)
    const col = i % 2
    const x = col * 6
    const z = row * 5

    roomPositions.push({ x, z, width: room.width, depth: room.depth })

    walls.push({ start: [x, z], end: [x + room.width, z] })
    walls.push({ start: [x + room.width, z], end: [x + room.width, z + room.depth] })
    walls.push({ start: [x + room.width, z + room.depth], end: [x, z + room.depth] })
    walls.push({ start: [x, z + room.depth], end: [x, z] })

    if (i > 0) {
      doors.push({
        wallIndex: wallIndex + 3,
        position: [x + 1, z + room.depth],
        width: 0.9,
        doorType: 'single',
      })
    }

    const windowCount = Math.floor(room.width / 2)
    for (let w = 0; w < windowCount; w++) {
      windows.push({
        wallIndex: wallIndex,
        position: [x + 1 + w * 2, z],
        width: 1.2,
      })
    }

    wallIndex += 4
  }

  return { walls, doors, windows }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt } = body

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ message: 'Prompt is required' }, { status: 400 })
    }

    const floorPlan = parsePromptToFloorPlan(prompt)

    return NextResponse.json({ floorPlan })
  } catch (error) {
    console.error('Error generating floor plan:', error)
    return NextResponse.json({ message: 'Failed to generate floor plan' }, { status: 500 })
  }
}
