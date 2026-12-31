import { Component, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import * as THREE from 'three'
import type { SectionId } from '../../data/portfolio'
import { createEarthTextures, type EarthTextureBundle } from '../../utils/earthTextures'
import { createPlanetTextures } from '../../utils/planetTextures'
import { createCityTextures, type CityTextureBundle } from '../../utils/cityTextures'
import { SpaceEnvironment } from './SpaceEnvironment'
import { SolarSystem } from './SolarSystem'
import { EarthScene } from './EarthScene'
import { FuturisticCity } from './FuturisticCity'
import { CameraRig } from './CameraRig'

interface ErrorBoundaryState {
  hasError: boolean
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

interface Experience3DProps {
  targetProgressRef: React.MutableRefObject<number>
  smoothedProgressRef: React.MutableRefObject<number>
  indiaHighlightRef: React.MutableRefObject<number>
  cloudVeilRef: React.MutableRefObject<HTMLDivElement | null>
  activeSection: SectionId | null
  reducedMotion: boolean
  isMobile: boolean
  onLoadProgress: (pct: number, label: string) => void
  onLoadComplete: () => void
  onSceneState: (sceneIndex: number, solar: boolean, earth: boolean, india: boolean, city: boolean) => void
  onSelectSection: (section: SectionId) => void
  onSelectSkill: (skillId: string) => void
}

interface TextureSet {
  earth: EarthTextureBundle
  planets: { map: Record<string, THREE.CanvasTexture>; dispose: () => void }
  city: CityTextureBundle
}

export function Experience3D({
  targetProgressRef,
  smoothedProgressRef,
  indiaHighlightRef,
  cloudVeilRef,
  activeSection,
  reducedMotion,
  isMobile,
  onLoadProgress,
  onLoadComplete,
  onSceneState,
  onSelectSection,
  onSelectSkill,
}: Experience3DProps) {
  const [textures, setTextures] = useState<TextureSet | null>(null)
  const [webglOk, setWebglOk] = useState(true)
  const [vis, setVis] = useState({ space: true, city: false })
  const [labels, setLabels] = useState({
    solar: false,
    earth: false,
    india: false,
    city: false,
  })

  // Check WebGL capability gracefully
  useEffect(() => {
    try {
      const c = document.createElement('canvas')
      const gl = c.getContext('webgl2') || c.getContext('webgl')
      if (!gl) setWebglOk(false)
    } catch {
      setWebglOk(false)
    }
  }, [])

  // Progressive non-blocking procedural asset build with real progress updates
  useEffect(() => {
    if (!webglOk) {
      onLoadProgress(100, 'Ready')
      onLoadComplete()
      return
    }
    let cancelled = false
    let built: TextureSet | null = null

    const run = async () => {
      const tick = () => new Promise((r) => setTimeout(r, 45))
      onLoadProgress(18, 'Synthesizing starfield & deep space nebulae')
      await tick()
      if (cancelled) return

      onLoadProgress(42, 'Mapping Earth continents & India topography')
      await tick()
      const earth = createEarthTextures(isMobile)
      if (cancelled) {
        earth.dispose()
        return
      }

      onLoadProgress(68, 'Generating Solar System planetary surfaces')
      await tick()
      const planets = createPlanetTextures()
      if (cancelled) {
        earth.dispose()
        planets.dispose()
        return
      }

      onLoadProgress(88, 'Constructing twilight metropolis architecture')
      await tick()
      const city = createCityTextures()
      if (cancelled) {
        earth.dispose()
        planets.dispose()
        city.dispose()
        return
      }

      built = { earth, planets, city }
      setTextures(built)
      onLoadProgress(100, 'Initializing cinematic camera rig')
      setTimeout(() => {
        if (!cancelled) onLoadComplete()
      }, 280)
    }

    void run()
    return () => {
      cancelled = true
      if (built) {
        built.earth.dispose()
        built.planets.dispose()
        built.city.dispose()
      }
    }
  }, [isMobile, onLoadComplete, onLoadProgress, webglOk])

  const fallbackUI = (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-b from-[#040916] via-[#09142b] to-[#02040a] p-6 text-center">
      <div className="glass-panel max-w-md rounded-2xl p-8">
        <p className="font-mono-tech text-xs tracking-[0.26em] text-[#8ec5ff] uppercase">
          Interactive Mode Fallback
        </p>
        <h2 className="font-display mt-3 text-2xl font-semibold text-white">
          SURYANSH YADAV
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Your browser does not currently expose WebGL 3D acceleration. You can still explore every portfolio section using the navigation bar and scroll controls.
        </p>
      </div>
    </div>
  )

  if (!webglOk) return fallbackUI

  return (
    <CanvasErrorBoundary fallback={fallbackUI}>
      <div className="fixed inset-0 z-0">
        {textures && (
          <Canvas
            shadows={!isMobile}
            dpr={isMobile ? [1, 1.35] : [1, 2]}
            camera={{ position: [-12, 16, 128], fov: 46, near: 0.25, far: 950 }}
            gl={{
              antialias: !isMobile,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.12,
              powerPreference: 'high-performance',
            }}
          >
            <color attach="background" args={['#02040a']} />
            <fog attach="fog" args={['#02040a', 260, 680]} />
            <ambientLight intensity={0.22} color="#a9c2eb" />

            <CameraRig
              targetProgressRef={targetProgressRef}
              smoothedProgressRef={smoothedProgressRef}
              indiaHighlightRef={indiaHighlightRef}
              cloudVeilRef={cloudVeilRef}
              activeSection={activeSection}
              reducedMotion={reducedMotion}
              onSceneState={(idx, solar, earth, india, city) => {
                setLabels({ solar, earth, india, city })
                onSceneState(idx, solar, earth, india, city)
              }}
              onVisibilityChange={(space, city) => setVis({ space, city })}
            />

            <SpaceEnvironment visible={vis.space} isMobile={isMobile} />
            <SolarSystem
              visible={vis.space}
              showLabels={labels.solar}
              planetTextures={textures.planets.map}
            />
            <EarthScene
              visible={vis.space}
              textures={textures.earth}
              moonTexture={textures.planets.map.moon}
              indiaHighlightRef={indiaHighlightRef}
              showEarthLabel={labels.earth}
              showIndiaLabel={labels.india}
            />
            <FuturisticCity
              visible={vis.city}
              showLabels={labels.city}
              textures={textures.city}
              isMobile={isMobile}
              activeSection={activeSection}
              onSelectSection={onSelectSection}
              onSelectSkill={onSelectSkill}
            />

            {/* Procedural HDR reflections for glass skyscrapers, titanium spires, and wet asphalt */}
            <Environment resolution={256} frames={1} environmentIntensity={0.46}>
              <Lightformer
                form="ring"
                intensity={2.2}
                color="#9cc8ff"
                scale={22}
                position={[0, 14, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={2.8}
                color="#dbe9ff"
                scale={[30, 8, 1]}
                position={[18, 9, 18]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                color="#8c9ef0"
                scale={[26, 6, 1]}
                position={[-20, 6, -16]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={0.9}
                color="#ffe1bd"
                scale={[18, 4, 1]}
                position={[0, 2, -24]}
                target={[0, 0, 0]}
              />
            </Environment>

            {!isMobile && <CinematicBloom />}
          </Canvas>
        )}
      </div>
    </CanvasErrorBoundary>
  )
}

function CinematicBloom() {
  const { gl, scene, camera, size } = useThree()

  const composer = useMemo(() => {
    const comp = new EffectComposer(gl)
    comp.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.24, // restrained cinematic glow
      0.42, // soft radius
      0.88  // only bright highlights bloom (Sun, taillights, beacons, rims)
    )
    comp.addPass(bloom)
    comp.addPass(new OutputPass())
    return comp
  }, [gl, scene, camera])

  useEffect(() => {
    composer.setSize(size.width, size.height)
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  }, [composer, size.width, size.height])

  useEffect(() => {
    return () => {
      composer.dispose()
    }
  }, [composer])

  useFrame(() => {
    composer.render()
  }, 1)

  return null
}
