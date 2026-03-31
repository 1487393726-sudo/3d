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

function analyzeFloorPlanImage(): FloorPlanData {
  const walls: WallData[] = [
    { start: [0, 0], end: [8, 0] },
    { start: [8, 0], end: [8, 6] },
    { start: [8, 6], end: [0, 6] },
    { start: [0, 6], end: [0, 0] },
    { start: [0, 3], end: [4, 3] },
    { start: [4, 3], end: [4, 6] },
    { start: [4, 0], end: [4, 3] },
    { start: [5, 3], end: [8, 3] },
  ]

  const doors: DoorData[] = [
    { wallIndex: 4, position: [2, 3], width: 0.9, doorType: 'single' },
    { wallIndex: 7, position: [6.5, 3], width: 0.9, doorType: 'single' },
  ]

  const windows: WindowData[] = [
    { wallIndex: 0, position: [2, 0], width: 1.5 },
    { wallIndex: 0, position: [6, 0], width: 1.5 },
    { wallIndex: 2, position: [2, 6], width: 1.5 },
    { wallIndex: 2, position: [6, 6], width: 1.5 },
  ]

  return { walls, doors, windows }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { image } = body

    if (!image || typeof image !== 'string') {
      return NextResponse.json({ message: 'Image data is required' }, { status: 400 })
    }

    const floorPlan = analyzeFloorPlanImage()

    return NextResponse.json({ floorPlan })
  } catch (error) {
    console.error('Error analyzing floor plan image:', error)
    return NextResponse.json({ message: 'Failed to analyze floor plan image' }, { status: 500 })
  }
}
