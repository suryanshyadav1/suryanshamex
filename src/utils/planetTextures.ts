import * as THREE from 'three'
import { clamp, createRng, fbmTileable, lerp } from './math'

function makeCanvasTex(canvas: HTMLCanvasElement, isColor = true, repeat = false): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  tex.anisotropy = 4
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

/** Realistic cratered rocky world (Mercury / Moon) */
export function createRockyTexture(seed: number, palette: [number, number, number][], craters = 85): THREE.CanvasTexture {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)

  for (let y = 0; y < h; y++) {
    const v = y / h
    for (let x = 0; x < w; x++) {
      const u = x / w
      const idx = (y * w + x) * 4
      const n = fbmTileable(u, v, 8, 4, 4, seed)
      const fine = fbmTileable(u, v, 24, 12, 3, seed + 33)
      const t = clamp(n * 0.72 + fine * 0.28, 0, 1)
      const pIdx = t * (palette.length - 1)
      const i0 = Math.floor(pIdx)
      const i1 = Math.min(palette.length - 1, i0 + 1)
      const f = pIdx - i0
      img.data[idx] = lerp(palette[i0][0], palette[i1][0], f)
      img.data[idx + 1] = lerp(palette[i0][1], palette[i1][1], f)
      img.data[idx + 2] = lerp(palette[i0][2], palette[i1][2], f)
      img.data[idx + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)

  const rng = createRng(seed + 777)
  for (let i = 0; i < craters; i++) {
    const cx = rng() * w
    const cy = rng() * h
    const r = 2 + Math.pow(rng(), 2.2) * 18
    const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r)
    grad.addColorStop(0, 'rgba(30, 30, 36, 0.36)')
    grad.addColorStop(0.72, 'rgba(18, 18, 22, 0.24)')
    grad.addColorStop(0.9, 'rgba(225, 225, 232, 0.18)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  return makeCanvasTex(canvas, true)
}

/** Realistic swirling gas-giant / ice-giant banded atmosphere */
export function createBandedPlanetTexture(
  seed: number,
  palette: [number, number, number][],
  bands: number,
  warpAmp: number,
  greatSpot = false
): THREE.CanvasTexture {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)

  for (let y = 0; y < h; y++) {
    const v = y / h
    for (let x = 0; x < w; x++) {
      const u = x / w
      const idx = (y * w + x) * 4
      const turb = fbmTileable(u, v, 10, 8, 4, seed) - 0.5
      const fine = fbmTileable(u, v, 24, 16, 3, seed + 51) - 0.5
      const yBand = clamp(v + turb * warpAmp + fine * warpAmp * 0.35, 0, 1)
      const wave = 0.5 + 0.5 * Math.sin(yBand * Math.PI * bands)
      const t = clamp(wave * 0.72 + (turb + 0.5) * 0.28, 0, 1)

      const pIdx = t * (palette.length - 1)
      const i0 = Math.floor(pIdx)
      const i1 = Math.min(palette.length - 1, i0 + 1)
      const f = pIdx - i0

      let r = lerp(palette[i0][0], palette[i1][0], f)
      let g = lerp(palette[i0][1], palette[i1][1], f)
      let b = lerp(palette[i0][2], palette[i1][2], f)

      // Jupiter Great Red Spot
      if (greatSpot) {
        const dx = ((u - 0.56 + 1.5) % 1) - 0.5
        const dy = (v - 0.62) * 1.9
        const dist = Math.sqrt(dx * dx * 18 + dy * dy * 38)
        if (dist < 1) {
          const spot = Math.pow(1 - dist, 1.5)
          r = lerp(r, 178, spot * 0.78)
          g = lerp(g, 84, spot * 0.78)
          b = lerp(b, 58, spot * 0.78)
        }
      }

      // Soft darkening near poles
      const pole = Math.pow(Math.abs(v - 0.5) * 2, 2.8)
      r *= 1 - pole * 0.28
      g *= 1 - pole * 0.25
      b *= 1 - pole * 0.18

      img.data[idx] = clamp(r, 0, 255)
      img.data[idx + 1] = clamp(g, 0, 255)
      img.data[idx + 2] = clamp(b, 0, 255)
      img.data[idx + 3] = 255
    }
  }

  ctx.putImageData(img, 0, 0)
  return makeCanvasTex(canvas, true)
}

/** Realistic Mars iron-oxide surface with polar ice caps & dark basalt regions */
export function createMarsTexture(): THREE.CanvasTexture {
  const w = 512
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)

  for (let y = 0; y < h; y++) {
    const v = y / h
    const absLat = Math.abs(v - 0.5) * 2
    for (let x = 0; x < w; x++) {
      const u = x / w
      const idx = (y * w + x) * 4
      const n = fbmTileable(u, v, 8, 4, 4, 404)
      const n2 = fbmTileable(u, v, 20, 10, 3, 409)
      const basalt = clamp((0.46 - n) * 2.5, 0, 1)

      let r = lerp(186, 108, basalt) + (n2 - 0.5) * 26
      let g = lerp(104, 58, basalt) + (n2 - 0.5) * 18
      let b = lerp(70, 42, basalt) + (n2 - 0.5) * 14

      // Polar CO2 ice caps
      const cap = clamp((absLat - 0.87 + (n2 - 0.5) * 0.08) * 10, 0, 1)
      r = lerp(r, 232, cap)
      g = lerp(g, 224, cap)
      b = lerp(b, 218, cap)

      img.data[idx] = clamp(r, 0, 255)
      img.data[idx + 1] = clamp(g, 0, 255)
      img.data[idx + 2] = clamp(b, 0, 255)
      img.data[idx + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return makeCanvasTex(canvas, true)
}

/** Realistic Saturn translucent concentric ice & dust ring texture (radial U) */
export function createSaturnRingTexture(): THREE.CanvasTexture {
  const w = 1024
  const h = 32
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(w, h)
  const rng = createRng(7171)

  for (let x = 0; x < w; x++) {
    const t = x / w
    // C, B, Cassini Division, A, F ring structure
    let alpha = 0
    let r = 212
    let g = 194
    let b = 160

    const micro = 0.82 + 0.18 * Math.sin(t * 420) * Math.cos(t * 163) + (rng() - 0.5) * 0.08
    if (t > 0.04 && t < 0.22) {
      // C ring (faint dusty inner)
      alpha = 0.22 * micro
      r = 162; g = 148; b = 128
    } else if (t >= 0.22 && t < 0.58) {
      // B ring (bright dense ice)
      alpha = lerp(0.55, 0.92, Math.sin(((t - 0.22) / 0.36) * Math.PI)) * micro
      r = 228; g = 210; b = 176
    } else if (t >= 0.58 && t < 0.65) {
      // Cassini division gap
      alpha = 0.05
    } else if (t >= 0.65 && t < 0.91) {
      // A ring (medium ice + Encke gap)
      const encke = t > 0.84 && t < 0.858 ? 0.1 : 1
      alpha = 0.64 * micro * encke
      r = 206; g = 194; b = 168
    } else if (t > 0.945 && t < 0.96) {
      // Narrow F ring
      alpha = 0.35
      r = 215; g = 205; b = 185
    }

    for (let y = 0; y < h; y++) {
      const idx = (y * w + x) * 4
      img.data[idx] = r
      img.data[idx + 1] = g
      img.data[idx + 2] = b
      img.data[idx + 3] = Math.round(clamp(alpha, 0, 1) * 255)
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

/** Generate full planet texture suite once and reuse cleanly */
export function createPlanetTextures() {
  const mercury = createRockyTexture(
    11,
    [
      [74, 72, 70],
      [118, 114, 110],
      [158, 152, 146],
    ],
    95
  )
  const moon = createRockyTexture(
    29,
    [
      [96, 98, 102],
      [148, 150, 154],
      [196, 198, 202],
    ],
    110
  )
  const venus = createBandedPlanetTexture(
    19,
    [
      [182, 148, 96],
      [220, 190, 138],
      [240, 224, 186],
    ],
    5,
    0.16
  )
  const mars = createMarsTexture()
  const jupiter = createBandedPlanetTexture(
    41,
    [
      [138, 102, 76],
      [212, 188, 156],
      [174, 128, 94],
      [230, 214, 192],
      [152, 110, 82],
    ],
    14,
    0.055,
    true
  )
  const saturn = createBandedPlanetTexture(
    53,
    [
      [168, 146, 110],
      [222, 204, 166],
      [196, 174, 134],
      [234, 222, 188],
    ],
    12,
    0.032
  )
  const uranus = createBandedPlanetTexture(
    67,
    [
      [136, 198, 210],
      [168, 220, 230],
      [150, 208, 220],
    ],
    6,
    0.025
  )
  const neptune = createBandedPlanetTexture(
    79,
    [
      [34, 66, 142],
      [62, 108, 198],
      [88, 136, 222],
      [42, 78, 164],
    ],
    9,
    0.045
  )
  const saturnRing = createSaturnRingTexture()

  const map: Record<string, THREE.CanvasTexture> = {
    mercury,
    moon,
    venus,
    mars,
    jupiter,
    saturn,
    uranus,
    neptune,
    saturnRing,
  }

  return {
    map,
    dispose: () => {
      Object.values(map).forEach((t) => t.dispose())
    },
  }
}
