import { useEffect, useState } from 'react'
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  Home,
  Loader2,
  AlertCircle,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatTime12h, toDateString } from '../../lib/utils'
import { businessToday, parseDateKey, resolveTimeZone } from '../../lib/businessTime'
import { PageHeader } from './PageHeader'
import type { Appointment, Service } from '../../types'

interface Stats {
  upcoming: number
  pending: number
  completed: number
  activeServices: number
  todayCount: number
  thisWeek: number
}

export function Overview({ onNavigate }: { onNavigate: (p: any) => void }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [upcoming, setUpcoming] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [apptsRes, servicesRes, settingsRes] = await Promise.all([
          supabase
            .from('appointments')
            .select('*, services(*)')
            .order('appointment_date', { ascending: true })
            .order('start_time', { ascending: true }),
          supabase.from('services').select('*').eq('is_active', true),
          supabase.from('business_settings').select('*').limit(1).maybeSingle(),
        ])

        // "Today" is the business's day; the device date only if the settings can't be read
        // or hold an invalid time zone.
        const timeZone = settingsRes.error ? null : resolveTimeZone(settingsRes.data)
        const todayDate = timeZone ? businessToday(timeZone) : new Date()
        const today = toDateString(todayDate)
        const inSevenDays = new Date(todayDate)
        inSevenDays.setDate(inSevenDays.getDate() + 7)
        const sevenDays = toDateString(inSevenDays)

        const appts = (apptsRes.data || []) as Appointment[]
        const svcs = (servicesRes.data || []) as Service[]

        const upcoming = appts.filter(
          (a) => a.appointment_date >= today && a.status !== 'cancelled'
        )
        const pending = appts.filter((a) => a.status === 'pending')
        const completed = appts.filter((a) => a.status === 'completed')
        const todayCount = appts.filter(
          (a) => a.appointment_date === today && a.status !== 'cancelled'
        ).length
        const thisWeek = appts.filter(
          (a) =>
            a.appointment_date >= today &&
            a.appointment_date <= sevenDays &&
            a.status !== 'cancelled'
        ).length

        setStats({
          upcoming: upcoming.length,
          pending: pending.length,
          completed: completed.length,
          activeServices: svcs.length,
          todayCount,
          thisWeek,
        })
        setUpcoming(upcoming.slice(0, 6))
      } catch (err) {
        console.error('Overview load error:', err)
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="animate-spin text-ink-400" />
      </div>
    )
  }

  const cards = [
    {
      label: 'Upcoming viewings',
      value: stats?.upcoming ?? 0,
      sub: `${stats?.todayCount ?? 0} today · ${stats?.thisWeek ?? 0} this week`,
      icon: CalendarCheck,
      tone: 'navy',
    },
    {
      label: 'Pending requests',
      value: stats?.pending ?? 0,
      sub: 'Awaiting confirmation',
      icon: Clock,
      tone: 'gold',
    },
    {
      label: 'Completed viewings',
      value: stats?.completed ?? 0,
      sub: 'All-time',
      icon: CheckCircle2,
      tone: 'emerald',
    },
    {
      label: 'Active viewing types',
      value: stats?.activeServices ?? 0,
      sub: 'Visible to clients',
      icon: Home,
      tone: 'ink',
    },
  ]

  const toneClasses: Record<string, string> = {
    navy: 'bg-navy-50 text-navy-700',
    gold: 'bg-gold-50 text-gold-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    ink: 'bg-ink-100 text-ink-700',
  }

  return (
    <div>
      <PageHeader
        eyebrow="Today"
        title="Welcome back."
        description="A snapshot of viewing activity and what needs your attention."
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="admin-card p-5 hover:shadow-soft transition-shadow">
              <div className="flex items-center justify-between mb-5">
                <div
                  className={`h-9 w-9 rounded-lg flex items-center justify-center ${toneClasses[c.tone]}`}
                >
                  <Icon size={16} />
                </div>
                <TrendingUp size={14} className="text-ink-300" />
              </div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-ink-500">
                {c.label}
              </p>
              <p className="font-display text-[34px] leading-none text-ink-900 mt-1.5 tracking-tight">
                {c.value}
              </p>
              <p className="text-[12px] text-ink-500 mt-2">{c.sub}</p>
            </div>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="admin-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-xl tracking-tight text-ink-900">
                Next viewings
              </h2>
              <p className="text-[12.5px] text-ink-500 mt-0.5">
                The upcoming appointments you'll host or confirm.
              </p>
            </div>
            <button
              onClick={() => onNavigate('appointments')}
              className="text-[12px] text-ink-600 hover:text-ink-900 inline-flex items-center gap-1"
            >
              View all <ArrowUpRight size={12} />
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="text-center py-12 text-ink-500 text-[14px]">
              No upcoming viewings yet.
            </div>
          ) : (
            <div className="divide-y divide-ink-100">
              {upcoming.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between py-3.5 first:pt-0"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-ink-900 truncate">
                      {a.full_name}
                    </p>
                    <p className="text-[12px] text-ink-500 truncate">
                      {a.services?.name ?? 'Viewing'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12.5px] font-medium text-ink-900">
                      {parseDateKey(a.appointment_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                    <p className="text-[12px] text-ink-500">
                      {formatTime12h(a.start_time)}
                    </p>
                  </div>
                  <span
                    className={`badge ml-4 capitalize ${
                      a.status === 'pending'
                        ? 'badge-pending'
                        : a.status === 'confirmed'
                        ? 'badge-confirmed'
                        : a.status === 'completed'
                        ? 'badge-completed'
                        : 'badge-cancelled'
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card p-6 bg-gradient-to-br from-ink-950 to-ink-900 text-sand-50 relative overflow-hidden">
          <div className="absolute -top-6 -right-6 h-32 w-32 rounded-full bg-gold-400/20 blur-3xl" />
          <div className="relative">
            <div className="inline-flex h-9 w-9 rounded-lg bg-sand-50/10 items-center justify-center mb-5">
              <AlertCircle size={16} className="text-gold-300" />
            </div>
            <p className="text-[11px] tracking-[0.22em] uppercase text-sand-100/60">
              Needs attention
            </p>
            <p className="font-display text-3xl leading-tight mt-2 tracking-tight">
              {stats?.pending ?? 0} pending requests
            </p>
            <p className="text-[13px] text-sand-100/80 mt-3 leading-relaxed">
              Confirm new viewing requests so clients receive their access details
              and time block.
            </p>
            <button
              onClick={() => onNavigate('appointments')}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sand-50 text-ink-900 text-[13px] font-medium hover:bg-sand-100 transition-colors"
            >
              Review pending <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
