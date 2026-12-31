import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SKILLS, type SkillItem } from '../../data/portfolio'
import { audioEngine } from '../../utils/audioEngine'

function createSkillCardTexture(skill: SkillItem): THREE.CanvasTexture {
  const w = 384
  const h = 480
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  // Refined dark smoked-glass card background
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, 'rgba(14, 22, 42, 0.96)')
  bg.addColorStop(1, 'rgba(6, 10, 22, 0.98)')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Subtle top highlight sheen
  const sheen = ctx.createLinearGradient(0, 0, w, h * 0.5)
  sheen.addColorStop(0, 'rgba(200, 222, 255, 0.14)')
  sheen.addColorStop(1, 'rgba(200, 222, 255, 0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, w, h * 0.5)

  // Delicate architectural border
  ctx.strokeStyle = 'rgba(176, 208, 250, 0.35)'
  ctx.lineWidth = 3
  ctx.strokeRect(10, 10, w - 20, h - 20)

  // Subtle radial glow behind emblem
  const glow = ctx.createRadialGradient(w / 2, 185, 8, w / 2, 185, 118)
  glow.addColorStop(0, `${skill.color}55`)
  glow.addColorStop(0.55, `${skill.color}18`)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 40, w, 290)

  // Minimal hex emblem frame
  ctx.save()
  ctx.translate(w / 2, 185)
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2
    const x = Math.cos(a) * 76
    const y = Math.sin(a) * 76
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.strokeStyle = `${skill.accent}aa`
  ctx.lineWidth = 2.5
  ctx.stroke()

  // Symbol text inside hex
  const glyphMap: Record<string, string> = {
    c: 'C',
    cpp: 'C++',
    java: 'JVM',
    python: 'PY',
    html: '</>',
    css: '{ }',
    javascript: 'JS',
  }
  ctx.fillStyle = '#eef4ff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `600 ${skill.id === 'cpp' || skill.id === 'java' || skill.id === 'html' ? 42 : 52}px "Space Grotesk", sans-serif`
  ctx.fillText(glyphMap[skill.id] || skill.name, 0, 3)
  ctx.restore()

  // Title & category
  ctx.fillStyle = '#f2f6ff'
  ctx.textAlign = 'center'
  ctx.font = '600 34px "Space Grotesk", sans-serif'
  ctx.fillText(skill.name, w / 2, 336)

  ctx.fillStyle = 'rgba(176, 198, 232, 0.85)'
  ctx.font = '400 17px "Inter", sans-serif'
  ctx.fillText(skill.category.toUpperCase(), w / 2, 378)

  // Bottom accent hairline
  ctx.fillStyle = skill.color
  ctx.fillRect(w / 2 - 44, 412, 88, 2.5)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

interface SkillCards3DProps {
  center: [number, number, number]
  onSelectSkill: (skillId: string) => void
  visible: boolean
}

export function SkillCards3D({ center, onSelectSkill, visible }: SkillCards3DProps) {
  const orbitRef = useRef<THREE.Group>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const textures = useMemo(() => {
    const out: Record<string, THREE.CanvasTexture> = {}
    SKILLS.forEach((s) => {
      out[s.id] = createSkillCardTexture(s)
    })
    return out
  }, [])

  useFrame(({ clock }) => {
    if (!visible || !orbitRef.current) return
    orbitRef.current.rotation.y = clock.elapsedTime * 0.14
  })

  return (
    <group position={center} visible={visible}>
      {/* Subtle orbital ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.5, 0]}>
        <ringGeometry args={[10.8, 10.95, 96]} />
        <meshBasicMaterial
          color="#9cbfff"
          transparent
          opacity={0.28}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group ref={orbitRef}>
        {SKILLS.map((skill, idx) => {
          const angle = (idx / SKILLS.length) * Math.PI * 2
          const radius = 11.2
          const isHovered = hoveredId === skill.id
          const x = Math.cos(angle) * radius
          const z = Math.sin(angle) * radius
          const y = 1.6 + Math.sin(idx * 1.4) * 1.5

          return (
            <group
              key={skill.id}
              position={[x, y, z]}
              rotation={[0, -angle + Math.PI / 2, 0]}
              scale={isHovered ? 1.18 : 1.0}
              onPointerOver={(e) => {
                e.stopPropagation()
                setHoveredId(skill.id)
                document.body.style.cursor = 'pointer'
                audioEngine.playChime(587 + idx * 45)
              }}
              onPointerOut={() => {
                setHoveredId((prev) => (prev === skill.id ? null : prev))
                document.body.style.cursor = 'auto'
              }}
              onClick={(e) => {
                e.stopPropagation()
                audioEngine.playChime(659.25)
                onSelectSkill(skill.id)
              }}
            >
              {/* Frosted glass card backing */}
              <mesh>
                <boxGeometry args={[2.75, 3.45, 0.12]} />
                <meshPhysicalMaterial
                  color="#0a1324"
                  roughness={0.2}
                  metalness={0.55}
                  emissive={skill.color}
                  emissiveIntensity={isHovered ? 0.35 : 0.08}
                />
              </mesh>
              {/* Front face graphic */}
              <mesh position={[0, 0, 0.068]}>
                <planeGeometry args={[2.6, 3.25]} />
                <meshBasicMaterial map={textures[skill.id]} />
              </mesh>
              {/* Back face graphic */}
              <mesh position={[0, 0, -0.068]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[2.6, 3.25]} />
                <meshBasicMaterial map={textures[skill.id]} />
              </mesh>
            </group>
          )
        })}
      </group>
    </group>
  )
}
