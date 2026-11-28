import { useEffect, useMemo, useState } from 'react'
import {
  Loader2,
  Mail,
  Phone,
  Search,
  StickyNote,
  Calendar,
  Clock,
  Filter,
  ChevronDown,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { cn, formatTime12h } from '../../lib/utils'
import { parseDateKey } from '../../lib/businessTime'
import { PageHeader } from './PageHeader'
import type { Appointment, AppointmentStatus } from '../../types'

const STATUSES: { key: 'all' | AppointmentStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
]

export function Appointments() {
  const [list, setList] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<(typeof STATUSES)[number]['key']>('all')
  const [query, setQuery] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*, services(*)')
        .order('appointment_date', { ascending: false })
        .order('start_time', { ascending: false })
      if (error) throw error
      setList((data || []) as Appointment[])
    } catch (err) {
      console.error('Load appointments error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return list.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false
      if (!q) return true
      return (
        a.full_name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q) ||
        a.services?.name?.toLowerCase().includes(q)
      )
    })
  }, [list, filter, query])

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id)
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id)
      if (error) throw error
      setList((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      )
    } catch (err: any) {
      console.error('Update status error:', err)
      alert(
        err?.code === '23P01'
          ? 'This time overlaps another booking.'
          : err?.message || 'Could not update the status. Please try again.'
      )
    } finally {
      setUpdatingId(null)
      setOpenMenuId(null)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Bookings"
        title="Appointments"
        description="Confirm, complete, or cancel viewing requests. Updates appear instantly for clients."
      />

      <div className="admin-card p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by client name, email, phone, or viewing type…"
              className="admin-input pl-10"
            />
          </div>
          <div className="flex items-center gap-1.5 bg-[#f6f5f2] p-1 rounded-lg">
            <Filter size={13} className="text-ink-400 ml-2" />
            {STATUSES.map((s) => (
              <button
                key={s.key}
                onClick={() => setFilter(s.key)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors',
                  filter === s.key
                    ? 'bg-white text-ink-900 shadow-sm'
                    : 'text-ink-500 hover:text-ink-900'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="animate-spin text-ink-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center text-ink-500 text-[14px]">
            {list.length === 0 ? 'No appointments yet.' : 'No appointments match the current filter.'}
          </div>
        ) : (
          <div className="divide-y divide-ink-100">
            {filtered.map((a) => (
              <AppointmentRow
                key={a.id}
                appointment={a}
                updating={updatingId === a.id}
                menuOpen={openMenuId === a.id}
                onToggleMenu={() =>
                  setOpenMenuId((curr) => (curr === a.id ? null : a.id))
                }
                onUpdateStatus={(s) => updateStatus(a.id, s)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function AppointmentRow({
  appointment,
  updating,
  menuOpen,
  onToggleMenu,
  onUpdateStatus,
}: {
  appointment: Appointment
  updating: boolean
  menuOpen: boolean
  onToggleMenu: () => void
  onUpdateStatus: (s: AppointmentStatus) => void
}) {
  const dt = parseDateKey(appointment.appointment_date)
  const statusBadge =
    appointment.status === 'pending'
      ? 'badge-pending'
      : appointment.status === 'confirmed'
      ? 'badge-confirmed'
      : appointment.status === 'completed'
      ? 'badge-completed'
      : 'badge-cancelled'

  return (
    <div className="p-5 md:p-6 hover:bg-[#fafaf7] transition-colors">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Client + service */}
        <div className="lg:w-72 shrink-0">
          <p className="font-display text-[18px] text-ink-900 leading-tight tracking-tight">
            {appointment.full_name}
          </p>
          <p className="text-[12.5px] text-ink-500 mt-0.5">
            {appointment.services?.name ?? 'Viewing'}
          </p>
        </div>

        {/* Time */}
        <div className="lg:w-56 shrink-0">
          <div className="flex items-center gap-2 text-[13px] text-ink-700">
            <Calendar size={13} className="text-ink-400" />
            {dt.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
          <div className="flex items-center gap-2 text-[13px] text-ink-700 mt-1">
            <Clock size={13} className="text-ink-400" />
            {formatTime12h(appointment.start_time)} – {formatTime12h(appointment.end_time)}
          </div>
        </div>

        {/* Contact */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-[12.5px] text-ink-600 truncate">
            <Mail size={12} className="text-ink-400" />
            <a href={`mailto:${appointment.email}`} className="hover:text-ink-900 truncate">
              {appointment.email}
            </a>
          </div>
          <div className="flex items-center gap-2 text-[12.5px] text-ink-600 mt-1">
            <Phone size={12} className="text-ink-400" />
            <a href={`tel:${appointment.phone}`} className="hover:text-ink-900">
              {appointment.phone}
            </a>
          </div>
          {appointment.notes && (
            <div className="mt-2 flex gap-2 text-[12px] text-ink-500 italic">
              <StickyNote size={12} className="shrink-0 mt-0.5" />
              <span className="line-clamp-2">{appointment.notes}</span>
            </div>
          )}
        </div>

        {/* Status + action */}
        <div className="flex items-center gap-3 lg:flex-col lg:items-end">
          <span className={cn('badge capitalize', statusBadge)}>
            {appointment.status}
          </span>
          <div className="relative">
            <button
              onClick={onToggleMenu}
              disabled={updating}
              className="admin-btn-secondary !py-1.5 !px-3 !text-[12px]"
            >
              {updating ? <Loader2 size={12} className="animate-spin" /> : 'Update'}
              <ChevronDown size={12} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white border border-ink-100 rounded-lg shadow-soft py-1 z-20 animate-fade-in">
                {(['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]).map(
                  (s) => (
                    <button
                      key={s}
                      onClick={() => onUpdateStatus(s)}
                      disabled={s === appointment.status}
                      className={cn(
                        'w-full text-left px-3 py-2 text-[12.5px] capitalize hover:bg-sand-50 disabled:text-ink-300',
                        s === appointment.status && 'font-medium'
                      )}
                    >
                      Mark as {s}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
