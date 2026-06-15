import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useAdminAuth } from '../lib/useAdminAuth'
import { AdminLogin } from '../components/admin/AdminLogin'
import { Sidebar, SidebarMobile, type AdminPage } from '../components/admin/Sidebar'
import { Overview } from '../components/admin/Overview'
import { Appointments } from '../components/admin/Appointments'
import { ServicesAdmin } from '../components/admin/ServicesAdmin'
import { BusinessHoursAdmin } from '../components/admin/BusinessHoursAdmin'
import { BlockedDatesAdmin } from '../components/admin/BlockedDatesAdmin'
import { BusinessSettingsAdmin } from '../components/admin/BusinessSettingsAdmin'
import { SetupBanner } from '../components/SetupBanner'

export default function AdminDashboard() {
  const { loading, authed, isAdmin, userEmail, signOut, refresh } = useAdminAuth()
  const [page, setPage] = useState<AdminPage>('overview')

  if (loading) {
    return (
      <>
        <div className="min-h-screen flex items-center justify-center bg-[#fbf9f5]">
          <div className="text-center">
            <Loader2 className="animate-spin mx-auto text-ink-400 mb-3" size={22} />
            <p className="text-[12.5px] tracking-[0.18em] uppercase text-ink-500">
              Verifying access…
            </p>
          </div>
        </div>
        <SetupBanner />
      </>
    )
  }

  if (!authed) {
    return (
      <>
        <AdminLogin onSignedIn={() => void refresh()} />
        <SetupBanner />
      </>
    )
  }

  if (!isAdmin) {
    return (
      <>
        <AdminLogin
          unauthorized
          userEmail={userEmail}
          onSignOut={async () => {
            await signOut()
          }}
        />
        <SetupBanner />
      </>
    )
  }

  return (
    <div className="admin-shell flex">
      <Sidebar
        current={page}
        onNavigate={setPage}
        onSignOut={async () => {
          await signOut()
        }}
        userEmail={userEmail}
      />
      <div className="flex-1 min-w-0">
        <SidebarMobile current={page} onNavigate={setPage} />
        <div className="p-6 md:p-10 max-w-[1400px]">
          {page === 'overview' && <Overview onNavigate={setPage} />}
          {page === 'appointments' && <Appointments />}
          {page === 'services' && <ServicesAdmin />}
          {page === 'hours' && <BusinessHoursAdmin />}
          {page === 'blocked' && <BlockedDatesAdmin />}
          {page === 'settings' && <BusinessSettingsAdmin />}
        </div>
      </div>
      <SetupBanner />
    </div>
  )
}
