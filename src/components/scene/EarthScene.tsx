import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { EARTH_POS, EARTH_RADIUS, INDIA_DIR } from '../../utils/cameraPath'
import type { EarthTextureBundle } from '../../utils/earthTextures'

const ATMOS_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const ATMOS_OUTER_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  uniform vec3 uSunDir;

  void main() {
    float rim = pow(clamp(0.68 - dot(vNormal, vViewDir), 0.0, 1.0), 3.6);
    float sunFactor = smoothstep(-0.25, 0.75, dot(vWorldNormal, uSunDir));
    vec3 dayGlow = vec3(0.32, 0.65, 1.0);
    vec3 twilightGlow = vec3(0.68, 0.56, 0.96);
    vec3 col = mix(twilightGlow * 0.45, dayGlow, sunFactor);
    gl_FragColor = vec4(col, rim * (0.28 + sunFactor * 0.78));
  }
`

const ATMOS_INNER_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  uniform vec3 uSunDir;

  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.2);
    float sun = smoothstep(-0.2, 0.65, dot(vWorldNormal, uSunDir));
    vec3 col = mix(vec3(0.24, 0.45, 0.88), vec3(0.56, 0.82, 1.0), sun);
    gl_FragColor = vec4(col, fresnel * (0.2 + sun * 0.42));
  }
`

const NIGHT_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const NIGHT_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  uniform sampler2D uNightMap;
  uniform vec3 uSunDir;
  uniform float uBoost;

  void main() {
    vec3 tex = texture2D(uNightMap, vUv).rgb;
    float nightMask = smoothstep(0.26, -0.28, dot(vWorldNormal, uSunDir));
    // Subtle city lights remain faintly visible across twilight India too
    float twilight = max(nightMask, 0.22 * uBoost);
    vec3 col = tex * vec3(1.12, 0.94, 0.72) * (1.25 + uBoost * 0.7);
    gl_FragColor = vec4(col, max(max(tex.r, tex.g), tex.b) * twilight);
  }
