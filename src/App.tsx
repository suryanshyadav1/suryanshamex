import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DISTRICTS, type SectionId } from './data/portfolio'
import { audioEngine } from './utils/audioEngine'
import { Experience3D } from './components/scene/Experience3D'
import { Loader } from './components/ui/Loader'
import { HUD } from './components/ui/HUD'
import { HeroOverlay } from './components/ui/HeroOverlay'
import { PortfolioPanels } from './components/ui/PortfolioPanels'
import { LiveSiteFinale } from './components/ui/LiveSiteFinale'

gsap.registerPlugin(ScrollTrigger)

// 0.0 -> 0.875 maps exactly to the original 1050vh 3D journey;
// 0.875 -> 1.0 reveals the live suryanshyaduvanshi.netlify.app interface.
const JOURNEY_END = 0.875

export function App() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const targetProgressRef = useRef(0)
  const smoothedProgressRef = useRef(0)
  const indiaHighlightRef = useRef(0)
  const cloudVeilRef = useRef<HTMLDivElement | null>(null)

  const [loadPct, setLoadPct] = useState(4)
  const [loadLabel, setLoadLabel] = useState('Preparing WebGL environment')
  const [isLoaded, setIsLoaded] = useState(false)

  const [uiProgress, setUiProgress] = useState(0)
  const [finaleReveal, setFinaleReveal] = useState(0)
  const [sceneIndex, setSceneIndex] = useState(1)
  const [activeSection, setActiveSection] = useState<SectionId | null>(null)
  const [highlightedSkillId, setHighlightedSkillId] = useState<string | null>(null)

  const [muted, setMuted] = useState(true)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  )
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  // Responsive viewport listener
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // GSAP ScrollTrigger binds full document scroll directly to 3D camera journey
  useEffect(() => {
    const el = scrollContainerRef.current
    if (!el) return

    let lastReported = -1
    let lastFinale = -1
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      onUpdate: (self) => {
        const journeyP = Math.min(1, self.progress / JOURNEY_END)
        const finaleP =
          self.progress <= JOURNEY_END
            ? 0
            : Math.min(1, (self.progress - JOURNEY_END) / (1 - JOURNEY_END))

        targetProgressRef.current = journeyP
        if (Math.abs(journeyP - lastReported) > 0.0025) {
          lastReported = journeyP
          setUiProgress(journeyP)
        }
        if (Math.abs(finaleP - lastFinale) > 0.01) {
          lastFinale = finaleP
          setFinaleReveal(finaleP)
        }
      },
    })

    return () => {
      trigger.kill()
    }
  }, [])

  // Programmatic smooth scroll keeping ScrollTrigger as single source of truth
  const jumpToProgress = useCallback(
    (p: number) => {
      const clamped = Math.max(0, Math.min(1, p))
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const targetY = clamped * JOURNEY_END * maxScroll
      setActiveSection(null)

      if (reducedMotion) {
        window.scrollTo({ top: targetY, behavior: 'auto' })
        targetProgressRef.current = clamped
        setUiProgress(clamped)
        setFinaleReveal(0)
        return
      }

      const proxy = { y: window.scrollY }
      gsap.to(proxy, {
        y: targetY,
        duration: Math.min(2.6, Math.max(0.95, Math.abs(targetY - window.scrollY) / 2800)),
        ease: 'power3.inOut',
        onUpdate: () => {
          window.scrollTo(0, proxy.y)
        },
      })
    },
    [reducedMotion]
  )

  const handleEnterExperience = useCallback(() => {
    // Enable ambient space audio politely when user explicitly enters
    if (muted) {
      audioEngine.setMuted(false)
      setMuted(false)
    }
    audioEngine.playChime(392.0)
    jumpToProgress(0.22)
  }, [jumpToProgress, muted])

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      audioEngine.setMuted(next)
      if (!next) audioEngine.playChime(523.25)
      return next
    })
  }, [])

  const handleSelectSection = useCallback(
    (section: SectionId) => {
      const district = DISTRICTS.find((d) => d.id === section)
      if (district) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight
        const targetY = district.scrollProgress * JOURNEY_END * maxScroll
        if (Math.abs(window.scrollY - targetY) > 120) {
          const proxy = { y: window.scrollY }
          gsap.to(proxy, {
            y: targetY,
            duration: reducedMotion ? 0.01 : 1.15,
            ease: 'power3.inOut',
            onUpdate: () => window.scrollTo(0, proxy.y),
          })
        }
      }
      audioEngine.playChime(523.25)
      setActiveSection(section)
    },
    [reducedMotion]
  )

  const handleSelectSkillFrom3D = useCallback(
    (skillId: string) => {
      setHighlightedSkillId(skillId)
      handleSelectSection('skills')
    },
    [handleSelectSection]
  )

  // Keyboard navigation shortcuts (Escape closes modal, 1-5 jump to districts)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'Escape') setActiveSection(null)
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const d = DISTRICTS[Number(e.key) - 1]
        if (d) handleSelectSection(d.id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleSelectSection])

  const handleLoadProgress = useCallback((pct: number, label: string) => {
    setLoadPct(pct)
    setLoadLabel(label)
  }, [])

  const handleLoadComplete = useCallback(() => {
    setIsLoaded(true)
  }, [])

  const handleSceneState = useCallback((idx: number) => {
    setSceneIndex(idx)
  }, [])

  return (
    <div className="relative min-h-screen bg-[#02040a] text-[#e8eef7]">
      {/* Fixed Unified 3D World Canvas */}
      <Experience3D
        targetProgressRef={targetProgressRef}
        smoothedProgressRef={smoothedProgressRef}
        indiaHighlightRef={indiaHighlightRef}
        cloudVeilRef={cloudVeilRef}
        activeSection={activeSection}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        onLoadProgress={handleLoadProgress}
        onLoadComplete={handleLoadComplete}
        onSceneState={handleSceneState}
        onSelectSection={handleSelectSection}
        onSelectSkill={handleSelectSkillFrom3D}
      />

      {/* Multi-Layered Atmospheric Cloud Entry Dive Veil (Space/India <-> Twilight City) */}
      <div
        ref={cloudVeilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden opacity-0 will-change-[opacity,transform]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(226, 239, 255, 0.94) 0%, rgba(128, 176, 235, 0.86) 36%, rgba(26, 52, 98, 0.95) 76%, rgba(7, 15, 32, 0.99) 100%)',
        }}
      >
        <div
          className="absolute -inset-[12%] opacity-75 blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse 36% 28% at 18% 28%, rgba(255,255,255,0.82), transparent 70%), radial-gradient(ellipse 40% 30% at 82% 24%, rgba(235,245,255,0.72), transparent 70%), radial-gradient(ellipse 44% 32% at 50% 62%, rgba(242,248,255,0.78), transparent 72%)',
          }}
        />
        <div
          className="absolute -inset-[16%] opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 32% 22% at 30% 74%, rgba(190,218,255,0.78), transparent 68%), radial-gradient(ellipse 38% 26% at 72% 70%, rgba(255,255,255,0.68), transparent 70%), radial-gradient(ellipse 48% 22% at 50% 18%, rgba(132,178,242,0.55), transparent 70%)',
          }}
        />
      </div>

      {/* Subtle Cinematic Vignette Frame */}
      <div className="cinematic-vignette pointer-events-none fixed inset-0 z-10" aria-hidden="true" />

      {/* Scroll Journey Runway (single source of truth for GSAP ScrollTrigger) */}
      <div
        ref={scrollContainerRef}
        id="journey-scroll-track"
        className="relative z-0 w-full"
        style={{ height: '1200vh' }}
        aria-hidden="true"
      />

      {/* Minimal Persistent HUD & Navigation */}
      <HUD
        progress={uiProgress}
        sceneIndex={sceneIndex}
        muted={muted}
        reducedMotion={reducedMotion}
        activeSection={activeSection}
        onToggleMute={handleToggleMute}
        onToggleReducedMotion={() => setReducedMotion((v) => !v)}
        onJumpToProgress={jumpToProgress}
        onSelectSection={handleSelectSection}
      />

      {/* Scene Typography Overlays & Building Spotlight Dock */}
      {isLoaded && (
        <HeroOverlay
          progress={uiProgress}
          sceneIndex={sceneIndex}
          activeSection={activeSection}
          onEnterExperience={handleEnterExperience}
          onSelectSection={handleSelectSection}
        />
      )}

      {/* Interactive Glassmorphism District Panels */}
      <PortfolioPanels
        activeSection={activeSection}
        highlightedSkillId={highlightedSkillId}
        onHighlightSkill={setHighlightedSkillId}
        onClose={() => setActiveSection(null)}
        onSelectSection={handleSelectSection}
      />

      {/* Final Scroll Reveal: Live suryanshyaduvanshi.netlify.app Interface */}
      <LiveSiteFinale
        reveal={finaleReveal}
        onBackToCity={() => jumpToProgress(0.98)}
      />

      {/* Cinematic Loading Curtain */}
      <Loader visible={!isLoaded} progress={loadPct} statusLabel={loadLabel} />
    </div>
  )
}

export default App
