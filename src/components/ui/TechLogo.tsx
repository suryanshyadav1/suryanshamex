interface TechLogoProps {
  id: string
  className?: string
}

export function TechLogo({ id, className = 'h-7 w-7' }: TechLogoProps) {
  switch (id) {
    case 'c':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <polygon points="18,2 32,10 32,26 18,34 4,26 4,10" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.08" />
          <path d="M23.5 13.5A7.5 7.5 0 1 0 23.5 22.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'cpp':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <polygon points="18,2 32,10 32,26 18,34 4,26 4,10" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.08" />
          <path d="M18.2 13.6A6.5 6.5 0 1 0 18.2 22.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M21.5 18h4M23.5 16v4M27.5 18h3M29 16.5v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case 'java':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M10 17h14v5a7 7 0 0 1-14 0v-5Z" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.08" />
          <path d="M24 18.5h2a2.5 2.5 0 0 1 0 5h-2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 30h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M15 7c1.5 2-1.5 3.5 0 5.5M19.5 6c1.5 2-1.5 3.8 0 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'python':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 5c-5 0-5.5 2.4-5.5 5v3h8v1.8H9.8C7.2 14.8 5 16.8 5 20.5s2 5.4 5 5.4h2.5v-3.5c0-2.8 2.2-4.8 5.2-4.8h6.2c2.1 0 3.6-1.4 3.6-3.6V10c0-2.8-2.4-5-9.5-5Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.09" />
          <path d="M18 31c5 0 5.5-2.4 5.5-5v-3h-8v-1.8h10.7c2.6 0 4.8-2 4.8-5.7s-2-5.4-5-5.4h-2.5v3.5c0 2.8-2.2 4.8-5.2 4.8h-6.2c-2.1 0-3.6 1.4-3.6 3.6V26c0 2.8 2.4 5 9.5 5Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.05" />
          <circle cx="15.2" cy="9.5" r="1.2" fill="currentColor" />
          <circle cx="20.8" cy="26.5" r="1.2" fill="currentColor" />
        </svg>
      )
    case 'html':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 5h24l-2.2 22.5L18 31l-9.8-3.5L6 5Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.08" />
          <path d="M23.5 11.5h-11l.5 5.5h9.5l-.6 6.2L18 24.6l-3.9-1.4-.3-2.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'css':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 5h24l-2.2 22.5L18 31l-9.8-3.5L6 5Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.08" />
          <path d="M12.5 11.5h11l-.5 5.5h-9l-.3 0m9.3 0-.6 6.2L18 24.6l-3.9-1.4-.3-2.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'javascript':
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="28" height="28" rx="4" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.08" />
          <path d="M16 14v10.2c0 2.2-1.1 3.3-3 3.3-1.2 0-2.1-.4-2.8-1.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M26 16.4c-.5-.9-1.4-1.4-2.7-1.4-1.6 0-2.7.9-2.7 2.2 0 1.3.9 2 2.7 2.6 1.8.6 2.8 1.4 2.8 3 0 1.7-1.3 2.9-3.3 2.9-1.5 0-2.7-.6-3.4-1.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
  }
}
