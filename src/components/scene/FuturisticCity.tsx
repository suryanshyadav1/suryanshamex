import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { CITY_ORIGIN_Y, DISTRICTS, type SectionId } from '../../data/portfolio'
import type { CityTextureBundle } from '../../utils/cityTextures'
import { createRng } from '../../utils/math'
import { audioEngine } from '../../utils/audioEngine'
import { SkillCards3D } from './SkillCards3D'

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  uniform float uOriginY;
  void main() {
    float h = normalize(vWorldPos - vec3(0.0, uOriginY, 0.0)).y;
    vec3 horizon = vec3(0.11, 0.19, 0.34);
    vec3 mid = vec3(0.04, 0.08, 0.17);
    vec3 zenith = vec3(0.012, 0.024, 0.058);
    vec3 col = mix(horizon, mid, smoothstep(-0.02, 0.25, h));
    col = mix(col, zenith, smoothstep(0.22, 0.78, h));
    // Subtle silver-violet twilight band along horizon
    float glow = exp(-abs(h - 0.03) * 14.0) * 0.22;
    col += vec3(0.32, 0.44, 0.72) * glow;
    gl_FragColor = vec4(col, 1.0);
  }
`

interface CarSeed {
  axis: 'x' | 'z'
  lane: number
  offset: number
  speed: number
  dir: 1 | -1
}

function TrafficStream({ visible }: { visible: boolean }) {
  const count = 88
  const headRef = useRef<THREE.InstancedMesh>(null)
  const tailRef = useRef<THREE.InstancedMesh>(null)
  const bodyRef = useRef<THREE.InstancedMesh>(null)

  const cars = useMemo<CarSeed[]>(() => {
    const rng = createRng(8842)
    const list: CarSeed[] = []
    for (let i = 0; i < count; i++) {
      const axis = i < 52 ? 'z' : 'x'
      const dir: 1 | -1 = rng() > 0.5 ? 1 : -1
      const zRoads = [-56, -16, 26]
      const lane =
        axis === 'z'
          ? (dir === 1 ? -3.2 : 3.2) + (rng() > 0.5 ? -1.4 : 1.4)
          : zRoads[i % zRoads.length] + (dir === 1 ? -2.2 : 2.2)
      list.push({
        axis,
        lane,
        offset: (rng() - 0.5) * 260,
        speed: 14 + rng() * 16,
        dir,
      })
    }
    return list
  }, [])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ clock }) => {
    if (!visible || !headRef.current || !tailRef.current || !bodyRef.current) return
    const t = clock.elapsedTime
    for (let i = 0; i < cars.length; i++) {
      const c = cars[i]
      const span = 280
      const raw = (c.offset + c.dir * c.speed * t + span * 10) % span
      const p = raw - span / 2

      if (c.axis === 'z') {
        dummy.position.set(c.lane, 0.42, p)
        dummy.rotation.set(0, c.dir === 1 ? 0 : Math.PI, 0)
      } else {
        dummy.position.set(p, 0.42, c.lane)
        dummy.rotation.set(0, c.dir === 1 ? Math.PI / 2 : -Math.PI / 2, 0)
      }
      dummy.scale.set(1.1, 0.42, 2.3)
      dummy.updateMatrix()
      bodyRef.current.setMatrixAt(i, dummy.matrix)

      // Headlights at front
      const front = 1.18
      dummy.position.x += c.axis === 'x' ? c.dir * front : 0
      dummy.position.z += c.axis === 'z' ? c.dir * front : 0
      dummy.position.y = 0.46
      dummy.scale.set(0.88, 0.16, 0.16)
      dummy.updateMatrix()
      headRef.current.setMatrixAt(i, dummy.matrix)

      // Taillights at rear
      const back = -2.36
      dummy.position.x += c.axis === 'x' ? c.dir * back : 0
      dummy.position.z += c.axis === 'z' ? c.dir * back : 0
      dummy.scale.set(0.86, 0.15, 0.14)
      dummy.updateMatrix()
      tailRef.current.setMatrixAt(i, dummy.matrix)
    }
    bodyRef.current.instanceMatrix.needsUpdate = true
    headRef.current.instanceMatrix.needsUpdate = true
    tailRef.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#121826" metalness={0.82} roughness={0.28} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#fff3d6" />
      </instancedMesh>
      <instancedMesh ref={tailRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ff4a5e" />
      </instancedMesh>
    </group>
  )
}

interface BackgroundTower {
  x: number
  z: number
  w: number
  d: number
  h: number
  hasCap: boolean
  hasBeacon: boolean
}

function SurroundingSkyline({ textures, isMobile }: { textures: CityTextureBundle; isMobile: boolean }) {
  const towers = useMemo<BackgroundTower[]>(() => {
    const rng = createRng(5512)
    const list: BackgroundTower[] = []
    const target = isMobile ? 54 : 88

    let attempts = 0
    while (list.length < target && attempts < 600) {
      attempts++
      const x = (rng() - 0.5) * 260
      const z = -150 + rng() * 235

      // Keep central boulevard clear (x between -16 and +16)
      if (Math.abs(x) < 16) continue
      // Keep cross avenues clear
      if (Math.abs(z - 26) < 10 || Math.abs(z + 16) < 10 || Math.abs(z + 56) < 10) continue

      // Keep clear buffer around every hero building district
      let nearHero = false
      for (const d of DISTRICTS) {
        const dx = x - d.position[0]
        const dz = z - d.position[2]
        if (Math.sqrt(dx * dx + dz * dz) < 22) {
          nearHero = true
          break
        }
      }
      if (nearHero) continue

      const dist = Math.sqrt(x * x + (z + 20) * (z + 20))
      const heightBoost = Math.max(0.45, 1.35 - dist / 165)
      const w = 8 + rng() * 12
      const d = 8 + rng() * 12
      const h = (14 + Math.pow(rng(), 1.35) * 44) * heightBoost

      list.push({
        x,
        z,
        w,
        d,
        h,
        hasCap: rng() > 0.45,
        hasBeacon: h > 36 && rng() > 0.5,
      })
    }
    return list
  }, [isMobile])

  const { towerMaterials, roofMat } = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({
      map: textures.facadeAlbedo,
      emissiveMap: textures.facadeEmissive,
      emissive: new THREE.Color('#dde8ff'),
      emissiveIntensity: 0.62,
      roughnessMap: textures.facadeRoughness,
      roughness: 0.45,
      metalness: 0.74,
    })
    const roof = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0f1625'),
      roughness: 0.55,
      metalness: 0.68,
    })
    return {
      towerMaterials: [side, side, roof, roof, side, side],
      roofMat: roof,
    }
  }, [textures])

  useEffect(() => {
    return () => {
      towerMaterials[0].dispose()
      roofMat.dispose()
    }
  }, [towerMaterials, roofMat])

  return (
    <group>
      {towers.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          {/* Main curtain-wall shaft with clean metallic roof (no windows on top) */}
          <mesh position={[0, t.h / 2, 0]} material={towerMaterials} castShadow receiveShadow>
            <boxGeometry args={[t.w, t.h, t.d]} />
          </mesh>
          {/* Architectural parapet edge */}
          <mesh position={[0, t.h + 0.18, 0]} material={roofMat}>
            <boxGeometry args={[t.w + 0.25, 0.36, t.d + 0.25]} />
          </mesh>
          {/* Architectural setback crown */}
          {t.hasCap && (
            <mesh position={[0, t.h + 1.9, 0]}>
              <boxGeometry args={[t.w * 0.72, 3.4, t.d * 0.72]} />
              <meshStandardMaterial color="#152036" metalness={0.85} roughness={0.28} />
            </mesh>
          )}
          {/* Subtle rooftop helipad ring on select flat-top tall towers */}
          {!t.hasCap && t.h > 24 && i % 4 === 0 && (
            <mesh position={[0, t.h + 0.39, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[Math.min(t.w, t.d) * 0.24, Math.min(t.w, t.d) * 0.31, 28]} />
              <meshBasicMaterial color="#9cc8ff" transparent opacity={0.45} side={THREE.DoubleSide} />
            </mesh>
          )}
          {/* Subtle rooftop aviation beacon */}
          {t.hasBeacon && (
            <group position={[0, t.h + (t.hasCap ? 3.8 : 0.4), 0]}>
              <mesh position={[0, 3.2, 0]}>
                <cylinderGeometry args={[0.08, 0.14, 6.4, 6]} />
                <meshStandardMaterial color="#70809c" metalness={0.9} roughness={0.3} />
              </mesh>
              <mesh position={[0, 6.5, 0]}>
                <sphereGeometry args={[0.26, 8, 8]} />
                <meshBasicMaterial color="#ff4455" />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  )
}

interface HeroBuildingProps {
  sectionId: SectionId
  indexLabel: string
  title: string
  buildingName: string
  position: [number, number, number]
  accent: string
  isHovered: boolean
  isActive: boolean
  showLabels: boolean
  onHover: (id: SectionId | null) => void
  onSelect: (id: SectionId) => void
  children: React.ReactNode
}

function HeroBuildingFrame({
  sectionId,
  indexLabel,
  title,
  buildingName,
  position,
  accent,
  isHovered,
  isActive,
  showLabels,
  onHover,
  onSelect,
  children,
}: HeroBuildingProps) {
  const glow = isHovered || isActive ? 1 : 0.28

  return (
    <group
      position={[position[0], 0, position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover(sectionId)
        document.body.style.cursor = 'pointer'
        audioEngine.playChime(440)
      }}
      onPointerOut={() => {
        onHover(null)
        document.body.style.cursor = 'auto'
      }}
      onClick={(e) => {
        e.stopPropagation()
        audioEngine.playChime(587.33)
        onSelect(sectionId)
      }}
    >
      {/* Illuminated architectural podium plinth */}
      <mesh position={[0, 0.45, 0]} receiveShadow>
        <boxGeometry args={[17, 0.9, 17]} />
        <meshStandardMaterial color="#101829" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.8, 8.2, 64]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={glow * 0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      {children}

      {showLabels && (
        <Html
          position={[0, sectionId === 'projects' ? 19.5 : sectionId === 'contact' ? 54 : 38.5, 0]}
          center
          distanceFactor={66}
          style={{ pointerEvents: 'auto' }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              audioEngine.playChime(587.33)
              onSelect(sectionId)
            }}
            className={`group flex flex-col items-center cursor-pointer transition-transform duration-300 ${
              isHovered || isActive ? 'scale-110' : 'scale-100 opacity-90 hover:opacity-100'
            }`}
          >
            <div
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-xl transition-colors ${
                isActive || isHovered
                  ? 'border-[#9cc8ff]/65 bg-[#0b152a]/88 shadow-[0_0_24px_rgba(142,197,255,0.28)]'
                  : 'border-white/18 bg-[#050b18]/72'
              }`}
            >
              <span className="font-mono-tech text-[9px] text-[#9cc8ff]">{indexLabel}</span>
              <span className="font-display text-[11px] font-semibold tracking-[0.2em] text-white whitespace-nowrap">
                {title}
              </span>
            </div>
            <span className="mt-1 font-sans text-[9px] tracking-[0.18em] text-slate-300/80 uppercase whitespace-nowrap">
              {buildingName}
            </span>
            <div className="mt-0.5 h-5 w-px bg-gradient-to-b from-[#9cc8ff]/55 to-transparent" />
          </button>
        </Html>
      )}
    </group>
  )
}

