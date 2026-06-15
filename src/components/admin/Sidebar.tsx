import { LogOut, LayoutDashboard, CalendarCheck, Home, Clock, CalendarX, Settings, type LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

export type AdminPage =
  | 'overview'
  | 'appointments'
  | 'services'
  | 'hours'
  | 'blocked'
  | 'settings'

interface Props {
  current: AdminPage
  onNavigate: (p: AdminPage) => void
  onSignOut: () => void
  userEmail: string | null
}

const items: { key: AdminPage; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { key: 'services', label: 'Viewing Types', icon: Home },
  { key: 'hours', label: 'Business Hours', icon: Clock },
  { key: 'blocked', label: 'Blocked Dates', icon: CalendarX },
  { key: 'settings', label: 'Business Settings', icon: Settings },
]

export function Sidebar({ current, onNavigate, onSignOut, userEmail }: Props) {
  return (
    <aside className="w-64 shrink-0 border-r border-ink-100 bg-[#faf8f3] hidden lg:flex flex-col min-h-screen sticky top-0">
      <div className="px-5 py-6 flex items-center gap-3 border-b border-ink-100/80">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-sand-50 font-display">
          M
        </span>
        <div>
          <p className="font-display text-[15px] tracking-tight text-ink-900 leading-none">
            Maison Estate
          </p>
          <p className="text-[10px] tracking-[0.2em] uppercase text-ink-500 mt-1">
            Coordinator
          </p>
        </div>
      </div>

      <nav className="p-3 flex-1 space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={cn('nav-link w-full', current === item.key && 'active')}
            >
              <Icon size={16} />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="p-3 border-t border-ink-100/80">
        <div className="px-3 py-2.5 mb-2">
          <p className="text-[10px] tracking-[0.18em] uppercase text-ink-400">
            Signed in
          </p>
          <p className="text-[12.5px] text-ink-700 truncate mt-1">
            {userEmail ?? '—'}
          </p>
        </div>
        <button
          onClick={onSignOut}
          className="nav-link w-full text-ink-500 hover:text-ink-900"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </aside>
  )
}

export function SidebarMobile({
  current,
  onNavigate,
}: {
  current: AdminPage
  onNavigate: (p: AdminPage) => void
}) {
  return (
    <div className="lg:hidden border-b border-ink-100 bg-white sticky top-0 z-30">
      <div className="flex overflow-x-auto px-4 py-2 gap-1">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={cn(
                'shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-medium transition-colors',
                current === item.key
                  ? 'bg-ink-900 text-sand-50'
                  : 'text-ink-600 hover:bg-sand-50'
              )}
            >
              <Icon size={14} />
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
