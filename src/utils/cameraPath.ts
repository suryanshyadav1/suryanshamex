import * as THREE from 'three'
import { CITY_ORIGIN_Y, DISTRICTS } from '../data/portfolio'
import { clamp, latLonToVec3, lerp, smoothstep } from './math'

export const EARTH_POS = new THREE.Vector3(34, 0, 14)
export const EARTH_RADIUS = 8.2
export const INDIA_DIR = latLonToVec3(22, 79, 1).normalize()

// Tangent basis around India so the 360° orbit transitions cleanly straight onto India
const UP = new THREE.Vector3(0, 1, 0)
const INDIA_RIGHT = new THREE.Vector3().crossVectors(UP, INDIA_DIR).normalize()
const INDIA_UP = new THREE.Vector3().crossVectors(INDIA_DIR, INDIA_RIGHT).normalize()

function earthOrbitPoint(angleOffsetRad: number, distance: number, latLift = 0.08): THREE.Vector3 {
  const dir = INDIA_DIR.clone()
    .multiplyScalar(Math.cos(angleOffsetRad))
    .addScaledVector(INDIA_RIGHT, Math.sin(angleOffsetRad))
    .addScaledVector(INDIA_UP, latLift)
    .normalize()
  return EARTH_POS.clone().addScaledVector(dir, distance)
}

export interface CameraSample {
  position: THREE.Vector3
  target: THREE.Vector3
  fov: number
  spaceOpacity: number
  cityOpacity: number
  cloudVeil: number
  indiaHighlight: number
  bgColor: THREE.Color
  fogColor: THREE.Color
  fogNear: number
  fogFar: number
  sceneIndex: number
}

const spaceBg = new THREE.Color('#02040a')
const atmosBg = new THREE.Color('#0a1b38')
const cityBg = new THREE.Color('#081020')
const cityFog = new THREE.Color('#0b152a')

// Smooth spline for Scene 1 (Deep Space) & Scene 2 (Solar System Journey)
const spaceCamCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-12, 16, 128),  // 0.00 Deep space establishing shot
    new THREE.Vector3(-22, 14, 96),   // 0.07 Drifting toward galaxy core & Sun
    new THREE.Vector3(-34, 10, 62),   // 0.14 Entering solar system plane
    new THREE.Vector3(-16, 7, 36),    // 0.21 Sweeping past Mercury & Venus near Sun
    new THREE.Vector3(14, 12, 54),    // 0.27 Pulling out toward Mars & Jupiter
    new THREE.Vector3(58, 16, 46),    // 0.32 Sweeping past Saturn's rings & outer giants
    earthOrbitPoint(Math.PI * 1.12, 34, 0.22), // 0.36 Approaching Earth's night crescent
  ],
  false,
  'catmullrom',
  0.45
)

const spaceLookCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(-18, 12, 0),
    new THREE.Vector3(-10, 7, 0),
    new THREE.Vector3(4, 0, 2),
    new THREE.Vector3(10, 0, -4),
    new THREE.Vector3(34, 0, -18),
    new THREE.Vector3(56, 1, 14),
    EARTH_POS.clone(),
  ],
  false,
  'catmullrom',
  0.45
)

// Smooth spline for Scene 4 (City Descent) -> Scene 5 (5 Hero Buildings Boulevard)
const cityCamCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, CITY_ORIGIN_Y + 95, 138),   // 0.56 Emerging beneath clouds
    new THREE.Vector3(0, CITY_ORIGIN_Y + 46, 98),    // 0.61 Aerial skyline overview
    new THREE.Vector3(0, CITY_ORIGIN_Y + 21, 56),    // 0.65 Flying between glass towers
    new THREE.Vector3(...DISTRICTS[0].focusCamera),  // 0.71 About Me — Aether Spire
    new THREE.Vector3(...DISTRICTS[1].focusCamera),  // 0.78 Skills — Quantum Tech Tower
    new THREE.Vector3(...DISTRICTS[2].focusCamera),  // 0.85 Projects — Innovation Pavilion
    new THREE.Vector3(...DISTRICTS[3].focusCamera),  // 0.91 Experience — Apex Executive
    new THREE.Vector3(...DISTRICTS[4].focusCamera),  // 0.98 Contact — Horizon Comm Tower
  ],
  false,
  'catmullrom',
  0.42
)

const cityLookCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, CITY_ORIGIN_Y + 12, -20),
    new THREE.Vector3(0, CITY_ORIGIN_Y + 16, -24),
    new THREE.Vector3(0, CITY_ORIGIN_Y + 18, -32),
    new THREE.Vector3(...DISTRICTS[0].focusTarget),
    new THREE.Vector3(...DISTRICTS[1].focusTarget),
    new THREE.Vector3(...DISTRICTS[2].focusTarget),
    new THREE.Vector3(...DISTRICTS[3].focusTarget),
    new THREE.Vector3(...DISTRICTS[4].focusTarget),
  ],
  false,
  'catmullrom',
  0.42
)

const _pos = new THREE.Vector3()
const _target = new THREE.Vector3()

export function sampleCameraJourney(rawProgress: number): CameraSample {
  const p = clamp(rawProgress, 0, 1)

  // Space/Solar vs Earth Orbit vs City Descent
  const inSpaceEnd = 0.36
  const inEarthEnd = 0.56
  const cloudPeak = 0.56

  let fov = 48
  if (p <= inSpaceEnd) {
    const t = clamp(p / inSpaceEnd, 0, 1)
    spaceCamCurve.getPoint(t, _pos)
    spaceLookCurve.getPoint(t, _target)
    fov = lerp(46, 48, t)
  } else if (p <= inEarthEnd) {
    const t = clamp((p - inSpaceEnd) / (inEarthEnd - inSpaceEnd), 0, 1)
    if (t < 0.58) {
      // Sweeping 360-degree orbit around Earth from opposite side right toward India
      const ot = t / 0.58
      const eased = smoothstep(0, 1, ot)
      const angle = lerp(Math.PI * 1.12, 0, eased)
      const dist = lerp(34, 21.5, eased)
      const lift = lerp(0.22, 0.06, eased)
      _pos.copy(earthOrbitPoint(angle, dist, lift))
      _target.copy(EARTH_POS)
      fov = lerp(48, 44, eased)
    } else {
      // Spectacular zoom straight into India's atmosphere
      const zt = clamp((t - 0.58) / 0.42, 0, 1)
      const eased = zt * zt * (3 - 2 * zt)
      const dist = lerp(21.5, EARTH_RADIUS + 0.92, Math.pow(eased, 0.85))
      _pos.copy(EARTH_POS).addScaledVector(INDIA_DIR, dist)
      _target.copy(EARTH_POS).addScaledVector(INDIA_DIR, EARTH_RADIUS * 0.85)
      fov = lerp(44, 58, eased)
    }
  } else {
    // Seamless aerial emergence above the futuristic city -> boulevard -> 5 buildings
    const t = clamp((p - inEarthEnd) / (1 - inEarthEnd), 0, 1)
    cityCamCurve.getPoint(t, _pos)
    cityLookCurve.getPoint(t, _target)
    fov = lerp(56, 46, smoothstep(0, 0.25, t))
  }

  // Atmospheric cloud dive crossfade peaking right at p = 0.56
  const cloudVeil =
    smoothstep(0.515, 0.556, p) * (1 - smoothstep(0.564, 0.618, p))

  const spaceOpacity = 1 - smoothstep(0.556, 0.566, p)
  const cityOpacity = smoothstep(0.556, 0.566, p)
  const indiaHighlight =
    smoothstep(0.44, 0.495, p) * (1 - smoothstep(0.545, 0.565, p))

  // Background & fog grading
  const bgColor = spaceBg.clone()
  if (p > 0.48 && p < 0.62) {
    const a = smoothstep(0.48, 0.558, p) * (1 - smoothstep(0.562, 0.63, p))
    bgColor.lerp(atmosBg, a * 0.95)
  }
  if (p >= 0.556) {
    bgColor.lerp(cityBg, smoothstep(0.556, 0.62, p))
  }

  const fogColor = p < 0.556 ? spaceBg.clone() : cityFog.clone()
  const fogNear = p < 0.556 ? 260 : 56
  const fogFar = p < 0.556 ? 680 : 200

  let sceneIndex = 1
  if (p >= 0.14 && p < 0.36) sceneIndex = 2
  else if (p >= 0.36 && p < cloudPeak) sceneIndex = 3
  else if (p >= cloudPeak && p < 0.67) sceneIndex = 4
  else if (p >= 0.67) sceneIndex = 5

  return {
    position: _pos.clone(),
    target: _target.clone(),
    fov,
    spaceOpacity,
    cityOpacity,
    cloudVeil,
    indiaHighlight,
    bgColor,
    fogColor,
    fogNear,
    fogFar,
    sceneIndex,
  }
}
