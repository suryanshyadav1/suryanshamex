import * as THREE from 'three'
import { createRng } from './math'

export interface CityTextureBundle {
  facadeAlbedo: THREE.CanvasTexture
  facadeEmissive: THREE.CanvasTexture
  facadeRoughness: THREE.CanvasTexture
  heroGlassAlbedo: THREE.CanvasTexture
  heroGlassEmissive: THREE.CanvasTexture
  roadAlbedo: THREE.CanvasTexture
  roadRoughness: THREE.CanvasTexture
  dispose: () => void
}

export function createCityTextures(): CityTextureBundle {
  const rng = createRng(2026)

  // 1. Standard Skyscraper Curtain-Wall Facade (512x1024)
  const fw = 512
  const fh = 1024
  const albedoC = document.createElement('canvas')
  albedoC.width = fw
  albedoC.height = fh
  const actx = albedoC.getContext('2d')!

  const emissiveC = document.createElement('canvas')
  emissiveC.width = fw
  emissiveC.height = fh
  const ectx = emissiveC.getContext('2d')!

  const roughC = document.createElement('canvas')
  roughC.width = fw
  roughC.height = fh
  const rctx = roughC.getContext('2d')!

  // Dark anodized aluminum mullions + deep slate glass
  actx.fillStyle = '#0d1422'
  actx.fillRect(0, 0, fw, fh)
  ectx.fillStyle = '#000000'
  ectx.fillRect(0, 0, fw, fh)
  rctx.fillStyle = '#c8c8c8' // mullions rough
  rctx.fillRect(0, 0, fw, fh)

  const cols = 12
  const rows = 32
  const cw = fw / cols
  const rh = fh / rows

  for (let r = 0; r < rows; r++) {
    const floorLitBias = rng() > 0.35 ? 0.55 : 0.14
    const mechanicalFloor = r % 11 === 0

    for (let c = 0; c < cols; c++) {
      const px = c * cw + 3
      const py = r * rh + 4
      const pw = cw - 6
      const ph = rh - 8

      if (mechanicalFloor) {
        actx.fillStyle = '#0b101b'
        actx.fillRect(px, py, pw, ph)
        rctx.fillStyle = '#b4b4b4'
        rctx.fillRect(px, py, pw, ph)
        continue
      }

      // Reflective tinted architectural glass
      const tint = 16 + Math.floor(rng() * 18)
      actx.fillStyle = `rgb(${tint}, ${tint + 12}, ${tint + 30})`
      actx.fillRect(px, py, pw, ph)
      rctx.fillStyle = '#1f1f1f' // glass very glossy
      rctx.fillRect(px, py, pw, ph)

      // Realistic warm-white & cool-office interior lighting
      const lit = rng() < floorLitBias
      if (lit) {
        const temp = rng()
        const bright = 0.32 + rng() * 0.62
        let col = ''
        if (temp < 0.42) {
          col = `rgba(255, 224, 178, ${bright})` // warm interior office
        } else if (temp < 0.78) {
          col = `rgba(196, 222, 255, ${bright * 0.9})` // crisp daylight LED
        } else {
          col = `rgba(155, 198, 255, ${bright * 0.75})` // cool studio blue
        }
        ectx.fillStyle = col
        ectx.fillRect(px + 1, py + 1, pw - 2, ph - 2)

        // Subtle interior ceiling blind band for architectural realism
        ectx.fillStyle = 'rgba(0,0,0,0.28)'
        ectx.fillRect(px + 1, py + 1, pw - 2, Math.max(2, ph * 0.3))
      }
    }
  }

  // 2. Hero Tower Refined Glass Curtain Wall (sleeker silver-blue glazing)
  const ha = document.createElement('canvas')
  ha.width = 512
  ha.height = 512
  const hactx = ha.getContext('2d')!
  const he = document.createElement('canvas')
  he.width = 512
  he.height = 512
  const hectx = he.getContext('2d')!

  hactx.fillStyle = '#141f34'
  hactx.fillRect(0, 0, 512, 512)
  hectx.fillStyle = '#000000'
  hectx.fillRect(0, 0, 512, 512)

  const hCols = 8
  const hRows = 16
  for (let r = 0; r < hRows; r++) {
    const bandLit = r % 4 === 1 || r % 5 === 3
    for (let c = 0; c < hCols; c++) {
      const px = c * (512 / hCols) + 2
      const py = r * (512 / hRows) + 3
      const pw = 512 / hCols - 4
      const ph = 512 / hRows - 6
      const g = hactx.createLinearGradient(px, py, px, py + ph)
      g.addColorStop(0, '#2a3f62')
      g.addColorStop(1, '#121d30')
      hactx.fillStyle = g
      hactx.fillRect(px, py, pw, ph)

      if (bandLit && rng() > 0.25) {
        const cool = rng() > 0.35
        hectx.fillStyle = cool
          ? `rgba(176, 212, 255, ${0.32 + rng() * 0.42})`
          : `rgba(255, 224, 184, ${0.28 + rng() * 0.38})`
        hectx.fillRect(px + 2, py + 2, pw - 4, ph - 4)
      }
    }
    // Crisp architectural horizontal accent louver
    if (r % 4 === 0) {
      hactx.fillStyle = 'rgba(182, 206, 240, 0.32)'
      hactx.fillRect(0, r * (512 / hRows), 512, 2)
    }
  }

  // 3. Twilight Asphalt Road Grid & Damp Reflections
  const rw = 512
  const rh2 = 512
  const roadC = document.createElement('canvas')
  roadC.width = rw
  roadC.height = rh2
  const rdctx = roadC.getContext('2d')!

  const roadRC = document.createElement('canvas')
  roadRC.width = rw
  roadRC.height = rh2
  const rdrctx = roadRC.getContext('2d')!

  rdctx.fillStyle = '#0e121a'
  rdctx.fillRect(0, 0, rw, rh2)
  rdrctx.fillStyle = '#909090'
  rdrctx.fillRect(0, 0, rw, rh2)

  // Fine asphalt grain + subtle damp puddle sheen patches
  for (let i = 0; i < 4500; i++) {
    const x = rng() * rw
    const y = rng() * rh2
    const v = 14 + Math.floor(rng() * 18)
    rdctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`
    rdctx.fillRect(x, y, 2, 2)
  }
  for (let i = 0; i < 18; i++) {
    const cx = rng() * rw
    const cy = rng() * rh2
    const rad = 28 + rng() * 75
    const pg = rdrctx.createRadialGradient(cx, cy, 4, cx, cy, rad)
    pg.addColorStop(0, 'rgba(32, 32, 32, 0.9)') // glossy damp reflection patch
    pg.addColorStop(1, 'rgba(144, 144, 144, 0)')
    rdrctx.fillStyle = pg
    rdrctx.beginPath()
    rdrctx.arc(cx, cy, rad, 0, Math.PI * 2)
    rdrctx.fill()
  }

  // Subtle architectural tile seams + boulevard dashed lane markings
  rdctx.strokeStyle = 'rgba(120, 140, 175, 0.08)'
  rdctx.lineWidth = 2
  for (let i = 0; i < rw; i += 64) {
    rdctx.beginPath()
    rdctx.moveTo(i, 0)
    rdctx.lineTo(i, rh2)
    rdctx.stroke()
    rdctx.beginPath()
    rdctx.moveTo(0, i)
    rdctx.lineTo(rw, i)
    rdctx.stroke()
  }

  const make = (c: HTMLCanvasElement, color: boolean, repX = 1, repY = 1): THREE.CanvasTexture => {
    const t = new THREE.CanvasTexture(c)
    t.wrapS = THREE.RepeatWrapping
    t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repX, repY)
    t.anisotropy = 8
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.needsUpdate = true
    return t
  }

  const facadeAlbedo = make(albedoC, true, 1, 1)
  const facadeEmissive = make(emissiveC, true, 1, 1)
  const facadeRoughness = make(roughC, false, 1, 1)
  const heroGlassAlbedo = make(ha, true, 1, 1.5)
  const heroGlassEmissive = make(he, true, 1, 1.5)
  const roadAlbedo = make(roadC, true, 16, 16)
  const roadRoughness = make(roadRC, false, 16, 16)

  return {
    facadeAlbedo,
    facadeEmissive,
    facadeRoughness,
    heroGlassAlbedo,
    heroGlassEmissive,
    roadAlbedo,
    roadRoughness,
    dispose: () => {
      facadeAlbedo.dispose()
      facadeEmissive.dispose()
      facadeRoughness.dispose()
      heroGlassAlbedo.dispose()
      heroGlassEmissive.dispose()
      roadAlbedo.dispose()
      roadRoughness.dispose()
    },
  }
}
