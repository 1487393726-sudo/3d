export interface WallData {
  start: [number, number]
  end: [number, number]
  thickness?: number
  height?: number
}

export interface DoorData {
  wallIndex: number
  position: [number, number]
  width: number
  doorType?: 'single' | 'double' | 'sliding'
}

export interface WindowData {
  wallIndex: number
  position: [number, number]
  width: number
}

export interface FloorPlanData {
  walls: WallData[]
  doors: DoorData[]
  windows: WindowData[]
}

export type AIModelingResult =
  | { success: true; data: FloorPlanData }
  | { success: false; error: string }

function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('aiApiUrl')
    if (stored) return stored
  }
  return process.env.NEXT_PUBLIC_AI_API_URL || '/api/ai'
}

export async function generateFloorPlanFromText(
  prompt: string,
  options?: { signal?: AbortSignal },
): Promise<AIModelingResult> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/generate-floorplan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
      signal: options?.signal,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return { success: false, error: error.message || 'Failed to generate floor plan' }
    }

    const data = await response.json()
    return { success: true, data: data.floorPlan as FloorPlanData }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { success: false, error: 'Request was cancelled' }
    }
    return { success: false, error: 'Network error occurred' }
  }
}

export async function analyzeFloorPlanImage(
  imageData: string,
  options?: { signal?: AbortSignal },
): Promise<AIModelingResult> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/analyze-floorplan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: imageData }),
      signal: options?.signal,
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return { success: false, error: error.message || 'Failed to analyze image' }
    }

    const data = await response.json()
    return { success: true, data: data.floorPlan as FloorPlanData }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { success: false, error: 'Request was cancelled' }
    }
    return { success: false, error: 'Network error occurred' }
  }
}
