import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { PLANETS, type PlanetInfo } from '../../data/portfolio'

const SUN_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const SUN_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;
  uniform float uTime;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.08 + vec3(uTime * 0.04, -uTime * 0.03, uTime * 0.02);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 q = vPos * 0.55 + vec3(uTime * 0.04, uTime * 0.025, 0.0);
    float plasma = fbm(q);
    float detail = fbm(q * 2.4 - vec3(0.0, uTime * 0.06, 0.0));
    float energy = clamp(plasma * 0.7 + detail * 0.45, 0.0, 1.0);

    vec3 darkSpot = vec3(0.68, 0.24, 0.05);
    vec3 midGold = vec3(0.98, 0.62, 0.22);
    vec3 brightCore = vec3(1.0, 0.94, 0.78);

    vec3 col = mix(darkSpot, midGold, smoothstep(0.22, 0.62, energy));
    col = mix(col, brightCore, smoothstep(0.62, 0.95, energy));

    float rim = 1.0 - max(dot(vNormal, vViewDir), 0.0);
    col += vec3(1.0, 0.52, 0.16) * pow(rim, 2.2) * 0.85;

    gl_FragColor = vec4(col, 1.0);
  }
`

const CORONA_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`

const CORONA_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  uniform vec3 uColor;
  uniform float uPower;
  uniform float uIntensity;
  void main() {
    float rim = pow(clamp(1.0 - abs(dot(vNormal, vViewDir)), 0.0, 1.0), uPower);
    gl_FragColor = vec4(uColor, rim * uIntensity);
  }
`

const ATMOS_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  uniform vec3 uColor;
  void main() {
    float f = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.4);
    gl_FragColor = vec4(uColor, f * 0.52);
  }
`

