import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Compass } from 'lucide-react'
import { DEVELOPER, DISTRICTS, type SectionId } from '../../data/portfolio'

interface HeroOverlayProps {
  progress: number
  sceneIndex: number
  activeSection: SectionId | null
  onEnterExperience: () => void
  onSelectSection: (section: SectionId) => void
}

export function HeroOverlay({
  progress,
  sceneIndex,
  activeSection,
  onEnterExperience,
  onSelectSection,
}: HeroOverlayProps) {
  const showIntro = progress < 0.095
  const showSolarCaption = progress >= 0.14 && progress < 0.34
  const showEarthCaption = progress >= 0.37 && progress < 0.46
  const showIndiaCaption = progress >= 0.46 && progress < 0.535
  const showCityTitle = progress >= 0.59 && progress < 0.675

  // Nearest district card dock when cruising Scene 5 with no panel open
  const nearestDistrict =
    progress >= 0.68 && !activeSection
      ? DISTRICTS.reduce((best, d) =>
          Math.abs(d.scrollProgress - progress) < Math.abs(best.scrollProgress - progress) ? d : best
        )
      : null

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* SCENE 1 — Deep Space Introduction */}
      <AnimatePresence>
        {showIntro && (
          <motion.section
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center"
          >
            {/* Soft feathered contrast halo so typography stays crisp over stars & solar corona */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 46% 42% at 50% 50%, rgba(2, 4, 12, 0.62) 0%, rgba(2, 4, 12, 0.28) 55%, transparent 100%)',
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col items-center">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15 }}
              className="font-mono-tech text-[10px] font-medium tracking-[0.42em] text-[#b6d4ff]/90 uppercase text-shadow-cinematic sm:text-xs"
            >
              {DEVELOPER.headline}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.32 }}
              className="font-display mt-3 text-sm font-light tracking-[0.34em] text-slate-200/90 uppercase text-shadow-cinematic sm:text-base"
            >
              {DEVELOPER.subheadline}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.48 }}
              className="font-display mt-5 text-4xl font-semibold tracking-[0.2em] text-white text-shadow-cinematic sm:text-6xl lg:text-7xl"
            >
              {DEVELOPER.name}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.65 }}
              className="mt-4 font-mono-tech text-[11px] tracking-[0.32em] text-slate-300/85 uppercase"
            >
              {DEVELOPER.role} · {DEVELOPER.location.toUpperCase()}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.85 }}
              className="pointer-events-auto mt-10 flex flex-col items-center gap-5"
            >
              <button
                type="button"
                id="enter-experience-btn"
                onClick={onEnterExperience}
                className="group relative flex items-center gap-3 overflow-hidden rounded-full border border-white/28 bg-white/8 px-8 py-3.5 font-display text-xs font-medium tracking-[0.24em] text-white uppercase backdrop-blur-xl transition-all duration-300 hover:border-[#b6d4ff]/70 hover:bg-white/15 hover:shadow-[0_0_40px_rgba(142,197,255,0.28)] cursor-pointer"
              >
                <span>Enter the Experience</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>

              <div className="flex flex-col items-center gap-2 text-slate-400">
                <span className="font-mono-tech text-[9px] tracking-[0.28em] uppercase">
                  Scroll to Navigate
                </span>
                <span className="block h-8 w-px bg-gradient-to-b from-[#9cc8ff]/70 to-transparent animate-pulse-slow" />
              </div>
            </motion.div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* SCENE 2 — Solar System Phase Caption */}
      <AnimatePresence>
        {showSolarCaption && (
          <motion.div
            key="solar-caption"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.65 }}
            className="fixed bottom-10 left-6 max-w-sm sm:bottom-12 sm:left-10"
          >
            <p className="font-mono-tech text-[10px] tracking-[0.3em] text-[#8ec5ff] uppercase">
              Scene 02 · Orbital Trajectory
            </p>
            <h2 className="font-display mt-1.5 text-xl font-medium tracking-[0.16em] text-white text-shadow-cinematic sm:text-2xl">
              Solar System Journey
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300/85 sm:text-sm">
              Keep scrolling to glide past the inner rocky worlds, gas giants, and Saturn’s ring system toward Earth.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCENE 3 — Earth Orbit & India Approach Telemetry */}
      <AnimatePresence>
        {(showEarthCaption || showIndiaCaption) && (
          <motion.div
            key={showIndiaCaption ? 'india-cap' : 'earth-cap'}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.65 }}
            className="fixed bottom-10 left-6 max-w-sm sm:bottom-12 sm:left-10"
          >
            <p className="font-mono-tech text-[10px] tracking-[0.3em] text-[#8ec5ff] uppercase">
              {showIndiaCaption ? 'Scene 03 · Atmospheric Entry' : 'Scene 03 · Planetary Orbit'}
            </p>
            <h2 className="font-display mt-1.5 text-xl font-medium tracking-[0.16em] text-white text-shadow-cinematic sm:text-2xl">
              {showIndiaCaption ? 'Approaching India' : 'Planet Earth'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300/85 sm:text-sm">
              {showIndiaCaption
                ? 'Descending through the upper atmosphere toward 21°N 79°E — preparing for aerial city arrival.'
                : 'Sweeping across Earth’s terminator line from night city lights into sunlit oceans and continental relief.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCENE 4 — City Landing Title */}
      <AnimatePresence>
        {showCityTitle && (
          <motion.div
            key="city-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-1/2 -translate-y-1/2 px-6 text-center"
          >
            <p className="font-mono-tech text-[10px] tracking-[0.42em] text-[#b6d4ff]/90 uppercase text-shadow-cinematic">
              Touchdown Confirmed · Twilight District
            </p>
            <h2 className="font-display mx-auto mt-3 max-w-3xl text-2xl font-medium tracking-[0.22em] text-white text-shadow-cinematic sm:text-4xl lg:text-5xl">
              {DEVELOPER.cityTitle}
            </h2>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCENE 5 — Contextual Interactive Building Spotlight Dock */}
      <AnimatePresence>
        {nearestDistrict && sceneIndex === 5 && (
          <motion.div
            key={nearestDistrict.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-auto fixed bottom-6 left-1/2 z-20 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#060c1b]/72 px-5 py-3.5 backdrop-blur-2xl sm:bottom-8"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Compass className="h-3.5 w-3.5 text-[#8ec5ff]" />
                <span className="font-mono-tech text-[10px] tracking-[0.22em] text-[#8ec5ff]">
                  DISTRICT {nearestDistrict.index} · {nearestDistrict.buildingTitle.toUpperCase()}
                </span>
              </div>
              <p className="font-display mt-0.5 truncate text-base font-medium tracking-[0.14em] text-white">
                {nearestDistrict.name}
              </p>
              <p className="truncate text-[11px] text-slate-300/80">{nearestDistrict.tagline}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection(nearestDistrict.id)}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#a8d1ff]/40 bg-white/10 px-4 py-2 font-display text-[10px] font-medium tracking-[0.2em] text-white uppercase transition-colors hover:bg-white/20 cursor-pointer"
            >
              <span>Explore</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
