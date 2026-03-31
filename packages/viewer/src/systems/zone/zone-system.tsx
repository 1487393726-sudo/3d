import { sceneRegistry, useScene } from '@pascal-app/core'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { type Group, MathUtils, type Mesh, type MeshBasicMaterial } from 'three'
import useViewer from '../../store/use-viewer'

const TRANSITION_DURATION = 400 // ms
const EXIT_DEBOUNCE_MS = 50 // ignore rapid exit→re-enter within this window

export const ZoneSystem = () => {
  const lastHighlightedZoneRef = useRef<string | null>(null)
  const lastChangeTimeRef = useRef(0)
  const isTransitioningRef = useRef(false)
  // Debounce exit-to-null: track the raw pending value and when it last changed
  const pendingZoneRef = useRef<string | null>(null)
  const pendingZoneSinceRef = useRef(0)
  // Cache DOM elements for zone label pins
  const domElementsRef = useRef<Map<string, HTMLElement | null>>(new Map())

  const getLabelPinElement = (zoneId: string): HTMLElement | null => {
    const cached = domElementsRef.current.get(zoneId)
    if (cached !== undefined) return cached

    const label = document.getElementById(`${zoneId}-label`)
    const pin = label?.querySelector('.label-pin') as HTMLElement | null
    domElementsRef.current.set(zoneId, pin)
    return pin
  }

  useFrame(({ clock }, delta) => {
    const hoveredId = useViewer.getState().hoveredId
    let rawZone: string | null = null

    if (hoveredId) {
      const hoveredNode = useScene.getState().nodes[hoveredId]
      if (hoveredNode?.type === 'zone') {
        rawZone = hoveredId
      }
    }

    // Update pending zone when the raw value changes
    if (rawZone !== pendingZoneRef.current) {
      pendingZoneRef.current = rawZone
      pendingZoneSinceRef.current = clock.elapsedTime * 1000
    }

    // Apply non-null immediately; debounce null to filter out brief exits
    const age = clock.elapsedTime * 1000 - pendingZoneSinceRef.current
    const highlightedZone =
      rawZone !== null ? rawZone : age >= EXIT_DEBOUNCE_MS ? null : lastHighlightedZoneRef.current

    // Detect stable zone change
    if (highlightedZone !== lastHighlightedZoneRef.current) {
      // Fade out previous zone label-pin
      if (lastHighlightedZoneRef.current) {
        const pin = getLabelPinElement(lastHighlightedZoneRef.current)
        if (pin) pin.style.opacity = '0'
      }
      // Fade in new zone label-pin
      if (highlightedZone) {
        const pin = getLabelPinElement(highlightedZone)
        if (pin) pin.style.opacity = '1'
      }

      lastHighlightedZoneRef.current = highlightedZone
      lastChangeTimeRef.current = clock.elapsedTime * 1000
      isTransitioningRef.current = true
    }

    // Skip frame if not transitioning
    if (!isTransitioningRef.current) return

    const elapsed = clock.elapsedTime * 1000 - lastChangeTimeRef.current

    // Stop transitioning after duration
    if (elapsed >= TRANSITION_DURATION) {
      isTransitioningRef.current = false
    }

    // Lerp speed: complete transition in ~400ms
    const lerpSpeed = 10 * delta

    sceneRegistry.byType.zone.forEach((zoneId) => {
      const zone = sceneRegistry.nodes.get(zoneId)
      if (!zone) return

      const isHighlighted = zoneId === highlightedZone
      const targetOpacity = isHighlighted ? 1 : 0

      const walls = (zone as Group).getObjectByName('walls') as Mesh | undefined
      if (walls) {
        const material = walls.material as MeshBasicMaterial
        const currentOpacity = material.userData.uOpacity.value
        material.userData.uOpacity.value = MathUtils.lerp(currentOpacity, targetOpacity, lerpSpeed)
      }

      const floor = (zone as Group).getObjectByName('floor') as Mesh | undefined
      if (floor) {
        const material = floor.material as MeshBasicMaterial
        const currentOpacity = material.userData.uOpacity.value
        material.userData.uOpacity.value = MathUtils.lerp(currentOpacity, targetOpacity, lerpSpeed)
      }
    })
  })

  return null
}