function PlanetMesh({
  info,
  texture,
  ringTexture,
  showLabels,
}: {
  info: PlanetInfo
  texture: THREE.CanvasTexture
  ringTexture?: THREE.CanvasTexture
  showLabels: boolean
}) {
  const orbitRef = useRef<THREE.Group>(null)
  const spinRef = useRef<THREE.Mesh>(null)

  const ringGeometry = useMemo(() => {
    if (!info.hasRing) return null
    const inner = info.radius * 1.38
    const outer = info.radius * 2.52
    const geo = new THREE.RingGeometry(inner, outer, 96, 1)
    // Remap UVs radially so 1D concentric ring texture wraps seamlessly
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    const v3 = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i)
      const r = v3.length()
      const u = (r - inner) / (outer - inner)
      uv.setXY(i, u, 0.5)
    }
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [info.hasRing, info.radius])

  const atmosUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(info.atmosphereColor || '#8ec5ff') },
    }),
    [info.atmosphereColor]
  )

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const angle = info.baseAngle + t * info.orbitSpeed
    if (orbitRef.current) {
      orbitRef.current.position.set(
        Math.cos(angle) * info.orbitRadius,
        0,
        Math.sin(angle) * info.orbitRadius
      )
    }
    if (spinRef.current) {
      spinRef.current.rotation.y += delta * info.rotationSpeed
    }
  })

  return (
    <group>
      {/* Subtle hairline orbital path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[info.orbitRadius - 0.055, info.orbitRadius + 0.055, 160]} />
        <meshBasicMaterial
          color="#a8c2e8"
          transparent
          opacity={0.11}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group ref={orbitRef}>
        <group rotation={[0, 0, THREE.MathUtils.degToRad(info.tiltDeg)]}>
          <mesh ref={spinRef} castShadow receiveShadow>
            <sphereGeometry args={[info.radius, 56, 56]} />
            <meshStandardMaterial
              map={texture}
              roughness={info.id === 'mercury' || info.id === 'mars' ? 0.92 : 0.78}
              metalness={0.04}
            />
          </mesh>

          {info.atmosphereColor && (
            <mesh scale={1.045}>
              <sphereGeometry args={[info.radius, 40, 40]} />
              <shaderMaterial
                vertexShader={CORONA_VERT}
                fragmentShader={ATMOS_FRAG}
                uniforms={atmosUniforms}
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )}

          {info.hasRing && ringGeometry && ringTexture && (
            <mesh geometry={ringGeometry} receiveShadow castShadow>
              <meshStandardMaterial
                map={ringTexture}
                transparent
                alphaTest={0.02}
                roughness={0.85}
                metalness={0.05}
                side={THREE.DoubleSide}
                opacity={0.94}
              />
            </mesh>
          )}

          {info.id === 'uranus' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[info.radius * 1.48, info.radius * 1.66, 96]} />
              <meshBasicMaterial
                color="#b6dce8"
                transparent
                opacity={0.2}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>

        {showLabels && (
          <Html
            position={[0, info.radius + 1.15, 0]}
            center
            distanceFactor={62}
            style={{ pointerEvents: 'none', transition: 'opacity 0.4s ease' }}
          >
            <div className="flex flex-col items-center whitespace-nowrap select-none">
              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050a16]/65 px-2.5 py-0.5 backdrop-blur-md">
                <span className="h-1 w-1 rounded-full bg-[#9cc8ff]" />
                <span className="font-display text-[10px] font-medium tracking-[0.22em] text-slate-100">
                  {info.name}
                </span>
                <span className="font-mono-tech text-[9px] text-slate-400">
                  {info.distanceAU}
                </span>
              </div>
              <div className="h-3 w-px bg-gradient-to-b from-white/30 to-transparent" />
            </div>
          </Html>
        )}
      </group>
    </group>
  )
}

interface SolarSystemProps {
  visible: boolean
  showLabels: boolean
  planetTextures: Record<string, THREE.CanvasTexture>
}

export function SolarSystem({ visible, showLabels, planetTextures }: SolarSystemProps) {
  const sunMatRef = useRef<THREE.ShaderMaterial>(null)
  const sunUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  const coronaInner = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#ffaf5e') },
      uPower: { value: 2.2 },
      uIntensity: { value: 0.72 },
    }),
    []
  )
  const coronaOuter = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#ff7b38') },
      uPower: { value: 3.4 },
      uIntensity: { value: 0.42 },
    }),
    []
  )

  useFrame(({ clock }) => {
    if (!visible) return
    if (sunMatRef.current) {
      sunMatRef.current.uniforms.uTime.value = clock.elapsedTime
    }
  })

  return (
    <group visible={visible}>
      {/* Realistic rotating Sun at system center */}
      <group position={[0, 0, 0]}>
        <mesh>
          <sphereGeometry args={[8.8, 64, 64]} />
          <shaderMaterial
            ref={sunMatRef}
            vertexShader={SUN_VERT}
            fragmentShader={SUN_FRAG}
            uniforms={sunUniforms}
          />
        </mesh>

        {/* Soft volumetric solar corona shells */}
        <mesh scale={1.18}>
          <sphereGeometry args={[8.8, 48, 48]} />
          <shaderMaterial
            vertexShader={CORONA_VERT}
            fragmentShader={CORONA_FRAG}
            uniforms={coronaInner}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>
        <mesh scale={1.55}>
          <sphereGeometry args={[8.8, 36, 36]} />
          <shaderMaterial
            vertexShader={CORONA_VERT}
            fragmentShader={CORONA_FRAG}
            uniforms={coronaOuter}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Primary solar illumination */}
        <pointLight color="#fff0d6" intensity={420} distance={260} decay={1.25} />
      </group>

      {/* Orbiting planets */}
      {PLANETS.map((planet) => (
        <PlanetMesh
          key={planet.id}
          info={planet}
          texture={planetTextures[planet.id]}
          ringTexture={planet.hasRing ? planetTextures.saturnRing : undefined}
          showLabels={showLabels}
        />
      ))}
    </group>
  )
}
