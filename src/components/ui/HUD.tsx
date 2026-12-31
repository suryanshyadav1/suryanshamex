import { Volume2, VolumeX, Eye, EyeOff, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  DEVELOPER,
  DISTRICTS,
  SCENE_MILESTONES,
  type SectionId,
} from '../../data/portfolio'

interface HUDProps {
  progress: number
  sceneIndex: number
  muted: boolean
  reducedMotion: boolean
  activeSection: SectionId | null
  onToggleMute: () => void
  onToggleReducedMotion: () => void
  onJumpToProgress: (p: number) => void
  onSelectSection: (section: SectionId) => void
}

const SCENE_TITLES: Record<number, { code: string; name: string }> = {
  1: { code: 'SCENE 01', name: 'DEEP SPACE' },
  2: { code: 'SCENE 02', name: 'SOLAR SYSTEM' },
  3: { code: 'SCENE 03', name: 'EARTH & INDIA' },
  4: { code: 'SCENE 04', name: 'CITY DESCENT' },
  5: { code: 'SCENE 05', name: 'PORTFOLIO CITY' },
}

export function HUD({
  progress,
  sceneIndex,
  muted,
  reducedMotion,
  activeSection,
  onToggleMute,
  onToggleReducedMotion,
  onJumpToProgress,
  onSelectSection,
}: HUDProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const meta = SCENE_TITLES[sceneIndex] || SCENE_TITLES[1]

  return (
    <>
      {/* Top Minimal Architectural Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-4 sm:px-7 sm:py-5">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => onJumpToProgress(0)}
            className="glass-subtle group flex items-center gap-2.5 rounded-full px-3.5 py-2 transition-colors hover:border-white/25 cursor-pointer"
            aria-label="Return to deep space introduction"
          >
            <span className="font-display text-xs font-semibold tracking-[0.26em] text-white">
              {DEVELOPER.shortName}
            </span>
            <span className="h-3 w-px bg-white/20" />
            <span className="hidden font-display text-[11px] font-medium tracking-[0.22em] text-slate-200 sm:inline">
              {DEVELOPER.name}
            </span>
          </button>

          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#050a16]/45 px-3 py-1.5 backdrop-blur-md lg:flex">
            <span className="font-mono-tech text-[9px] tracking-[0.2em] text-[#8ec5ff]">
              {meta.code}
            </span>
            <span className="h-1 w-1 rounded-full bg-white/30" />
            <span className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-300">
              {meta.name}
            </span>
          </div>
        </div>

        {/* Desktop Direct District Quick-Jump Navigation */}
        <nav
          aria-label="Portfolio sections"
          className="pointer-events-auto hidden items-center gap-1 rounded-full border border-white/12 bg-[#060c1a]/55 p-1 backdrop-blur-xl md:flex"
        >
          {DISTRICTS.map((d) => {
            const isActive = activeSection === d.id
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectSection(d.id)}
                className={`rounded-full px-3 py-1.5 font-display text-[10px] font-medium tracking-[0.18em] transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white/16 text-white shadow-[0_0_16px_rgba(142,197,255,0.2)]'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                {d.name.split(' ')[0]}
              </button>
            )
          })}
        </nav>

        {/* Audio, Reduced-Motion & Mobile Drawer Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className="glass-subtle flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            title={reducedMotion ? 'Enable full cinematic motion' : 'Enable reduced motion'}
            aria-label={reducedMotion ? 'Enable full cinematic motion' : 'Enable reduced motion'}
            aria-pressed={reducedMotion}
          >
            {reducedMotion ? <EyeOff className="h-4 w-4 text-[#8ec5ff]" /> : <Eye className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="glass-subtle flex h-9 items-center gap-2 rounded-full px-3 text-slate-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
            title={muted ? 'Unmute ambient space audio' : 'Mute ambient audio'}
            aria-label={muted ? 'Unmute ambient space audio' : 'Mute ambient audio'}
            aria-pressed={!muted}
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-[#8ec5ff]" />}
            <span className="hidden font-mono-tech text-[9px] tracking-[0.2em] uppercase sm:inline">
              {muted ? 'Muted' : 'Sound'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="glass-subtle flex h-9 w-9 items-center justify-center rounded-full text-slate-200 md:hidden cursor-pointer"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-panel fixed inset-x-4 top-18 z-40 rounded-2xl p-4 md:hidden"
          >
            <p className="font-mono-tech px-2 pb-2 text-[9px] tracking-[0.26em] text-slate-400 uppercase">
              Jump to Scene
            </p>
            <div className="grid grid-cols-2 gap-1.5 pb-3">
              {SCENE_MILESTONES.slice(0, 5).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onJumpToProgress(m.progress)
                    setMenuOpen(false)
                  }}
                  className="rounded-lg border border-white/10 bg-white/4 px-3 py-2 text-left font-sans text-xs text-slate-200 hover:bg-white/10 cursor-pointer"
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="hairline-divider my-2" />
            <p className="font-mono-tech px-2 py-2 text-[9px] tracking-[0.26em] text-slate-400 uppercase">
              Portfolio City Districts
            </p>
            <div className="flex flex-col gap-1">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(d.id)
                    setMenuOpen(false)
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs text-white hover:bg-white/10 cursor-pointer"
                >
                  <span className="font-display tracking-[0.18em]">{d.name}</span>
                  <span className="font-mono-tech text-[10px] text-[#8ec5ff]">{d.index}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-Edge Minimal Vertical Journey Waypoints (Desktop) */}
      <aside
        aria-label="Scroll journey waypoints"
        className="fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
      >
        {SCENE_MILESTONES.map((m, i) => {
          const nextP = SCENE_MILESTONES[i + 1]?.progress ?? 1.05
          const active = progress >= m.progress - 0.025 && progress < nextP - 0.025
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onJumpToProgress(m.progress)}
              className="group flex items-center gap-2.5 cursor-pointer"
              aria-label={`Jump to ${m.label}`}
            >
              <span
                className={`font-mono-tech text-[9px] tracking-[0.18em] uppercase transition-all ${
                  active
                    ? 'translate-x-0 text-white opacity-100'
                    : 'translate-x-1 text-slate-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {m.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  active
                    ? 'h-2 w-5 bg-[#b6d4ff] shadow-[0_0_12px_rgba(142,197,255,0.6)]'
                    : 'h-1.5 w-1.5 bg-white/28 group-hover:bg-white/70'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* Ultra-fine Bottom Scroll Progress Line */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[2px] bg-white/6">
        <div
          className="h-full bg-gradient-to-r from-[#5a8fd6] via-[#dce8ff] to-[#9aa7ff] transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 1000) / 10}%` }}
        />
      </div>
    </>
  )
}
