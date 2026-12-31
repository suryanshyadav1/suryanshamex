import * as THREE from 'three'

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

/** Deterministic mulberry32 PRNG */
export function createRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fast hash for 2D tileable value noise */
function hash2(ix: number, iy: number, periodX: number, seed: number): number {
  const wx = ((ix % periodX) + periodX) % periodX
  let n = Math.imul(wx, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)
  n = (n ^ (n >>> 13)) | 0
  n = Math.imul(n, 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

/** Seamless horizontally tileable 2D value noise (for spherical equirectangular maps) */
export function valueNoise2D(x: number, y: number, periodX: number, seed = 1337): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)

  const a = hash2(ix, iy, periodX, seed)
  const b = hash2(ix + 1, iy, periodX, seed)
  const c = hash2(ix, iy + 1, periodX, seed)
  const d = hash2(ix + 1, iy + 1, periodX, seed)

  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy)
}

/** Multi-octave horizontally seamless fBM noise */
export function fbmTileable(
  u: number,
  v: number,
  baseFreqX: number,
  baseFreqY: number,
  octaves = 5,
  seed = 1337
): number {
  let value = 0
  let amp = 0.5
  let norm = 0
  let fx = baseFreqX
  let fy = baseFreqY

  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(u * fx, v * fy, Math.round(fx), seed + i * 97)
    norm += amp
    amp *= 0.5
    fx *= 2
    fy *= 2
  }
  return value / norm
}

/** Exact Three.js SphereGeometry lat/lon to local 3D vector conversion */
export function latLonToVec3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = ((lonDeg + 180) / 360) * Math.PI * 2
  const theta = ((90 - latDeg) / 180) * Math.PI
  const x = -radius * Math.cos(phi) * Math.sin(theta)
  const y = radius * Math.cos(theta)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  return new THREE.Vector3(x, y, z)
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const num = parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}
