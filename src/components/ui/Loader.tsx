import { AnimatePresence, motion } from 'framer-motion'
import { DEVELOPER } from '../../data/portfolio'

interface LoaderProps {
  visible: boolean
  progress: number
  statusLabel: string
}

export function Loader({ visible, progress, statusLabel }: LoaderProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a] px-6"
          role="status"
          aria-live="polite"
        >
          {/* Subtle atmospheric radial glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(72, 118, 198, 0.14) 0%, rgba(2, 4, 10, 0) 58%)',
            }}
          />

          <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-mono-tech text-[10px] tracking-[0.38em] text-[#8ec5ff]/85 uppercase"
            >
              Initializing Universe
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.1 }}
              className="font-display mt-4 text-2xl font-medium tracking-[0.28em] text-white sm:text-3xl"
            >
              {DEVELOPER.name}
            </motion.h1>

            <p className="mt-2 font-mono-tech text-[10px] tracking-[0.26em] text-slate-400 uppercase">
              {DEVELOPER.role}
            </p>

            {/* Hairline precision progress bar */}
            <div className="mt-10 h-px w-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-[#6ca6f2] via-[#dce8ff] to-[#9aa7ff]"
                initial={{ width: '0%' }}
                animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>

            <div className="mt-4 flex w-full items-center justify-between text-[11px]">
              <span className="font-sans text-slate-400">{statusLabel}</span>
              <span className="font-mono-tech tracking-[0.18em] text-slate-200 tabular-nums">
                {Math.round(progress)}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
