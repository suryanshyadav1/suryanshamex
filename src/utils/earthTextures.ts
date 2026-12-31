import * as THREE from 'three'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { FeatureCollection, Geometry, Position } from 'geojson'
import worldAtlas from 'world-atlas/countries-50m.json'
import { clamp, createRng, fbmTileable, lerp } from './math'

export interface EarthTextureBundle {
  albedo: THREE.CanvasTexture
  roughness: THREE.CanvasTexture
  bump: THREE.CanvasTexture
  night: THREE.CanvasTexture
  clouds: THREE.CanvasTexture
  indiaOutline: THREE.CanvasTexture
  dispose: () => void
}

// Major real-world metropolitan coordinates [lat, lon, intensity, radiusDeg]
const CITY_CLUSTERS: [number, number, number, number][] = [
  // India — rich luminous corridor for Scene 3 dive
  [28.61, 77.21, 1.0, 4.2], // Delhi NCR
  [19.08, 72.88, 1.0, 3.6], // Mumbai
  [12.97, 77.59, 0.95, 3.3], // Bengaluru
  [17.38, 78.49, 0.88, 3.0], // Hyderabad
  [13.08, 80.27, 0.85, 2.8], // Chennai
  [22.57, 88.36, 0.92, 3.2], // Kolkata
  [23.02, 72.57, 0.82, 2.8], // Ahmedabad
  [18.52, 73.86, 0.78, 2.4], // Pune
  [26.91, 75.79, 0.76, 2.6], // Jaipur
  [26.85, 80.95, 0.8, 3.1], // Lucknow / UP corridor
  [25.59, 85.14, 0.72, 2.8], // Patna / Bihar plains
  [9.93, 76.27, 0.65, 2.2], // Kochi
  [21.15, 79.09, 0.65, 2.3], // Nagpur
  [30.73, 76.78, 0.68, 2.4], // Chandigarh / Punjab
  [11.01, 76.96, 0.6, 2.0], // Coimbatore
  [22.72, 75.86, 0.62, 2.1], // Indore
  // Global hubs
  [35.68, 139.69, 0.95, 4.0], // Tokyo
  [31.23, 121.47, 0.92, 4.5], // Shanghai
  [39.9, 116.4, 0.9, 4.4], // Beijing
  [22.3, 114.17, 0.88, 3.4], // Hong Kong / PRD
  [37.56, 126.97, 0.85, 3.0], // Seoul
  [1.35, 103.82, 0.82, 2.6], // Singapore
  [13.75, 100.5, 0.7, 2.8], // Bangkok
  [25.2, 55.27, 0.82, 2.6], // Dubai
  [30.04, 31.24, 0.88, 2.8], // Cairo / Nile delta
  [51.5, -0.13, 0.95, 4.5], // London
  [48.86, 2.35, 0.9, 4.2], // Paris
  [50.11, 8.68, 0.82, 4.0], // Rhine / Germany
  [45.46, 9.19, 0.85, 3.6], // Northern Italy
  [40.42, -3.7, 0.72, 3.2], // Madrid
  [55.75, 37.62, 0.84, 3.8], // Moscow
  [41.01, 28.98, 0.75, 2.8], // Istanbul
  [40.71, -74.0, 0.98, 5.2], // US East Coast
  [41.88, -87.63, 0.82, 4.4], // Chicago
  [34.05, -118.24, 0.92, 4.6], // Los Angeles
  [37.77, -122.42, 0.78, 3.2], // Bay Area
  [29.76, -95.37, 0.76, 3.8], // Texas
  [19.43, -99.13, 0.74, 3.2], // Mexico City
  [-23.55, -46.63, 0.82, 3.5], // Sao Paulo
  [-34.6, -58.38, 0.74, 3.2], // Buenos Aires
  [-33.86, 151.21, 0.7, 2.6], // Sydney
  [-26.2, 28.04, 0.65, 2.6], // Johannesburg
]

function traceRing(ctx: CanvasRenderingContext2D, ring: Position[], w: number, h: number): void {
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i]
    const x = ((lon + 180) / 360) * w
    const y = ((90 - lat) / 180) * h
    if (i === 0) {
      ctx.moveTo(x, y)
    } else {
      // Avoid anti-meridian horizontal streaks
      const prevLon = ring[i - 1][0]
      if (Math.abs(lon - prevLon) > 180) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
  }
  ctx.closePath()
}

