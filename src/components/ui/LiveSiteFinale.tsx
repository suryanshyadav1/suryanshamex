import { useEffect } from 'react'
import { ArrowUp, ExternalLink, Globe } from 'lucide-react'

interface LiveSiteFinaleProps {
  /** 0 = hidden (in 3D city), 1 = fully visible live website interface */
  reveal: number
  onBackToCity: () => void
}

export function LiveSiteFinale({ reveal, onBackToCity }: LiveSiteFinaleProps) {
  const clamped = Math.max(0, Math.min(1, reveal))
  const interactive = clamped > 0.55

  useEffect(() => {
    if (!interactive) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBackToCity()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [interactive, onBackToCity])

  if (clamped <= 0.005) return null

  return (
    <section
      id="live-site-finale"
      aria-label="Suryansh Yadav Live Website Interface"
      style={{
        opacity: clamped,
        transform: `translateY(${(1 - clamped) * 28}px) scale(${0.985 + clamped * 0.015})`,
        pointerEvents: interactive ? 'auto' : 'none',
      }}
      className="fixed inset-0 z-50 flex flex-col bg-[#07070b] transition-[opacity,transform] duration-150 ease-out"
    >
      {/* Minimal top control bar so visitors can return to the 3D city or open full site */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/12 bg-[#07070b]/95 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Globe className="h-4 w-4 shrink-0 text-[#8ec5ff]" />
          <span className="truncate font-mono-tech text-[11px] tracking-[0.12em] text-slate-200">
            suryanshyaduvanshi.netlify.app
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            id="back-to-city-btn"
            onClick={onBackToCity}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/18 bg-white/8 px-3.5 py-1.5 font-display text-[10px] font-medium tracking-[0.16em] text-white uppercase transition-colors hover:bg-white/16 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Back to 3D City</span>
          </button>

          <a
            href="https://suryanshyaduvanshi.netlify.app"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#8ec5ff]/40 bg-[#8ec5ff]/14 px-3.5 py-1.5 font-display text-[10px] font-medium tracking-[0.16em] text-[#dcebff] uppercase transition-colors hover:bg-[#8ec5ff]/24"
          >
            <span className="hidden sm:inline">Open Full Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Exact live embedded interface of suryanshyaduvanshi.netlify.app */}
      <div className="relative flex-1 w-full bg-[#07070b]">
        <iframe
          src="https://suryanshyaduvanshi.netlify.app"
          title="Suryansh Yadav — suryanshyaduvanshi.netlify.app"
          className="h-full w-full border-0 bg-[#07070b]"
          allow="clipboard-write; fullscreen"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </section>
  )
}