`

interface EarthSceneProps {
  visible: boolean
  textures: EarthTextureBundle
  moonTexture: THREE.CanvasTexture
  indiaHighlightRef: React.MutableRefObject<number>
  showEarthLabel: boolean
  showIndiaLabel: boolean
}

export function EarthScene({
  visible,
  textures,
  moonTexture,
  indiaHighlightRef,
  showEarthLabel,
  showIndiaLabel,
}: EarthSceneProps) {
  const cloudsRef = useRef<THREE.Mesh>(null)
  const moonPivotRef = useRef<THREE.Group>(null)
  const indiaMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const beaconRef = useRef<THREE.Mesh>(null)
  const nightMatRef = useRef<THREE.ShaderMaterial>(null)

  // Key sun direction angled so India sits dramatically along the golden-blue terminator!
  const sunDir = useMemo(() => new THREE.Vector3(-0.78, 0.28, -0.56).normalize(), [])

  const atmosOuterU = useMemo(() => ({ uSunDir: { value: sunDir } }), [sunDir])
  const atmosInnerU = useMemo(() => ({ uSunDir: { value: sunDir } }), [sunDir])
  const nightU = useMemo(
    () => ({
      uNightMap: { value: textures.night },
      uSunDir: { value: sunDir },
      uBoost: { value: 0 },
    }),
    [textures.night, sunDir]
  )

  // Orient beacon disk perpendicular to India's surface normal
  const indiaQuat = useMemo(() => {
    const q = new THREE.Quaternion()
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), INDIA_DIR)
    return q
  }, [])

  const indiaAnchor = useMemo(
    () => INDIA_DIR.clone().multiplyScalar(EARTH_RADIUS * 1.018),
    []
  )

  useFrame(({ clock }, delta) => {
    if (!visible) return
    const t = clock.elapsedTime
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.0085
    }
    if (moonPivotRef.current) {
      moonPivotRef.current.rotation.y = t * 0.045 + 0.8
    }
    const ih = indiaHighlightRef.current
    if (indiaMatRef.current) {
      indiaMatRef.current.opacity = ih * 0.92
    }
    if (nightMatRef.current) {
      nightMatRef.current.uniforms.uBoost.value = ih
    }
    if (beaconRef.current) {
      const pulse = 1 + 0.22 * Math.sin(t * 3.0)
      beaconRef.current.scale.setScalar(pulse)
      ;(beaconRef.current.material as THREE.MeshBasicMaterial).opacity = ih * 0.72
    }
  })

  return (
    <group position={EARTH_POS} visible={visible}>
      {/* Realistic Earth sphere with real world-atlas geography */}
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
        <meshStandardMaterial
          map={textures.albedo}
          roughnessMap={textures.roughness}
          bumpMap={textures.bump}
          bumpScale={0.18}
          roughness={1.0}
          metalness={0.08}
        />
      </mesh>

      {/* Night-side glowing urban light clusters (India shines vividly!) */}
      <mesh scale={1.002}>
        <sphereGeometry args={[EARTH_RADIUS, 72, 72]} />
        <shaderMaterial
          ref={nightMatRef}
          vertexShader={NIGHT_VERT}
          fragmentShader={NIGHT_FRAG}
          uniforms={nightU}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Subtle cyan/silver outline highlight over India during Scene 3 dive */}
      <mesh scale={1.006}>
        <sphereGeometry args={[EARTH_RADIUS, 72, 72]} />
        <meshBasicMaterial
          ref={indiaMatRef}
          map={textures.indiaOutline}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Drifting soft clouds sphere */}
      <mesh ref={cloudsRef} scale={1.016}>
        <sphereGeometry args={[EARTH_RADIUS, 72, 72]} />
        <meshStandardMaterial
          map={textures.clouds}
          transparent
          opacity={0.78}
          roughness={0.9}
          metalness={0}
          depthWrite={false}
        />
      </mesh>

      {/* Rayleigh Fresnel inner haze */}
      <mesh scale={1.022}>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <shaderMaterial
          vertexShader={ATMOS_VERT}
          fragmentShader={ATMOS_INNER_FRAG}
          uniforms={atmosInnerU}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer atmospheric scattering halo */}
      <mesh scale={1.12}>
        <sphereGeometry args={[EARTH_RADIUS, 64, 64]} />
        <shaderMaterial
          vertexShader={ATMOS_VERT}
          fragmentShader={ATMOS_OUTER_FRAG}
          uniforms={atmosOuterU}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Subtle India target ring */}
      <group position={indiaAnchor} quaternion={indiaQuat}>
        <mesh ref={beaconRef}>
          <ringGeometry args={[0.32, 0.39, 48]} />
          <meshBasicMaterial
            color="#a9d4ff"
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {showIndiaLabel && (
          <Html position={[0, 0.85, 0.4]} center style={{ pointerEvents: 'none' }}>
            <div className="flex flex-col items-center whitespace-nowrap select-none">
              <div className="rounded-full border border-[#9cc8ff]/35 bg-[#050c1d]/72 px-3 py-1 backdrop-blur-md">
                <span className="font-display text-[10px] font-medium tracking-[0.26em] text-[#dcebff]">
                  INDIA · 21°N 79°E
                </span>
              </div>
              <div className="h-4 w-px bg-gradient-to-b from-[#9cc8ff]/60 to-transparent" />
            </div>
          </Html>
        )}
      </group>

      {/* Dedicated directional key sunlight for dramatic Earth terminator */}
      <directionalLight
        position={[sunDir.x * 65, sunDir.y * 65, sunDir.z * 65]}
        intensity={2.8}
        color="#fff6e6"
      />

      {/* Orbiting cratered Moon */}
      <group ref={moonPivotRef}>
        <mesh position={[16.5, 2.1, 0]} castShadow receiveShadow>
          <sphereGeometry args={[1.45, 40, 40]} />
          <meshStandardMaterial map={moonTexture} roughness={0.94} metalness={0.02} />
        </mesh>
      </group>

      {/* Earth label during Solar System pass */}
      {showEarthLabel && (
        <Html position={[0, EARTH_RADIUS + 1.5, 0]} center distanceFactor={62} style={{ pointerEvents: 'none' }}>
          <div className="flex flex-col items-center whitespace-nowrap select-none">
            <div className="flex items-center gap-1.5 rounded-full border border-[#9cc8ff]/30 bg-[#050a16]/65 px-2.5 py-0.5 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6cb4ff]" />
              <span className="font-display text-[10px] font-medium tracking-[0.22em] text-white">
                EARTH
              </span>
              <span className="font-mono-tech text-[9px] text-slate-300">1.00 AU</span>
            </div>
            <div className="h-3 w-px bg-gradient-to-b from-[#9cc8ff]/50 to-transparent" />
          </div>
        </Html>
      )}
    </group>
  )
}