interface FuturisticCityProps {
  visible: boolean
  showLabels: boolean
  textures: CityTextureBundle
  isMobile: boolean
  activeSection: SectionId | null
  onSelectSection: (section: SectionId) => void
  onSelectSkill: (skillId: string) => void
}

export function FuturisticCity({
  visible,
  showLabels,
  textures,
  isMobile,
  activeSection,
  onSelectSection,
  onSelectSkill,
}: FuturisticCityProps) {
  const [hovered, setHovered] = useState<SectionId | null>(null)
  const [portrait1, setPortrait1] = useState<THREE.Texture | null>(null)
  const [portrait2, setPortrait2] = useState<THREE.Texture | null>(null)
  const beaconRef = useRef<THREE.Mesh>(null)
  const skyUniforms = useMemo(() => ({ uOriginY: { value: CITY_ORIGIN_Y } }), [])

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    let active = true
    let tex1: THREE.Texture | null = null
    let tex2: THREE.Texture | null = null

    const base = import.meta.env.BASE_URL
    loader.load(`${base}images/suryansh-portrait-1.jpg`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      tex.needsUpdate = true
      tex1 = tex
      if (active) setPortrait1(tex)
    })

    loader.load(`${base}images/suryansh-portrait-2.jpg`, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 8
      // Gently trim the very bottom camera watermark band
      tex.repeat.set(1, 0.92)
      tex.offset.set(0, 0.08)
      tex.needsUpdate = true
      tex2 = tex
      if (active) setPortrait2(tex)
    })

    return () => {
      active = false
      document.body.style.cursor = 'auto'
      tex1?.dispose()
      tex2?.dispose()
    }
  }, [])

  useFrame(({ clock }) => {
    if (!visible) return
    if (beaconRef.current) {
      const p = 0.6 + 0.4 * Math.sin(clock.elapsedTime * 2.4)
      beaconRef.current.scale.setScalar(0.9 + p * 0.4)
    }
  })

  const glassMat = {
    map: textures.heroGlassAlbedo,
    emissiveMap: textures.heroGlassEmissive,
    emissive: '#d8e6ff',
    emissiveIntensity: 0.72,
    metalness: 0.88,
    roughness: 0.18,
  }

  return (
    <group position={[0, CITY_ORIGIN_Y, 0]} visible={visible}>
      {/* Atmospheric twilight sky dome */}
      <mesh>
        <sphereGeometry args={[320, 40, 28]} />
        <shaderMaterial
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* City twilight illumination */}
      <hemisphereLight color="#6c92c9" groundColor="#141d30" intensity={0.72} />
      <directionalLight
        position={[55, 95, 70]}
        intensity={1.55}
        color="#c6d9ff"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-60, 42, -55]} intensity={0.65} color="#8f9be8" />
      <pointLight position={[0, 26, -24]} intensity={120} distance={130} color="#7ea8ff" />

      {/* Ground wet asphalt & reflective plaza grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -25]} receiveShadow>
        <planeGeometry args={[960, 960]} />
        <meshStandardMaterial
          map={textures.roadAlbedo}
          roughnessMap={textures.roadRoughness}
          roughness={0.52}
          metalness={0.42}
        />
      </mesh>

      {/* Central Grand Boulevard & illuminated median */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, -22]}>
        <planeGeometry args={[14, 240]} />
        <meshStandardMaterial color="#0b1019" roughness={0.32} metalness={0.52} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, -22]}>
        <planeGeometry args={[0.28, 220]} />
        <meshBasicMaterial color="#8ec5ff" transparent opacity={0.42} />
      </mesh>

      {/* Cross boulevards */}
      {[-56, -16, 26].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, z]}>
          <planeGeometry args={[280, 10]} />
          <meshStandardMaterial color="#0a0f18" roughness={0.34} metalness={0.48} />
        </mesh>
      ))}

      {/* Street lamp pools along central boulevard */}
      {Array.from({ length: 12 }).map((_, i) => {
        const z = 58 - i * 14
        return (
          <group key={i}>
            {[-7.5, 7.5].map((x) => (
              <group key={x} position={[x, 0, z]}>
                <mesh position={[0, 3.1, 0]}>
                  <cylinderGeometry args={[0.09, 0.12, 6.2, 6]} />
                  <meshStandardMaterial color="#2a364d" metalness={0.85} roughness={0.3} />
                </mesh>
                <mesh position={[x > 0 ? -0.5 : 0.5, 6.1, 0]}>
                  <boxGeometry args={[1.1, 0.14, 0.25]} />
                  <meshBasicMaterial color="#e8f1ff" />
                </mesh>
              </group>
            ))}
          </group>
        )
      })}

      {/* Live traffic headlight/taillight streams */}
      <TrafficStream visible={visible} />

      {/* Surrounding skyline towers */}
      <SurroundingSkyline textures={textures} isMobile={isMobile} />

      {/* 1. ABOUT ME — Aether Spire */}
      <HeroBuildingFrame
        sectionId="about"
        indexLabel={DISTRICTS[0].index}
        title={DISTRICTS[0].name}
        buildingName={DISTRICTS[0].buildingTitle}
        position={DISTRICTS[0].position}
        accent={DISTRICTS[0].accent}
        isHovered={hovered === 'about'}
        isActive={activeSection === 'about'}
        showLabels={showLabels}
        onHover={setHovered}
        onSelect={onSelectSection}
      >
        <mesh position={[0, 14, 0]} castShadow>
          <boxGeometry args={[10.5, 26, 10.5]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        <mesh position={[0, 29, 0]} castShadow>
          <boxGeometry args={[7.4, 8, 7.4]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        <mesh position={[0, 33.2, 0]}>
          <boxGeometry args={[7.6, 0.4, 7.6]} />
          <meshStandardMaterial color="#0f1625" metalness={0.85} roughness={0.35} />
        </mesh>
        {/* Illuminated sky-terrace rings */}
        {[12, 24.5, 33].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[y > 28 ? 7.8 : 11.1, 0.32, y > 28 ? 7.8 : 11.1]} />
            <meshBasicMaterial color="#a8d1ff" />
          </mesh>
        ))}
        {/* Twin diagonal silver spires */}
        <mesh position={[-1.8, 35.5, 0]}>
          <cylinderGeometry args={[0.08, 0.38, 7, 8]} />
          <meshStandardMaterial color="#cfd9e8" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[1.8, 34.5, 0]}>
          <cylinderGeometry args={[0.06, 0.28, 5, 8]} />
          <meshStandardMaterial color="#cfd9e8" metalness={0.92} roughness={0.18} />
        </mesh>
        {/* Suryansh Yadav illuminated portrait facade walls (9:16 exact aspect) */}
        {portrait1 && (
          <>
            <group position={[0, 14.5, 5.36]}>
              <mesh position={[0, 0, -0.06]}>
                <boxGeometry args={[9.2, 16.2, 0.14]} />
                <meshStandardMaterial color="#0b1220" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[8.6, 15.3]} />
                <meshBasicMaterial map={portrait1} toneMapped={false} />
              </mesh>
            </group>
            <group position={[5.36, 14.5, 0]} rotation={[0, Math.PI / 2, 0]}>
              <mesh position={[0, 0, -0.06]}>
                <boxGeometry args={[9.2, 16.2, 0.14]} />
                <meshStandardMaterial color="#0b1220" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[8.6, 15.3]} />
                <meshBasicMaterial map={portrait1} toneMapped={false} />
              </mesh>
            </group>
          </>
        )}
      </HeroBuildingFrame>

      {/* 2. SKILLS — Quantum Tech Tower + Orbiting 3D Tech Cards */}
      <HeroBuildingFrame
        sectionId="skills"
        indexLabel={DISTRICTS[1].index}
        title={DISTRICTS[1].name}
        buildingName={DISTRICTS[1].buildingTitle}
        position={DISTRICTS[1].position}
        accent={DISTRICTS[1].accent}
        isHovered={hovered === 'skills'}
        isActive={activeSection === 'skills'}
        showLabels={showLabels}
        onHover={setHovered}
        onSelect={onSelectSection}
      >
        <mesh position={[0, 6.5, 0]} castShadow>
          <cylinderGeometry args={[5.4, 6.2, 12, 8]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        <mesh position={[0.6, 16, -0.4]} rotation={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[9.2, 8.2, 9.2]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        <mesh position={[-0.6, 25.5, 0.4]} rotation={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[7.8, 9.6, 7.8]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        {[12.2, 20.4, 30.4].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[4.4, 5.1, 32]} />
            <meshBasicMaterial color="#9aa7ff" side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* Orbiting interactive 3D tech emblem cards */}
        <SkillCards3D
          center={[0, 20.5, 0]}
          onSelectSkill={onSelectSkill}
          visible={visible}
        />
      </HeroBuildingFrame>

      {/* 3. PROJECTS — Innovation Pavilion */}
      <HeroBuildingFrame
        sectionId="projects"
        indexLabel={DISTRICTS[2].index}
        title={DISTRICTS[2].name}
        buildingName={DISTRICTS[2].buildingTitle}
        position={DISTRICTS[2].position}
        accent={DISTRICTS[2].accent}
        isHovered={hovered === 'projects'}
        isActive={activeSection === 'projects'}
        showLabels={showLabels}
        onHover={setHovered}
        onSelect={onSelectSection}
      >
        {/* Sculptural curved museum base */}
        <mesh position={[0, 5.2, 0]} castShadow>
          <cylinderGeometry args={[7.6, 8.8, 9, 24]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        {/* Cantilevered architectural roof canopy */}
        <mesh position={[0, 10.6, 1.2]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[19, 1.2, 16.5]} />
          <meshStandardMaterial color="#1f2c44" metalness={0.86} roughness={0.24} />
        </mesh>
        <mesh position={[0, 10.05, 9.1]}>
          <boxGeometry args={[18.2, 0.22, 0.22]} />
          <meshBasicMaterial color="#dce8ff" />
        </mesh>
        {/* Showcase glass monoliths on terrace */}
        {[-5, 0, 5].map((x, idx) => (
          <mesh key={x} position={[x, 12.8 + idx * 0.5, 0]} castShadow>
            <boxGeometry args={[2.2, 3.8 + idx * 1.1, 0.6]} />
            <meshStandardMaterial
              color="#192a48"
              emissive="#8ec5ff"
              emissiveIntensity={0.42}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}
      </HeroBuildingFrame>

      {/* 4. EXPERIENCE — Apex Executive Center (Twin Towers + Skybridge) */}
      <HeroBuildingFrame
        sectionId="experience"
        indexLabel={DISTRICTS[3].index}
        title={DISTRICTS[3].name}
        buildingName={DISTRICTS[3].buildingTitle}
        position={DISTRICTS[3].position}
        accent={DISTRICTS[3].accent}
        isHovered={hovered === 'experience'}
        isActive={activeSection === 'experience'}
        showLabels={showLabels}
        onHover={setHovered}
        onSelect={onSelectSection}
      >
        <mesh position={[-4.2, 15.5, 0]} castShadow>
          <boxGeometry args={[5.8, 30, 9.2]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        <mesh position={[4.2, 13.5, 0]} castShadow>
          <boxGeometry args={[5.8, 26, 9.2]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        {/* Illuminated glass sky-bridge connecting twin wings */}
        <mesh position={[0, 18.5, 0]} castShadow>
          <boxGeometry args={[4.4, 3.2, 4.8]} />
          <meshStandardMaterial
            color="#1c2f4f"
            emissive="#b6d4ff"
            emissiveIntensity={0.55}
            metalness={0.9}
            roughness={0.14}
          />
        </mesh>
        <mesh position={[-4.2, 30.8, 0]}>
          <boxGeometry args={[6.1, 0.35, 9.5]} />
          <meshBasicMaterial color="#9cc8ff" />
        </mesh>
        <mesh position={[-4.2, 30.55, 0]}>
          <boxGeometry args={[5.9, 0.3, 9.3]} />
          <meshStandardMaterial color="#0f1625" metalness={0.85} roughness={0.35} />
        </mesh>
        <mesh position={[4.2, 26.65, 0]}>
          <boxGeometry args={[5.9, 0.35, 9.3]} />
          <meshStandardMaterial color="#0f1625" metalness={0.85} roughness={0.35} />
        </mesh>
      </HeroBuildingFrame>

      {/* 5. CONTACT — Horizon Comm Tower (Landmark Boulevard Vista) */}
      <HeroBuildingFrame
        sectionId="contact"
        indexLabel={DISTRICTS[4].index}
        title={DISTRICTS[4].name}
        buildingName={DISTRICTS[4].buildingTitle}
        position={DISTRICTS[4].position}
        accent={DISTRICTS[4].accent}
        isHovered={hovered === 'contact'}
        isActive={activeSection === 'contact'}
        showLabels={showLabels}
        onHover={setHovered}
        onSelect={onSelectSection}
      >
        {/* Tapered octagonal landmark core */}
        <mesh position={[0, 17, 0]} castShadow>
          <cylinderGeometry args={[3.4, 6.2, 33, 8]} />
          <meshStandardMaterial {...glassMat} />
        </mesh>
        {/* Observation sky-pod */}
        <mesh position={[0, 34.5, 0]} castShadow>
          <cylinderGeometry args={[7.4, 5.6, 3.4, 32]} />
          <meshStandardMaterial
            color="#1a2944"
            emissive="#b2cbff"
            emissiveIntensity={0.48}
            metalness={0.9}
            roughness={0.16}
          />
        </mesh>
        <mesh position={[0, 34.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[7.35, 7.65, 64]} />
          <meshBasicMaterial color="#dce8ff" side={THREE.DoubleSide} />
        </mesh>
        {/* Soaring communication spire mast */}
        <mesh position={[0, 44.5, 0]}>
          <cylinderGeometry args={[0.14, 0.85, 18, 12]} />
          <meshStandardMaterial color="#cfd9e8" metalness={0.95} roughness={0.16} />
        </mesh>
        {/* Pulsing subtle signal beacon */}
        <mesh ref={beaconRef} position={[0, 53.8, 0]}>
          <sphereGeometry args={[0.55, 16, 16]} />
          <meshBasicMaterial color="#b2d2ff" />
        </mesh>
        {/* Suryansh Yadav illuminated portrait billboard on landmark tower front wall (3:4 cropped ratio) */}
        {portrait2 && (
          <group position={[0, 17, 5.45]}>
            <mesh position={[0, 0, -0.14]}>
              <boxGeometry args={[9.4, 11.6, 0.28]} />
              <meshStandardMaterial color="#0b1220" metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0, 5.95, 0.02]}>
              <boxGeometry args={[9.5, 0.16, 0.18]} />
              <meshBasicMaterial color="#9cc8ff" />
            </mesh>
            <mesh position={[0, -5.95, 0.02]}>
              <boxGeometry args={[9.5, 0.16, 0.18]} />
              <meshBasicMaterial color="#9cc8ff" />
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <planeGeometry args={[8.8, 10.8]} />
              <meshBasicMaterial map={portrait2} toneMapped={false} />
            </mesh>
          </group>
        )}
      </HeroBuildingFrame>
    </group>
  )
}
