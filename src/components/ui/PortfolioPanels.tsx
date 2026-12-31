import { useState, type MouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X,
  ExternalLink,
  Mail,
  Phone,
  Copy,
  Check,
  Send,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react'
import {
  DEVELOPER,
  DISTRICTS,
  PROJECTS,
  SKILLS,
  type SectionId,
  type SkillItem,
} from '../../data/portfolio'
import { TechLogo } from './TechLogo'

function GithubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-1.94c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a10.98 10.98 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.14c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

function LinkedinIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  )
}

/** Interactive 3D perspective-tilt glass card for each technical skill */
function SkillCard3DUI({
  skill,
  selected,
  onSelect,
}: {
  skill: SkillItem
  selected: boolean
  onSelect: () => void
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 })

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    setTilt({
      rx: (0.5 - y) * 14,
      ry: (x - 0.5) * 16,
      gx: x * 100,
      gy: y * 100,
    })
  }

  const reset = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{
        transform: `perspective(850px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${selected ? 10 : 0}px)`,
        transition: tilt.rx === 0 && tilt.ry === 0 ? 'transform 0.45s cubic-bezier(.22,1,.36,1)' : 'transform 0.08s linear',
      }}
      className={`group relative flex flex-col items-start rounded-2xl border p-4 text-left backdrop-blur-xl cursor-pointer overflow-hidden ${
        selected
          ? 'border-[#9cc8ff]/55 bg-[#0e1a33]/80 shadow-[0_18px_50px_rgba(0,0,0,0.5),0_0_28px_rgba(142,197,255,0.18)]'
          : 'border-white/12 bg-[#080f1f]/65 hover:border-white/28'
      }`}
    >
      {/* Pointer-following subtle atmospheric highlight */}
      <span
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${skill.color}28 0%, transparent 62%)`,
        }}
      />

      <div className="relative z-10 flex w-full items-center justify-between">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/14 bg-white/5"
          style={{ color: skill.accent }}
        >
          <TechLogo id={skill.id} className="h-6 w-6" />
        </div>
        <span className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-400 uppercase">
          {skill.category.split(' ')[0]}
        </span>
      </div>

      <h3 className="font-display relative z-10 mt-4 text-lg font-semibold tracking-[0.14em] text-white">
        {skill.name}
      </h3>
      <p className="relative z-10 mt-1.5 text-xs leading-relaxed text-slate-300/90">
        {skill.description}
      </p>

      <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
        {skill.focusAreas.map((area) => (
          <span
            key={area}
            className="rounded-full border border-white/10 bg-white/4 px-2.5 py-0.5 font-mono-tech text-[9px] tracking-[0.06em] text-slate-300"
          >
            {area}
          </span>
        ))}
      </div>
    </button>
  )
}

interface PortfolioPanelsProps {
  activeSection: SectionId | null
  highlightedSkillId: string | null
  onHighlightSkill: (id: string | null) => void
  onClose: () => void
  onSelectSection: (section: SectionId) => void
}

export function PortfolioPanels({
  activeSection,
  highlightedSkillId,
  onHighlightSkill,
  onClose,
  onSelectSection,
}: PortfolioPanelsProps) {
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [formState, setFormState] = useState({ name: '', email: '', message: '' })
  const [formStatus, setFormStatus] = useState<'idle' | 'sent' | 'error'>('idle')
  const [formError, setFormError] = useState('')
  const [mailtoHref, setMailtoHref] = useState('')

  const currentIdx = DISTRICTS.findIndex((d) => d.id === activeSection)
  const district = currentIdx >= 0 ? DISTRICTS[currentIdx] : null

  const goRelative = (delta: number) => {
    if (currentIdx < 0) return
    const next = (currentIdx + delta + DISTRICTS.length) % DISTRICTS.length
    onSelectSection(DISTRICTS[next].id)
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER.contact.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      setCopiedEmail(false)
    }
  }

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER.contact.phone)
      setCopiedPhone(true)
      setTimeout(() => setCopiedPhone(false), 2200)
    } catch {
      setCopiedPhone(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setFormStatus('error')
      setFormError('Please fill out your name, email, and message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      setFormStatus('error')
      setFormError('Please enter a valid email address.')
      return
    }
    const subject = encodeURIComponent(`Portfolio Inquiry from ${formState.name.trim()}`)
    const body = encodeURIComponent(
      `Name: ${formState.name.trim()}\nEmail: ${formState.email.trim()}\n\n${formState.message.trim()}`
    )
    setMailtoHref(`mailto:${DEVELOPER.contact.email}?subject=${subject}&body=${body}`)
    setFormError('')
    setFormStatus('sent')
    setFormState({ name: '', email: '', message: '' })
  }

  return (
    <AnimatePresence>
      {activeSection && district && (
        <motion.div
          key="panel-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-40 flex items-center justify-center p-3 pt-20 pb-4 sm:px-6 sm:pt-24 sm:pb-6 md:justify-end"
          onClick={onClose}
        >
          {/* Subtle click-away scrim keeping the illuminated 3D tower clearly visible */}
          <div className="pointer-events-none fixed inset-0 bg-[#02050d]/42 backdrop-blur-[2px]" />

          <motion.article
            key={activeSection}
            role="dialog"
            aria-modal="true"
            aria-labelledby="district-panel-title"
            initial={{ opacity: 0, x: 36, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 28, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative z-10 flex max-h-[calc(100vh-6.25rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl sm:max-h-[calc(100vh-7.5rem)]"
          >
            {/* Sticky Glass Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5 sm:px-8">
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.26em] text-[#8ec5ff] uppercase">
                  District {district.index} · {district.buildingTitle}
                </p>
                <h2
                  id="district-panel-title"
                  className="font-display mt-1 text-2xl font-semibold tracking-[0.14em] text-white sm:text-3xl"
                >
                  {district.name}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goRelative(-1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-slate-300 transition-colors hover:bg-white/12 hover:text-white cursor-pointer"
                  aria-label="Previous district"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goRelative(1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/5 text-slate-300 transition-colors hover:bg-white/12 hover:text-white cursor-pointer"
                  aria-label="Next district"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/6 text-slate-200 transition-colors hover:bg-white/16 hover:text-white cursor-pointer"
                  aria-label="Close panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body Content */}
            <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-7 space-y-7">
              {/* SCENE 6 — ABOUT ME */}
              {activeSection === 'about' && (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-semibold tracking-[0.12em] text-white">
                        {DEVELOPER.name}
                      </h3>
                      <p className="font-mono-tech mt-0.5 text-[11px] tracking-[0.22em] text-[#8ec5ff]">
                        {DEVELOPER.role}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1 text-[11px] text-slate-300">
                      <MapPin className="h-3 w-3 text-[#8ec5ff]" />
                      {DEVELOPER.location}
                    </span>
                  </div>

                  <p className="text-base leading-relaxed text-slate-100">
                    “{DEVELOPER.description}”
                  </p>

                  <div className="space-y-3 text-sm leading-relaxed text-slate-300">
                    {DEVELOPER.introParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <div className="hairline-divider" />

                  <div>
                    <h4 className="font-mono-tech text-[10px] tracking-[0.26em] text-slate-400 uppercase">
                      Core Interests
                    </h4>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {DEVELOPER.interests.map((interest) => (
                        <span
                          key={interest}
                          className="rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs text-slate-200"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono-tech text-[10px] tracking-[0.26em] text-slate-400 uppercase">
                      Development Goals
                    </h4>
                    <ul className="mt-3 space-y-2.5">
                      {DEVELOPER.goals.map((goal, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-slate-200">
                          <span className="font-mono-tech mt-0.5 text-[10px] text-[#8ec5ff]">
                            0{idx + 1}
                          </span>
                          <span>{goal}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}

              {/* SCENE 7 — TECHNICAL SKILLS */}
              {activeSection === 'skills' && (
                <>
                  <p className="text-sm leading-relaxed text-slate-300">
                    Core programming languages and web technologies I actively work with—spanning systems fundamentals, object-oriented software design, scripting, and interactive web engineering. Click any floating 3D card orbiting the tower or hover the tiles below.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {SKILLS.map((skill) => (
                      <SkillCard3DUI
                        key={skill.id}
                        skill={skill}
                        selected={highlightedSkillId === skill.id}
                        onSelect={() =>
                          onHighlightSkill(highlightedSkillId === skill.id ? null : skill.id)
                        }
                      />
                    ))}
                  </div>
                </>
              )}

              {/* SCENE 8 — PROJECTS */}
              {activeSection === 'projects' && (
                <>
                  <p className="text-sm leading-relaxed text-slate-300">
                    A curated gallery inside the Innovation Pavilion showcasing live deployed platforms and this interactive 3D space-to-city experience.
                  </p>

                  <div className="grid gap-4">
                    {PROJECTS.map((project) => (
                      <div
                        key={project.id}
                        className="group rounded-2xl border border-white/12 bg-[#081022]/65 p-5 transition-colors hover:border-white/25"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-lg font-medium text-white">
                              {project.title}
                            </h3>
                            <p className="font-mono-tech mt-0.5 text-[10px] tracking-[0.16em] text-[#8ec5ff]">
                              {project.subtitle}
                            </p>
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 font-mono-tech text-[9px] tracking-[0.14em] uppercase ${
                              project.isPlaceholder
                                ? 'border-white/15 bg-white/5 text-slate-300'
                                : 'border-[#8ec5ff]/40 bg-[#8ec5ff]/12 text-[#cfe4ff]'
                            }`}
                          >
                            {project.status}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-300">
                          {project.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1.5">
                            {project.stack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-white/10 bg-white/4 px-2.5 py-1 font-mono-tech text-[10px] text-slate-200"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                            >
                              <GithubIcon className="h-3.5 w-3.5" />
                              <span>GitHub</span>
                            </a>
                            <a
                              href={project.liveUrl}
                              target={project.liveUrl === '#' ? undefined : '_blank'}
                              rel={project.liveUrl === '#' ? undefined : 'noreferrer'}
                              onClick={project.liveUrl === '#' ? (e) => { e.preventDefault(); onClose() } : undefined}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#8ec5ff]/35 bg-[#8ec5ff]/12 px-3.5 py-1.5 text-[11px] font-medium text-[#e2eeff] transition-colors hover:bg-[#8ec5ff]/22"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Live Demo</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* EXPERIENCE / LEARNING JOURNEY */}
              {activeSection === 'experience' && (
                <>
                  <p className="text-sm leading-relaxed text-slate-300">
                    My engineering path is anchored in curiosity and hands-on foundations—progressing systematically from core memory concepts and algorithmic logic into modern interactive software.
                  </p>

                  <div className="relative space-y-5 pl-5 before:absolute before:left-[6px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-[#8ec5ff]/60 before:via-white/20 before:to-transparent">
                    {DEVELOPER.learningJourney.map((step) => (
                      <div key={step.phase} className="relative">
                        <span className="absolute -left-[20px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#8ec5ff] bg-[#060c1b]" />
                        <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#8ec5ff] uppercase">
                          {step.phase}
                        </p>
                        <h3 className="font-display mt-1 text-lg font-medium text-white">
                          {step.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* SCENE 9 — CONTACT */}
              {activeSection === 'contact' && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/4 p-4 text-left transition-colors hover:border-[#8ec5ff]/40">
                      <div className="flex items-center justify-between text-[#8ec5ff]">
                        <Mail className="h-4 w-4" />
                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${DEVELOPER.contact.email}`}
                            className="font-mono-tech text-[9px] tracking-[0.14em] text-[#b6d4ff] uppercase hover:text-white"
                          >
                            Mail
                          </a>
                          <button
                            type="button"
                            onClick={copyEmail}
                            aria-label="Copy Gmail address"
                            className="text-slate-400 hover:text-white cursor-pointer"
                          >
                            {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#8ec5ff]" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-400 uppercase">
                          {copiedEmail ? 'Copied' : 'Gmail'}
                        </p>
                        <a
                          href={`mailto:${DEVELOPER.contact.email}`}
                          className="mt-0.5 block break-all text-xs text-slate-100 hover:text-white"
                        >
                          {DEVELOPER.contact.email}
                        </a>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/4 p-4 text-left transition-colors hover:border-[#8ec5ff]/40">
                      <div className="flex items-center justify-between text-[#8ec5ff]">
                        <Phone className="h-4 w-4" />
                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:+91${DEVELOPER.contact.phone}`}
                            className="font-mono-tech text-[9px] tracking-[0.14em] text-[#b6d4ff] uppercase hover:text-white"
                          >
                            Call
                          </a>
                          <button
                            type="button"
                            onClick={copyPhone}
                            aria-label="Copy phone number"
                            className="text-slate-400 hover:text-white cursor-pointer"
                          >
                            {copiedPhone ? <Check className="h-3.5 w-3.5 text-[#8ec5ff]" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-400 uppercase">
                          {copiedPhone ? 'Copied' : 'Contact No'}
                        </p>
                        <a
                          href={`tel:+91${DEVELOPER.contact.phone}`}
                          className="mt-0.5 block text-xs text-slate-100 hover:text-white"
                        >
                          {DEVELOPER.contact.phone}
                        </a>
                      </div>
                    </div>

                    <a
                      href={DEVELOPER.contact.github}
                      target="_blank"
                      rel="noreferrer"
                      className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/4 p-4 transition-colors hover:border-[#8ec5ff]/40"
                    >
                      <GithubIcon className="h-4 w-4 text-[#8ec5ff]" />
                      <div className="mt-3">
                        <p className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-400 uppercase">
                          GitHub
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-100">
                          {DEVELOPER.contact.githubLabel}
                        </p>
                      </div>
                    </a>

                    <a
                      href={DEVELOPER.contact.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/4 p-4 transition-colors hover:border-[#8ec5ff]/40"
                    >
                      <LinkedinIcon className="h-4 w-4 text-[#8ec5ff]" />
                      <div className="mt-3">
                        <p className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-400 uppercase">
                          LinkedIn
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-100">
                          {DEVELOPER.contact.linkedinLabel}
                        </p>
                      </div>
                    </a>
                  </div>

                  <p className="font-mono-tech text-[10px] text-slate-400">
                    {DEVELOPER.contact.note}
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="contact-name" className="font-mono-tech block text-[10px] tracking-[0.2em] text-slate-300 uppercase">
                          Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={formState.name}
                          onChange={(e) => { setFormState((s) => ({ ...s, name: e.target.value })); setFormStatus('idle') }}
                          placeholder="Your name"
                          className="mt-1.5 w-full rounded-xl border border-white/14 bg-[#050b18]/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-[#8ec5ff]/60"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="font-mono-tech block text-[10px] tracking-[0.2em] text-slate-300 uppercase">
                          Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={formState.email}
                          onChange={(e) => { setFormState((s) => ({ ...s, email: e.target.value })); setFormStatus('idle') }}
                          placeholder="you@example.com"
                          className="mt-1.5 w-full rounded-xl border border-white/14 bg-[#050b18]/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-[#8ec5ff]/60"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="font-mono-tech block text-[10px] tracking-[0.2em] text-slate-300 uppercase">
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={formState.message}
                        onChange={(e) => { setFormState((s) => ({ ...s, message: e.target.value })); setFormStatus('idle') }}
                        placeholder="Tell me about your idea, collaboration, or project..."
                        className="mt-1.5 w-full resize-none rounded-xl border border-white/14 bg-[#050b18]/75 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-[#8ec5ff]/60"
                      />
                    </div>

                    {formStatus === 'error' && (
                      <p className="text-xs text-rose-300">{formError}</p>
                    )}

                    {formStatus === 'sent' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#8ec5ff]/35 bg-[#8ec5ff]/10 px-4 py-3 text-xs text-[#dcebff]">
                        <span>Ready to send directly to {DEVELOPER.contact.email}.</span>
                        {mailtoHref && (
                          <a
                            href={mailtoHref}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#8ec5ff]/45 bg-white/12 px-3 py-1 font-mono-tech text-[10px] tracking-[0.14em] text-white uppercase hover:bg-white/20"
                          >
                            <Mail className="h-3 w-3" />
                            Open Email App
                          </a>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#a8d1ff]/45 bg-white/12 px-6 py-3 font-display text-xs font-medium tracking-[0.22em] text-white uppercase transition-all hover:bg-white/20 cursor-pointer sm:w-auto"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Transmit Message</span>
                    </button>
                  </form>

                  <div className="hairline-divider pt-2" />

                  {/* Final Cinematic Closing Message */}
                  <div className="pt-2 text-center">
                    <p className="font-mono-tech text-[10px] tracking-[0.34em] text-slate-400 uppercase">
                      THE JOURNEY DOESN’T END HERE.
                    </p>
                    <p className="font-display mt-2 text-lg font-medium tracking-[0.18em] text-white sm:text-xl">
                      LET’S BUILD SOMETHING EXTRAORDINARY.
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
