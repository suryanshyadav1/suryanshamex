import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { DISTRICTS, type SectionId } from '../../data/portfolio'
import { sampleCameraJourney } from '../../utils/cameraPath'
import { audioEngine } from '../../utils/audioEngine'

interface CameraRigProps {
  targetProgressRef: React.MutableRefObject<number>
  smoothedProgressRef: React.MutableRefObject<number>
  indiaHighlightRef: React.MutableRefObject<number>
  cloudVeilRef: React.MutableRefObject<HTMLDivElement | null>
  activeSection: SectionId | null
  reducedMotion: boolean
  onSceneState: (sceneIndex: number, showSolarLabels: boolean, showEarthLabel: boolean, showIndiaLabel: boolean, showCityLabels: boolean) => void
  onVisibilityChange: (spaceVisible: boolean, cityVisible: boolean) => void
}

const _lookTarget = new THREE.Vector3(0, 2, 0)
const _desiredPos = new THREE.Vector3()
const _desiredLook = new THREE.Vector3()
const _right = new THREE.Vector3()
const _up = new THREE.Vector3(0, 1, 0)
const _fwd = new THREE.Vector3()

export function CameraRig({
  targetProgressRef,
  smoothedProgressRef,
  indiaHighlightRef,
  cloudVeilRef,
  activeSection,
  reducedMotion,
  onSceneState,
  onVisibilityChange,
}: CameraRigProps) {
  const { camera, scene } = useThree()
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 })
  const lastFlagsRef = useRef({
    sceneIndex: 1,
    solar: false,
    earth: false,
    india: false,
    city: false,
    spaceVis: true,
    cityVis: false,
  })
  const initializedRef = useRef(false)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    // Smooth inertia scroll interpolation (snappier when reduced motion is active)
    const damp = reducedMotion ? 1 : 1 - Math.exp(-5.2 * dt)
    smoothedProgressRef.current += (targetProgressRef.current - smoothedProgressRef.current) * damp
    const p = smoothedProgressRef.current

    const sample = sampleCameraJourney(p)
    _desiredPos.copy(sample.position)
    _desiredLook.copy(sample.target)

    // If user clicked a specific building, gently pull framing right onto that building
    if (activeSection) {
      const district = DISTRICTS.find((d) => d.id === activeSection)
      if (district) {
        _desiredPos.lerp(new THREE.Vector3(...district.focusCamera), 0.85)
        _desiredLook.lerp(new THREE.Vector3(...district.focusTarget), 0.9)
      }
    }

    // Subtle cinematic pointer parallax
    const pDamp = 1 - Math.exp(-4 * dt)
    pointerRef.current.sx += (pointerRef.current.x - pointerRef.current.sx) * pDamp
    pointerRef.current.sy += (pointerRef.current.y - pointerRef.current.sy) * pDamp

    const parallaxStrength = reducedMotion ? 0 : sample.sceneIndex <= 3 ? 2.4 : 1.35
    _fwd.copy(_desiredLook).sub(_desiredPos).normalize()
    _right.crossVectors(_fwd, _up).normalize()
    _desiredPos.addScaledVector(_right, pointerRef.current.sx * parallaxStrength)
    _desiredPos.y += -pointerRef.current.sy * parallaxStrength * 0.55

    if (!initializedRef.current) {
      camera.position.copy(_desiredPos)
      _lookTarget.copy(_desiredLook)
      initializedRef.current = true
    } else {
      const camDamp = reducedMotion ? 1 : 1 - Math.exp(-6.5 * dt)
      camera.position.lerp(_desiredPos, camDamp)
      _lookTarget.lerp(_desiredLook, camDamp)
    }

    camera.lookAt(_lookTarget)

    if ((camera as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const persp = camera as THREE.PerspectiveCamera
      if (Math.abs(persp.fov - sample.fov) > 0.05) {
        persp.fov += (sample.fov - persp.fov) * (reducedMotion ? 1 : 1 - Math.exp(-5 * dt))
        persp.updateProjectionMatrix()
      }
    }

    // Update atmospheric cloud dive veil directly on DOM for zero React re-render overhead
    if (cloudVeilRef.current) {
      const veil = sample.cloudVeil
      cloudVeilRef.current.style.opacity = veil.toFixed(3)
      cloudVeilRef.current.style.transform = `scale(${(1 + veil * 0.16).toFixed(3)})`
    }

    indiaHighlightRef.current = sample.indiaHighlight
    audioEngine.updateProgress(p)

    // Dynamic background & fog grading
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(sample.bgColor)
    } else {
      scene.background = sample.bgColor.clone()
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(sample.fogColor)
      scene.fog.near = sample.fogNear
      scene.fog.far = sample.fogFar
    }

    // Dispatch throttled discrete visibility/label state transitions only when changed
    const spaceVis = p < 0.568
    const cityVis = p > 0.55
    const solar = p >= 0.13 && p < 0.37
    const earth = p >= 0.18 && p < 0.39
    const india = p >= 0.44 && p < 0.545
    const city = p >= 0.65

    const last = lastFlagsRef.current
    if (last.spaceVis !== spaceVis || last.cityVis !== cityVis) {
      last.spaceVis = spaceVis
      last.cityVis = cityVis
      onVisibilityChange(spaceVis, cityVis)
    }
    if (
      last.sceneIndex !== sample.sceneIndex ||
      last.solar !== solar ||
      last.earth !== earth ||
      last.india !== india ||
      last.city !== city
    ) {
      last.sceneIndex = sample.sceneIndex
      last.solar = solar
      last.earth = earth
      last.india = india
      last.city = city
      onSceneState(sample.sceneIndex, solar, earth, india, city)
    }
  })

  return null
}
