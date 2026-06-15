import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { BusinessSettings } from '../../types'

interface Props {
  settings: BusinessSettings | null
  onBook: () => void
}

const sections = [
  { label: 'Viewings', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Process', href: '#process' },
  { label: 'Book', href: '#booking' },
]

export function Navbar({ settings, onBook }: Props) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const businessName = settings?.business_name || 'Maison Estate'

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-expo',
        scrolled ? 'bg-[#fbf9f5]/85 backdrop-blur-xl border-b border-ink-100/80' : 'bg-transparent'
      )}
    >
      <div className="container-x flex items-center justify-between py-4 md:py-5">
        <a href="#top" className="flex items-center gap-2.5 group">
          <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-sand-50 text-[15px] font-display tracking-tight transition-transform group-hover:scale-105">
            M
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-gold-400" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[17px] tracking-tight text-ink-900">
              {businessName}
            </span>
            <span className="text-[9.5px] tracking-[0.25em] uppercase text-ink-500 mt-0.5">
              Premium Property Viewings
            </span>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          {sections.map((s) => (
            <a
              key={s.href}
              href={s.href}
              className="px-4 py-2 text-[13.5px] text-ink-700 hover:text-ink-900 transition-colors duration-200 relative group"
            >
              {s.label}
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-px w-0 bg-ink-900 transition-all duration-300 group-hover:w-6" />
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/admin"
            className="text-[12px] tracking-[0.12em] uppercase text-ink-500 hover:text-ink-900 transition-colors"
          >
            Admin
          </Link>
          <button onClick={onBook} className="btn-light">
            Schedule a viewing
            <span className="text-ink-400">→</span>
          </button>
        </div>

        <button className="md:hidden btn-icon" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-[#fbf9f5] border-t border-ink-100 animate-fade-in">
          <nav className="container-x py-6 flex flex-col gap-1">
            {sections.map((s) => (
              <a
                key={s.href}
                href={s.href}
                onClick={() => setOpen(false)}
                className="py-3 text-[15px] text-ink-800 border-b border-ink-100"
              >
                {s.label}
              </a>
            ))}
            <Link
              to="/admin"
              className="py-3 text-[15px] text-ink-500 border-b border-ink-100"
            >
              Admin Sign In
            </Link>
            <button
              onClick={() => {
                setOpen(false)
                onBook()
              }}
              className="btn-primary mt-4 w-full"
            >
              Schedule a viewing
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}
