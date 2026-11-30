import { CheckCircle2, KeyRound, MapPinned, MessageSquareText } from 'lucide-react'
import { IMAGES } from '../../lib/images'

const pillars = [
  {
    icon: KeyRound,
    title: 'Private access',
    body: 'We coordinate directly with listing agents and building managers so you walk in with the keys, not the awkward intro.',
  },
  {
    icon: MapPinned,
    title: 'Neighborhood truth',
    body: 'Your advisor walks the street, checks the commute, and knows the building before you ever step inside.',
  },
  {
    icon: MessageSquareText,
    title: 'Honest debriefs',
    body: 'A written follow-up with the things we noticed — light, sound, layout, condition — that listings never mention.',
  },
]

const promises = [
  'No-pressure tours, guided by an advisor — never a salesperson.',
  'Floor plans, building docs, and listing context shared beforehand.',
  'Coordination with sellers, landlords, and your schedule.',
  'A written debrief after every viewing.',
]

export function About() {
  return (
    <section id="about" className="py-24 md:py-32 bg-[#f3efe8] relative overflow-hidden">
      <div className="absolute inset-0 bg-noise opacity-[0.025] pointer-events-none" />
      <div className="container-x relative">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Visual side */}
          <div className="lg:col-span-6 relative">
            <div className="relative grid grid-cols-5 grid-rows-6 gap-3 h-[520px] md:h-[600px]">
              <div className="col-span-3 row-span-4 rounded-3xl overflow-hidden shadow-soft">
                <img
                  src={IMAGES.about}
                  alt="A property advisor walking a client through a sunlit apartment"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-2 row-span-3 rounded-3xl overflow-hidden shadow-soft">
                <img
                  src={IMAGES.aboutDetail}
                  alt="Interior detail of a refined home"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-2 row-span-3 rounded-3xl overflow-hidden shadow-soft">
                <img
                  src={IMAGES.keys}
                  alt="Property keys arranged on a clean desk"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-3 row-span-2 rounded-3xl bg-ink-900 text-sand-50 p-6 flex flex-col justify-between">
                <p className="font-display text-2xl leading-tight italic">
                  "We see your fourth living room with the same attention as your
                  first."
                </p>
                <div className="flex items-center gap-3 mt-4">
                  <div className="h-9 w-9 rounded-full bg-sand-100 text-ink-900 flex items-center justify-center font-display">
                    <KeyRound size={15} />
                  </div>
                  <div>
                    <p className="text-[12.5px]">Your property advisor</p>
                    <p className="text-[10.5px] tracking-[0.18em] uppercase text-ink-300">
                      Every viewing
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Copy side */}
          <div className="lg:col-span-6">
            <div className="eyebrow mb-5">A different kind of viewing</div>
            <h2 className="font-display text-[36px] md:text-[50px] leading-[1.02] tracking-[-0.02em] text-ink-900 text-balance">
              A boutique team, dedicated to one thing —
              <span className="italic font-medium text-ink-700">
                {' '}getting you inside the property.
              </span>
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.75] text-ink-600 max-w-xl">
              We aren't a listings platform. We're the people who meet you at the door,
              walk you through the building, and answer the question the listing left
              out. Every viewing is hosted by a property advisor who has already
              previewed the home before you arrive.
            </p>

            <ul className="mt-9 grid sm:grid-cols-2 gap-x-8 gap-y-3">
              {promises.map((p) => (
                <li key={p} className="flex gap-3 text-[14px] text-ink-700 leading-relaxed">
                  <CheckCircle2 size={17} className="shrink-0 text-emerald-600 mt-0.5" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>

            <div id="process" className="mt-12 grid sm:grid-cols-3 gap-5">
              {pillars.map((p) => (
                <div
                  key={p.title}
                  className="rounded-2xl bg-white/70 backdrop-blur border border-ink-100 p-5 hover:bg-white transition-colors"
                >
                  <p.icon size={18} className="text-ink-900" />
                  <h3 className="mt-3 font-display text-[18px] text-ink-900 tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] text-ink-600 leading-relaxed">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
