import { Clock, ArrowUpRight } from 'lucide-react'
import { formatDuration, formatPrice } from '../../lib/utils'
import { imageForService } from '../../lib/images'
import type { Service } from '../../types'

interface Props {
  services: Service[]
  loading: boolean
  onSelect: (service: Service) => void
}

export function Services({ services, loading, onSelect }: Props) {
  return (
    <section id="services" className="py-24 md:py-32 relative">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <div className="eyebrow mb-5">Viewing types</div>
            <h2 className="font-display text-[36px] md:text-[52px] leading-[1.02] tracking-[-0.02em] text-ink-900 text-balance">
              Built around the way you actually
              <span className="italic font-medium text-ink-700"> see a property.</span>
            </h2>
          </div>
          <p className="md:max-w-sm text-[15px] leading-relaxed text-ink-600">
            From a quick rental walk-through to a full investment property
            assessment, each viewing is hosted by a dedicated property advisor.
          </p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl border border-ink-100 bg-white h-[440px] animate-pulse"
              />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="font-display text-2xl text-ink-700">
              New viewing types are being curated.
            </p>
            <p className="mt-2 text-ink-500 text-sm">
              Check back shortly to schedule your tour.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {services.map((service, idx) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={idx}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ServiceCard({
  service,
  index,
  onSelect,
}: {
  service: Service
  index: number
  onSelect: (s: Service) => void
}) {
  const img = imageForService(service.name)
  return (
    <button
      onClick={() => onSelect(service)}
      className="group relative text-left rounded-3xl bg-white border border-ink-100 overflow-hidden hover:shadow-soft transition-all duration-500 ease-expo hover:-translate-y-1"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={img}
          alt={service.name}
          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-expo group-hover:scale-[1.06]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/30 via-transparent to-transparent" />
        <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[10.5px] tracking-[0.18em] uppercase text-ink-700">
          <Clock size={10} /> {formatDuration(service.duration_minutes)}
        </div>
        <div className="absolute bottom-4 right-4 h-9 w-9 rounded-full bg-white text-ink-900 flex items-center justify-center transition-all duration-500 group-hover:bg-ink-900 group-hover:text-sand-50">
          <ArrowUpRight size={15} />
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-[21px] tracking-tight text-ink-900 leading-snug">
            {service.name}
          </h3>
          <div className="text-right shrink-0">
            <p className="text-[10px] tracking-[0.18em] uppercase text-ink-400">From</p>
            <p className="font-display text-[20px] text-ink-900 leading-none mt-0.5">
              {formatPrice(service.price)}
            </p>
          </div>
        </div>
        {service.description && (
          <p className="mt-3 text-[13.5px] text-ink-600 leading-relaxed line-clamp-3">
            {service.description}
          </p>
        )}

        <div className="mt-5 pt-5 hairline flex items-center justify-between">
          <span className="text-[12px] tracking-[0.14em] uppercase text-ink-500">
            Reserve viewing
          </span>
          <span className="text-[12px] font-medium text-ink-900 group-hover:underline underline-offset-4">
            Continue →
          </span>
        </div>
      </div>
    </button>
  )
}
