import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createRng } from '../../utils/math'

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.84 + 0.16 * sin(uTime * 1.3 + position.x * 0.17 + position.y * 0.23);
    vAlpha = twinkle;
    gl_PointSize = clamp(aSize * uPixelRatio * (260.0 / max(1.0, -mvPos.z)), 1.0, 5.5);
    gl_Position = projectionMatrix * mvPos;
  }
`

const STAR_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c) * 2.0;
    if (d > 1.0) discard;
    float core = pow(1.0 - d, 2.2);
    float halo = exp(-d * d * 4.5) * 0.45;
    gl_FragColor = vec4(vColor, (core + halo) * vAlpha);
  }
`

const NEBULA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const NEBULA_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uSeed;
  uniform float uOpacity;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p *= 2.04;
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered) * 2.0;
    float mask = smoothstep(1.0, 0.1, dist);
    float n = fbm(vUv * 3.8 + vec2(uSeed, uTime * 0.008));
    float n2 = fbm(vUv * 6.5 - vec2(uSeed * 0.7, -uTime * 0.006));
    float density = smoothstep(0.32, 0.85, n * 0.65 + n2 * 0.45) * mask;
    vec3 col = mix(uColorA, uColorB, n2);
    gl_FragColor = vec4(col, density * uOpacity);
  }
`

interface SpaceEnvironmentProps {
  visible: boolean
  isMobile: boolean
}

export function SpaceEnvironment({ visible, isMobile }: SpaceEnvironmentProps) {
  const starMatRef = useRef<THREE.ShaderMaterial>(null)
  const nebRefA = useRef<THREE.ShaderMaterial>(null)
  const nebRefB = useRef<THREE.ShaderMaterial>(null)
  const nebRefC = useRef<THREE.ShaderMaterial>(null)
  const groupRef = useRef<THREE.Group>(null)

  const { geometry, uniforms } = useMemo(() => {
    const rng = createRng(42077)
    const count = isMobile ? 2800 : 5800
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)

    const palette = [
      new THREE.Color('#bfd8ff'), // blue-white O/B
      new THREE.Color('#e8efff'), // crisp silver-white A
      new THREE.Color('#ffffff'), // pure white
      new THREE.Color('#f7e8ce'), // warm cream G
      new THREE.Color('#e4d6ff'), // subtle distant violet-silver
      new THREE.Color('#ffd3a1'), // rare amber giant K
    ]

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const inBand = i < count * 0.38
      let x = 0
      let y = 0
      let z = 0

      if (inBand) {
        // Milky Way tilted galactic dust ribbon
        const theta = rng() * Math.PI * 2
        const r = 180 + rng() * 210
        const spread = (rng() + rng() - 1) * 44
        const bx = Math.cos(theta) * r
        const by = spread
        const bz = Math.sin(theta) * r
        // Tilt ~28 degrees
        x = bx
        y = by * 0.88 + bz * 0.47
        z = -by * 0.47 + bz * 0.88
      } else {
        // Deep spherical shell
        const r = 190 + rng() * 240
        const u = rng()
        const v = rng()
        const theta = u * 2.0 * Math.PI
        const phi = Math.acos(2.0 * v - 1.0)
        x = r * Math.sin(phi) * Math.cos(theta)
        y = r * Math.sin(phi) * Math.sin(theta)
        z = r * Math.cos(phi)
      }

      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z

      const col = palette[Math.floor(Math.pow(rng(), 1.15) * palette.length)]
      const brightness = inBand ? 0.5 + rng() * 0.5 : 0.42 + rng() * 0.58
      colors[i3] = col.r * brightness
      colors[i3 + 1] = col.g * brightness
      colors[i3 + 2] = col.b * brightness

      sizes[i] = inBand ? 0.85 + Math.pow(rng(), 2.2) * 2.2 : 1.0 + Math.pow(rng(), 2.6) * 2.8
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))

    const u = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    }
    return { geometry: geo, uniforms: u }
  }, [isMobile])

  const nebUniforms = useMemo(
    () => ({
      a: {
        uColorA: { value: new THREE.Color('#132852') },
        uColorB: { value: new THREE.Color('#2c3c72') },
        uSeed: { value: 1.7 },
        uOpacity: { value: 0.24 },
        uTime: { value: 0 },
      },
      b: {
        uColorA: { value: new THREE.Color('#1d1d42') },
        uColorB: { value: new THREE.Color('#425688') },
        uSeed: { value: 5.3 },
        uOpacity: { value: 0.19 },
        uTime: { value: 0 },
      },
      c: {
        uColorA: { value: new THREE.Color('#0c213f') },
        uColorB: { value: new THREE.Color('#5c729e') },
        uSeed: { value: 9.1 },
        uOpacity: { value: 0.16 },
        uTime: { value: 0 },
      },
    }),
    []
  )

  useFrame(({ clock }) => {
    if (!visible) return
    const t = clock.elapsedTime
    if (starMatRef.current) starMatRef.current.uniforms.uTime.value = t
    if (nebRefA.current) nebRefA.current.uniforms.uTime.value = t
    if (nebRefB.current) nebRefB.current.uniforms.uTime.value = t
    if (nebRefC.current) nebRefC.current.uniforms.uTime.value = t
    if (groupRef.current) groupRef.current.rotation.y = t * 0.002
  })

  return (
    <group ref={groupRef} visible={visible}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={starMatRef}
          vertexShader={STAR_VERT}
          fragmentShader={STAR_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Distant atmospheric nebulae cards */}
      <mesh position={[-120, 48, -230]} rotation={[0.1, 0.35, 0.22]}>
        <planeGeometry args={[280, 175]} />
        <shaderMaterial
          ref={nebRefA}
          vertexShader={NEBULA_VERT}
          fragmentShader={NEBULA_FRAG}
          uniforms={nebUniforms.a}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[135, -24, -220]} rotation={[-0.12, -0.45, -0.18]}>
        <planeGeometry args={[260, 165]} />
        <shaderMaterial
          ref={nebRefB}
          vertexShader={NEBULA_VERT}
          fragmentShader={NEBULA_FRAG}
          uniforms={nebUniforms.b}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[10, 72, -265]} rotation={[0.25, 0.0, 0.1]}>
        <planeGeometry args={[320, 180]} />
        <shaderMaterial
          ref={nebRefC}
          vertexShader={NEBULA_VERT}
          fragmentShader={NEBULA_FRAG}
          uniforms={nebUniforms.c}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
