import { useState } from 'react'
import { Navbar } from '../components/public/Navbar'
import { Hero } from '../components/public/Hero'
import { Services } from '../components/public/Services'
import { About } from '../components/public/About'
import { Booking } from '../components/public/Booking'
import { Footer } from '../components/public/Footer'
import { SetupBanner } from '../components/SetupBanner'
import { usePublicData } from '../lib/usePublicData'
import type { Service } from '../types'

export default function Home() {
  const { services, settings, loading, error, setupMissing, refresh } = usePublicData()
  const [pendingService, setPendingService] = useState<Service | null>(null)

  const scrollToBooking = () => {
    const el = document.getElementById('booking')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const scrollToServices = () => {
    const el = document.getElementById('services')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSelectService = (s: Service) => {
    setPendingService(s)
  }

  return (
    <div className="relative">
      <Navbar settings={settings} onBook={scrollToBooking} />
      <main>
        <Hero settings={settings} onBook={scrollToBooking} onExplore={scrollToServices} />
        <Services services={services} loading={loading} onSelect={handleSelectService} />
        <About />
        <Booking
          services={services}
          settings={settings}
          catalogLoading={loading}
          loadError={error}
          setupMissing={setupMissing}
          onRetryLoad={() => void refresh()}
          selectedService={pendingService}
          onCleared={() => setPendingService(null)}
        />
      </main>
      <Footer settings={settings} />
      <SetupBanner />
    </div>
  )
}
