import { Mail, MapPin, Phone, Instagram, Linkedin, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { BusinessSettings } from '../../types'

// Social profiles: add your profile URL to show its icon. Entries without a URL stay hidden.
const SOCIAL_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Instagram', href: '', icon: Instagram },
  { label: 'LinkedIn', href: '', icon: Linkedin },
]

interface Props {
  settings: BusinessSettings | null
}

export function Footer({ settings }: Props) {
  const businessName = settings?.business_name || 'Maison Estate'
  const email = settings?.business_email || 'concierge@maisonestate.com'
  const phone = settings?.business_phone || '+1 (212) 555-0148'
  const address = settings?.business_address || '142 West Broadway, New York, NY 10013'
  const socialLinks = SOCIAL_LINKS.filter((link) => link.href)

  return (
    <footer className="bg-ink-950 text-sand-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-noise opacity-[0.04]" />
      <div className="container-x relative pt-20 pb-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sand-50 text-ink-900 font-display">
                M
              </span>
              <span className="font-display text-2xl tracking-tight">{businessName}</span>
            </div>
            <p className="mt-6 text-[15px] leading-[1.7] text-sand-200/90 max-w-md">
              A boutique property viewing service for buyers, renters, and
              investors who would rather walk the floor than scroll the listing.
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-8 flex items-center gap-3">
                {socialLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="btn-icon !bg-transparent !text-sand-100 !border-sand-100/20 hover:!bg-sand-100/10 hover:!text-sand-50"
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <p className="text-[11px] tracking-[0.22em] uppercase text-sand-200/60 mb-5">
              Explore
            </p>
            <ul className="space-y-3 text-[14px] text-sand-100/85">
              <li><a href="#services" className="hover:text-sand-50 transition-colors">Viewing types</a></li>
              <li><a href="#about" className="hover:text-sand-50 transition-colors">Our approach</a></li>
              <li><a href="#process" className="hover:text-sand-50 transition-colors">The process</a></li>
              <li><a href="#booking" className="hover:text-sand-50 transition-colors">Book a viewing</a></li>
              <li><Link to="/admin" className="hover:text-sand-50 transition-colors">Admin sign in</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-sand-200/60 mb-5">
              Contact
            </p>
            <ul className="space-y-4 text-[14px] text-sand-100/85">
              <li className="flex gap-3 items-start">
                <MapPin size={16} className="shrink-0 mt-0.5 text-gold-300" />
                <span className="leading-relaxed">{address}</span>
              </li>
              <li className="flex gap-3 items-center">
                <Phone size={16} className="text-gold-300" />
                <a href={`tel:${phone}`} className="hover:text-sand-50 transition-colors">
                  {phone}
                </a>
              </li>
              <li className="flex gap-3 items-center">
                <Mail size={16} className="text-gold-300" />
                <a href={`mailto:${email}`} className="hover:text-sand-50 transition-colors">
                  {email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-sand-100/10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-[12px] text-sand-200/60 tracking-wide">
          <p>© {new Date().getFullYear()} {businessName}. All rights reserved.</p>
          <p className="text-[11px] tracking-[0.2em] uppercase">
            Designed for thoughtful viewings.
          </p>
        </div>
      </div>
    </footer>
  )
}
