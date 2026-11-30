import { ArrowUpRight, MapPin, Key, Home } from 'lucide-react'
import { IMAGES } from '../../lib/images'
import type { BusinessSettings } from '../../types'

interface Props {
  settings: BusinessSettings | null
  onBook: () => void
  onExplore: () => void
}

export function Hero({ settings, onBook, onExplore }: Props) {
  return (
    <section id="top" className="relative pt-32 md:pt-36 pb-24 overflow-hidden">
      {/* Soft ambient lighting */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(1100px 600px at 80% -10%, rgba(204, 142, 38, 0.08), transparent 60%), radial-gradient(1000px 500px at 0% 30%, rgba(22, 34, 50, 0.06), transparent 60%)',
        }}
      />

      <div className="container-x">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          {/* Left: copy */}
          <div className="lg:col-span-7 relative z-10">
            <div className="eyebrow mb-6 animate-fade-up">
              Curated property viewings · By appointment
            </div>

            <h1 className="font-display text-[44px] md:text-[64px] lg:text-[78px] leading-[0.95] tracking-[-0.02em] text-ink-900 text-balance animate-fade-up">
              See your next home,
              <br />
              <span className="italic font-medium text-ink-700">on your terms.</span>
            </h1>

            <p className="mt-7 max-w-xl text-[16.5px] leading-[1.65] text-ink-600 text-pretty animate-fade-up">
              A boutique property viewing service for thoughtful buyers and renters.
              We coordinate private tours of apartments, houses, and luxury homes —
              guided by an advisor who knows the neighborhood, the building, and the
              listing.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3 animate-fade-up">
              <button onClick={onBook} className="btn-primary group">
                Reserve your viewing
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
              <button onClick={onExplore} className="btn-ghost">
                Explore viewing types
              </button>
            </div>

            <div className="mt-14 grid grid-cols-3 max-w-md gap-6 animate-fade-up">
              <Stat value="Online" label="Viewing requests" />
              <Stat value="Your pick" label="Of open times" />
              <Stat value="Confirmed" label="Before each viewing" />
            </div>
          </div>

          {/* Right: visual composition */}
          <div className="lg:col-span-5 relative">
            <div className="relative h-[460px] md:h-[560px] lg:h-[640px]">
              {/* Main image */}
              <div className="absolute inset-0 rounded-[28px] overflow-hidden shadow-glow animate-scale-in">
                <img
                  src={IMAGES.hero}
                  alt="Bright modern living room of a luxury apartment available for viewing"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent to-transparent" />
                {/* corner badge */}
                <div className="absolute top-5 left-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur text-[11px] tracking-[0.18em] uppercase text-ink-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Now hosting tours
                </div>
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-sand-50">
                  <div>
                    <p className="text-[12px] tracking-[0.18em] uppercase opacity-80">
                      Featured viewing
                    </p>
                    <p className="font-display text-2xl md:text-3xl mt-1">
                      Northbrook Penthouse
                    </p>
                    <p className="flex items-center gap-1.5 text-[12.5px] opacity-90 mt-1.5">
                      <MapPin size={12} /> Hudson Heights · 3 bed
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating mini card */}
              <div className="hidden md:block absolute -bottom-8 -left-10 w-64 bg-white rounded-2xl shadow-soft border border-ink-100 p-4 animate-fade-up">
                <div className="flex items-center gap-3">
                  <img
                    src={IMAGES.house}
                    className="h-12 w-12 rounded-xl object-cover"
                    alt=""
                  />
                  <div>
                    <p className="text-[11px] tracking-[0.15em] uppercase text-ink-500">
                      Next opening
                    </p>
                    <p className="text-[13.5px] font-medium text-ink-900">
                      Tomorrow · 10:30 AM
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 hairline flex items-center gap-2 text-[12px] text-ink-600">
                  <Key size={13} className="text-gold-500" /> Private guided tour
                </div>
              </div>

              {/* Floating note */}
              <div className="hidden lg:block absolute -top-6 -right-8 bg-ink-900 text-sand-50 rounded-2xl p-4 w-52 shadow-soft animate-fade-up">
                <div className="flex items-center gap-1.5 text-gold-300">
                  <Key size={12} />
                  <span className="text-[10.5px] tracking-[0.2em] uppercase">Private viewings</span>
                </div>
                <p className="mt-2 text-[13px] leading-snug">
                  Pick a viewing type and a time — we confirm access before you visit.
                </p>
                <p className="text-[10.5px] tracking-[0.2em] uppercase mt-2 text-ink-300">
                  — How booking works
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Viewing types strip */}
        <div className="mt-20 lg:mt-24 hairline pt-6 flex flex-wrap items-center justify-between gap-y-4 text-[12.5px] tracking-[0.15em] uppercase text-ink-500">
          <span className="flex items-center gap-2">
            <Home size={13} /> Viewings for
          </span>
          <span className="font-display text-base text-ink-700">Apartments</span>
          <span className="font-display text-base text-ink-700">Houses</span>
          <span className="font-display text-base text-ink-700">Rentals</span>
          <span className="font-display text-base text-ink-700">Investments</span>
          <span className="font-display text-base text-ink-700">Virtual tours</span>
        </div>
      </div>
    </section>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-[26px] md:text-[30px] text-ink-900 leading-none tracking-tight">
        {value}
      </p>
      <p className="mt-2 text-[11px] tracking-[0.18em] uppercase text-ink-500 leading-tight">
        {label}
      </p>
    </div>
  )
}