function drawGeometry(ctx: CanvasRenderingContext2D, geom: Geometry | null, w: number, h: number): void {
  if (!geom) return
  if (geom.type === 'Polygon') {
    geom.coordinates.forEach((ring) => traceRing(ctx, ring, w, h))
  } else if (geom.type === 'MultiPolygon') {
    geom.coordinates.forEach((poly) => {
      poly.forEach((ring) => traceRing(ctx, ring, w, h))
    })
  }
}

export function createEarthTextures(isMobile = false): EarthTextureBundle {
  const w = isMobile ? 1024 : 2048
  const h = Math.round(w / 2)

  const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>
  const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection

  // 1. Land mask canvas (white = land, black = ocean)
  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = w
  maskCanvas.height = h
  const mctx = maskCanvas.getContext('2d', { willReadFrequently: true })!
  mctx.fillStyle = '#000000'
  mctx.fillRect(0, 0, w, h)
  mctx.fillStyle = '#ffffff'
  mctx.beginPath()
  for (const f of countries.features) {
    drawGeometry(mctx, f.geometry, w, h)
  }
  mctx.fill('evenodd')

  // Soft continental shelf halo for bathymetry
  const shelfCanvas = document.createElement('canvas')
  shelfCanvas.width = w
  shelfCanvas.height = h
  const sctx = shelfCanvas.getContext('2d', { willReadFrequently: true })!
  sctx.filter = `blur(${isMobile ? 7 : 12}px)`
  sctx.drawImage(maskCanvas, 0, 0)
  sctx.filter = 'none'

  const maskData = mctx.getImageData(0, 0, w, h).data
  const shelfData = sctx.getImageData(0, 0, w, h).data

  // 2. Output canvases
  const albedoCanvas = document.createElement('canvas')
  albedoCanvas.width = w
  albedoCanvas.height = h
  const actx = albedoCanvas.getContext('2d')!
  const albedoImg = actx.createImageData(w, h)

  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = w
  roughCanvas.height = h
  const rctx = roughCanvas.getContext('2d')!
  const roughImg = rctx.createImageData(w, h)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = w
  bumpCanvas.height = h
  const bctx = bumpCanvas.getContext('2d')!
  const bumpImg = bctx.createImageData(w, h)

  // Paint albedo, roughness, and bump pixel-by-pixel with real geography + fBM biomes
  for (let y = 0; y < h; y++) {
    const v = y / h
    const lat = 90 - v * 180
    const absLat = Math.abs(lat)

    for (let x = 0; x < w; x++) {
      const u = x / w
      const lon = u * 360 - 180
      const idx = (y * w + x) * 4

      const isLand = maskData[idx] / 255
      const shelf = shelfData[idx] / 255

      const n1 = fbmTileable(u, v, 8, 4, 4, 101)
      const n2 = fbmTileable(u, v, 24, 12, 3, 277)

      // Ocean base color with abyssal depth + coastal turquoise shelves
      const oceanDeepR = 4 + n1 * 8
      const oceanDeepG = 19 + n1 * 18
      const oceanDeepB = 56 + n1 * 34

      const shelfBlend = clamp(shelf * 1.15 - isLand * 0.4, 0, 1)
      const oceanR = lerp(oceanDeepR, 16, shelfBlend * 0.65)
      const oceanG = lerp(oceanDeepG, 72, shelfBlend * 0.72)
      const oceanB = lerp(oceanDeepB, 118, shelfBlend * 0.65)

      // Biome land shading
      let landR = 42
      let landG = 72
      let landB = 44

      // Temperate / tropical forest baseline
      const tropical = clamp(1 - absLat / 38, 0, 1)
      landR = lerp(64, 34, tropical) + (n1 - 0.5) * 28 + (n2 - 0.5) * 16
      landG = lerp(86, 78, tropical) + (n1 - 0.5) * 28 + (n2 - 0.5) * 16
      landB = lerp(58, 38, tropical) + (n1 - 0.5) * 16

      // Major desert belts (Sahara/Arabia, Australian outback, Central Asia, US SW)
      const sahara =
        clamp(1 - Math.abs(lat - 23) / 15, 0, 1) *
        clamp(1 - Math.abs(lon - 20) / 48, 0, 1)
      const arabia =
        clamp(1 - Math.abs(lat - 24) / 11, 0, 1) *
        clamp(1 - Math.abs(lon - 48) / 15, 0, 1)
      const australia =
        clamp(1 - Math.abs(lat + 24) / 12, 0, 1) *
        clamp(1 - Math.abs(lon - 134) / 18, 0, 1)
      const desert = clamp(Math.max(sahara, arabia, australia * 0.85) * (0.7 + n1 * 0.6), 0, 1)
      landR = lerp(landR, 168 + n2 * 24, desert)
      landG = lerp(landG, 140 + n2 * 18, desert)
      landB = lerp(landB, 98 + n2 * 14, desert)

      // India subtle lush emerald & golden Deccan plateau shading
      const inIndia =
        clamp(1 - Math.abs(lat - 21) / 14, 0, 1) *
        clamp(1 - Math.abs(lon - 78.5) / 13, 0, 1)
      if (inIndia > 0.05) {
        landR = lerp(landR, 58 + n2 * 26, inIndia * 0.45)
        landG = lerp(landG, 92 + n2 * 22, inIndia * 0.45)
        landB = lerp(landB, 46 + n2 * 12, inIndia * 0.35)
      }

      // Himalayan snow & high-altitude rock ridge
      const himalaya =
        clamp(1 - Math.abs(lat - 31) / 6.5, 0, 1) *
        clamp(1 - Math.abs(lon - 84) / 16, 0, 1)
      if (himalaya > 0.1) {
        const snow = clamp(himalaya * (0.85 + n2 * 0.5), 0, 1)
        landR = lerp(landR, 212, snow * 0.8)
        landG = lerp(landG, 218, snow * 0.8)
        landB = lerp(landB, 228, snow * 0.8)
      }

      // Polar ice caps (Antarctica & Greenland / Arctic)
      const polar = clamp((absLat - 66 + (n1 - 0.5) * 10) / 12, 0, 1)
      landR = lerp(landR, 218 + n2 * 18, polar)
      landG = lerp(landG, 226 + n2 * 16, polar)
      landB = lerp(landB, 238 + n2 * 12, polar)

      const r = clamp(lerp(oceanR, landR, isLand), 0, 255)
      const g = clamp(lerp(oceanG, landG, isLand), 0, 255)
      const b = clamp(lerp(oceanB, landB, isLand), 0, 255)

      albedoImg.data[idx] = r
      albedoImg.data[idx + 1] = g
      albedoImg.data[idx + 2] = b
      albedoImg.data[idx + 3] = 255

      // Roughness: glossy ocean, matte continents, semi-matte ice
      const oceanRough = 0.25 + n2 * 0.08
      const landRough = lerp(0.88, 0.55, polar)
      const rv = Math.round(clamp(lerp(oceanRough, landRough, isLand), 0, 1) * 255)
      roughImg.data[idx] = rv
      roughImg.data[idx + 1] = rv
      roughImg.data[idx + 2] = rv
      roughImg.data[idx + 3] = 255

      // Bump height: continental relief + mountain chains
      const mountain = Math.pow(n2, 1.8) * 0.6 + himalaya * 0.9
      const bv = Math.round(clamp(lerp(0.08, 0.42 + mountain * 0.45, isLand), 0, 1) * 255)
      bumpImg.data[idx] = bv
      bumpImg.data[idx + 1] = bv
      bumpImg.data[idx + 2] = bv
      bumpImg.data[idx + 3] = 255
    }
  }

  actx.putImageData(albedoImg, 0, 0)
  rctx.putImageData(roughImg, 0, 0)
  bctx.putImageData(bumpImg, 0, 0)

  // Subtle crisp border tracing between countries for realism from high orbit
  actx.strokeStyle = 'rgba(20, 32, 48, 0.16)'
  actx.lineWidth = isMobile ? 0.4 : 0.6
  actx.beginPath()
  for (const f of countries.features) {
    drawGeometry(actx, f.geometry, w, h)
  }
  actx.stroke()

  // 3. Night-lights emissive canvas
  const nightCanvas = document.createElement('canvas')
  nightCanvas.width = w
  nightCanvas.height = h
  const nctx = nightCanvas.getContext('2d')!
  nctx.fillStyle = '#000000'
  nctx.fillRect(0, 0, w, h)

  const rng = createRng(90210)
  for (const [lat, lon, intensity, radDeg] of CITY_CLUSTERS) {
    const cx = ((lon + 180) / 360) * w
    const cy = ((90 - lat) / 180) * h
    const rad = (radDeg / 360) * w

    const grad = nctx.createRadialGradient(cx, cy, 0, cx, cy, rad)
    grad.addColorStop(0, `rgba(255, 224, 155, ${0.9 * intensity})`)
    grad.addColorStop(0.28, `rgba(255, 182, 92, ${0.52 * intensity})`)
    grad.addColorStop(0.65, `rgba(200, 120, 50, ${0.14 * intensity})`)
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    nctx.fillStyle = grad
    nctx.beginPath()
    nctx.arc(cx, cy, rad, 0, Math.PI * 2)
    nctx.fill()

    // Fine pinpoint urban light specks
    const dots = Math.floor(14 + intensity * 26)
    for (let i = 0; i < dots; i++) {
      const ang = rng() * Math.PI * 2
      const dist = Math.pow(rng(), 1.6) * rad * 0.95
      const dx = cx + Math.cos(ang) * dist
      const dy = cy + Math.sin(ang) * dist
      const a = (0.35 + rng() * 0.6) * intensity
      nctx.fillStyle = `rgba(255, 232, 185, ${a})`
      nctx.fillRect(dx, dy, rng() > 0.7 ? 1.8 : 1.1, rng() > 0.7 ? 1.8 : 1.1)
    }
  }

  // Mask night lights strictly to land so oceans never glow
  nctx.globalCompositeOperation = 'destination-in'
  nctx.drawImage(maskCanvas, 0, 0)
  nctx.globalCompositeOperation = 'source-over'

  // 4. India luminous border highlight canvas (subtle cyan/silver vector glow)
  const indiaCanvas = document.createElement('canvas')
  indiaCanvas.width = w
  indiaCanvas.height = h
  const ictx = indiaCanvas.getContext('2d')!
  const indiaFeature = countries.features.find(
    (f) => f.id === '356' || (f.properties && (f.properties as { name?: string }).name === 'India')
  )
  if (indiaFeature) {
    ictx.save()
    ictx.beginPath()
    drawGeometry(ictx, indiaFeature.geometry, w, h)
    ictx.fillStyle = 'rgba(126, 184, 255, 0.14)'
    ictx.fill()
    ictx.shadowColor = '#7fc2ff'
    ictx.shadowBlur = isMobile ? 6 : 12
    ictx.strokeStyle = 'rgba(164, 214, 255, 0.95)'
    ictx.lineWidth = isMobile ? 1.4 : 2.1
    ictx.stroke()
    ictx.restore()
  }

  // 5. Realistic sweeping cloud cover canvas
  const cloudCanvas = document.createElement('canvas')
  cloudCanvas.width = w
  cloudCanvas.height = h
  const cctx = cloudCanvas.getContext('2d')!
  const cloudImg = cctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const v = y / h
    const latBand = Math.sin(v * Math.PI)
    for (let x = 0; x < w; x++) {
      const u = x / w
      const idx = (y * w + x) * 4
      const warp = fbmTileable(u, v, 6, 3, 3, 505) * 0.08
      const base = fbmTileable((u + warp) % 1, clamp(v + warp * 0.5, 0, 1), 10, 5, 5, 707)
      // Slightly thinner clouds directly over central India so the subcontinent reads clearly on dive!
      const lon = u * 360 - 180
      const lat = 90 - v * 180
      const indiaClear =
        clamp(1 - Math.abs(lat - 21) / 14, 0, 1) *
        clamp(1 - Math.abs(lon - 79) / 14, 0, 1)
      const density = clamp((base - 0.48) * 3.1 * (0.72 + latBand * 0.35) - indiaClear * 0.42, 0, 1)
      cloudImg.data[idx] = 240
      cloudImg.data[idx + 1] = 245
      cloudImg.data[idx + 2] = 255
      cloudImg.data[idx + 3] = Math.round(density * 215)
    }
  }
  cctx.putImageData(cloudImg, 0, 0)

  const makeTex = (canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.ClampToEdgeWrapping
    tex.anisotropy = 8
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace
    tex.needsUpdate = true
    return tex
  }

  const albedo = makeTex(albedoCanvas, true)
  const roughness = makeTex(roughCanvas, false)
  const bump = makeTex(bumpCanvas, false)
  const night = makeTex(nightCanvas, true)
  const clouds = makeTex(cloudCanvas, true)
  const indiaOutline = makeTex(indiaCanvas, true)

  return {
    albedo,
    roughness,
    bump,
    night,
    clouds,
    indiaOutline,
    dispose: () => {
      albedo.dispose()
      roughness.dispose()
      bump.dispose()
      night.dispose()
      clouds.dispose()
      indiaOutline.dispose()
    },
  }
}
