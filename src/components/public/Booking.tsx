import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  Phone,
  Sparkles,
  User,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { generateAvailableSlots, isDateBookable } from '../../lib/availability'
import { formatDuration, formatPrice, toDateString, toTimeString, WEEKDAY_NAMES_SHORT, cn } from '../../lib/utils'
import { IMAGES } from '../../lib/images'
import { DEMO_BUSINESS_HOURS } from '../../lib/demoData'
import { businessNow, businessToday, dateKey, resolveTimeZone } from '../../lib/businessTime'
import type {
  BlockedDate,
  BookedSlot,
  BookingFormData,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../../types'

interface Props {
  services: Service[]
  settings: BusinessSettings | null
  /** True while the services and settings are still loading. */
  catalogLoading: boolean
  /** The services or settings could not be loaded. */
  loadError: boolean
  /** The load failed because the tables do not exist yet (fresh database). */
  setupMissing: boolean
  onRetryLoad: () => void
  selectedService: Service | null
  onCleared: () => void
}

const STEPS = ['Viewing', 'Date & Time', 'Your details', 'Requested']

/** How loading the chosen day's busy times went. */
type BusyStatus = 'loading' | 'ready' | 'missing' | 'error'

export function Booking({
  services,
  settings,
  catalogLoading,
  loadError,
  setupMissing,
  onRetryLoad,
  selectedService,
  onCleared,
}: Props) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<BookingFormData>({
    service: null,
    date: null,
    slot: null,
    fullName: '',
    email: '',
    phone: '',
    notes: '',
  })

  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([])
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([])
  const [appointments, setAppointments] = useState<BookedSlot[]>([])
  const [loadingAvail, setLoadingAvail] = useState(false)
  const [availError, setAvailError] = useState(false)
  const [availSetupMissing, setAvailSetupMissing] = useState(false)
  const [availVersion, setAvailVersion] = useState(0)
  const [busyStatus, setBusyStatus] = useState<BusyStatus>('loading')
  const [slotsVersion, setSlotsVersion] = useState(0)
  // undefined while settings load; null when the time zone setting is missing or invalid.
  const timeZone = catalogLoading ? undefined : resolveTimeZone(settings)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<BookingFormData | null>(null)

  const [calendarMonth, setCalendarMonth] = useState<Date | null>(null)

  // sync external service selection
  useEffect(() => {
    if (selectedService) {
      setForm((f) => ({ ...f, service: selectedService }))
      setStep(1)
      onCleared()
      const el = document.getElementById('booking')
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [selectedService, onCleared])

  // load availability data
  useEffect(() => {
    let alive = true
    const load = async () => {
      if (!isSupabaseConfigured) {
        setBusinessHours(DEMO_BUSINESS_HOURS)
        setBlockedDates([])
        setLoadingAvail(false)
        return
      }
      if (!timeZone) return
      setLoadingAvail(true)
      setAvailError(false)
      setAvailSetupMissing(false)
      try {
        // Blocked dates from the business's today onward.
        const today = dateKey(businessToday(timeZone))
        const [bhRes, bdRes] = await Promise.all([
          supabase.from('business_hours').select('*').order('weekday'),
          supabase.from('blocked_dates').select('*').gte('blocked_date', today),
        ])
        if (!alive) return
        if (bhRes.data) setBusinessHours(bhRes.data as BusinessHour[])
        if (bdRes.data) setBlockedDates(bdRes.data as BlockedDate[])
        // A failed load is shown as an error with Try again, never as "closed every day".
        if (bhRes.error || bdRes.error) setAvailError(true)
        // Table not found: the setup SQL has not been run on this database yet.
        setAvailSetupMissing(
          [bhRes.error, bdRes.error].some((e) => e?.code === 'PGRST205' || e?.code === '42P01')
        )
      } catch (err) {
        console.error('Availability load error:', err)
        if (alive) setAvailError(true)
      } finally {
        if (alive) setLoadingAvail(false)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [timeZone, availVersion])

  // busy times for the selected date (no personal data; the database is the final check)
  useEffect(() => {
    setAppointments([])
    if (!form.date) return
    if (!isSupabaseConfigured) {
      // Development demo mode: no database, no busy times.
      setBusyStatus('ready')
      return
    }
    let alive = true
    const day = toDateString(form.date)
    setBusyStatus('loading')
    supabase
      .rpc('get_booked_slots', { p_from: day, p_to: day })
      .then(
        ({ data, error }) => {
          if (!alive) return
          if (error) {
            // Never treat a failed load as "every time is free".
            setBusyStatus(error.code === 'PGRST202' || error.code === '42883' ? 'missing' : 'error')
            return
          }
          setAppointments((data as BookedSlot[]) || [])
          setBusyStatus('ready')
        },
        () => {
          if (alive) setBusyStatus('error')
        }
      )
    return () => {
      alive = false
    }
  }, [form.date, slotsVersion])

  const slots = useMemo<TimeSlot[]>(() => {
    if (!form.service || !form.date || !timeZone || busyStatus !== 'ready') return []
    return generateAvailableSlots({
      date: form.date,
      service: form.service,
      businessHours,
      blockedDates,
      appointments,
      settings,
      timeZone,
    })
  }, [form.service, form.date, businessHours, blockedDates, appointments, settings, timeZone, busyStatus])

  const handleSubmit = async () => {
    if (!form.service || !form.date || !form.slot) return
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setSubmitError('Please fill in your name, email, and phone.')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      if (!isSupabaseConfigured) {
        // Demo mode: skip the network call and surface the success state.
        await new Promise((r) => setTimeout(r, 350))
        setConfirmed({ ...form })
        setStep(3)
        return
      }
      const payload = {
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: form.service.id,
        appointment_date: toDateString(form.date),
        start_time: toTimeString(form.slot.start),
        end_time: toTimeString(form.slot.end),
        status: 'pending' as const,
        notes: form.notes.trim() || null,
      }
      const { error } = await supabase.from('appointments').insert(payload)
      if (error) {
        if (error.code === '23P01') {
          // Someone else just took this time: refresh busy times, back to time selection, keep the form.
          setForm((f) => ({ ...f, slot: null }))
          setSlotsVersion((v) => v + 1)
          setStep(1)
          setSubmitError(error.message || 'That time was just booked. Please choose another time.')
          return
        }
        throw error
      }
      setConfirmed({ ...form })
      setStep(3)
    } catch (err: any) {
      console.error('Booking submit error:', err)
      setSubmitError(
        err?.message || 'We could not submit your viewing request. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const startOver = () => {
    setConfirmed(null)
    setForm({
      service: null,
      date: null,
      slot: null,
      fullName: '',
      email: '',
      phone: '',
      notes: '',
    })
    setStep(0)
  }

  return (
    <section id="booking" className="py-24 md:py-32 relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(180deg, #fbf9f5 0%, #f4f0e8 100%)',
        }}
      />
      <div className="container-x">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left: visual + summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start">
            <div className="eyebrow mb-5">Reserve your viewing</div>
            <h2 className="font-display text-[34px] md:text-[44px] leading-[1.05] tracking-[-0.02em] text-ink-900 text-balance">
              A few steps,
              <span className="italic font-medium text-ink-700"> then we host the door.</span>
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-ink-600 max-w-md">
              Pick your viewing type, choose a time that works, and we'll
              coordinate access with the property owner or listing agent.
            </p>

            <div className="mt-8 rounded-3xl overflow-hidden border border-ink-100 relative h-72 hidden md:block">
              <img
                src={IMAGES.bookingAccent}
                alt="Bright interior of a property prepared for viewing"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/55 via-ink-950/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-sand-50">
                <p className="text-[11px] tracking-[0.18em] uppercase opacity-80">
                  Confirmation
                </p>
                <p className="font-display text-lg leading-snug mt-1">
                  We'll confirm your viewing request in writing by email.
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-3 text-[13.5px]">
              <SummaryItem
                label="Viewing"
                value={form.service?.name || (confirmed?.service?.name ?? '—')}
              />
              <SummaryItem
                label="Date"
                value={
                  (form.date || confirmed?.date)
                    ? (form.date || confirmed?.date)!.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                      })
                    : '—'
                }
              />
              <SummaryItem
                label="Time"
                value={(form.slot || confirmed?.slot)?.label || '—'}
              />
              <SummaryItem
                label="Duration"
                value={
                  form.service
                    ? formatDuration(form.service.duration_minutes)
                    : confirmed?.service
                    ? formatDuration(confirmed.service.duration_minutes)
                    : '—'
                }
              />
              <SummaryItem
                label="Fee"
                value={
                  form.service
                    ? formatPrice(form.service.price)
                    : confirmed?.service
                    ? formatPrice(confirmed.service.price)
                    : '—'
                }
              />
            </div>
          </aside>

          {/* Right: stepper + form */}
          <div className="lg:col-span-8">
            <div className="card p-6 md:p-10">
              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-10">
                {STEPS.map((label, i) => {
                  const active = i === step
                  const done = i < step
                  return (
                    <div key={label} className="flex items-center gap-2 flex-1">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={cn(
                            'h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-medium transition-all duration-300',
                            done
                              ? 'bg-ink-900 text-sand-50'
                              : active
                              ? 'bg-ink-900 text-sand-50 ring-4 ring-ink-900/10'
                              : 'bg-ink-100 text-ink-500'
                          )}
                        >
                          {done ? <Check size={13} /> : i + 1}
                        </div>
                        <span
                          className={cn(
                            'hidden md:inline text-[12px] tracking-[0.1em] uppercase transition-colors',
                            active || done ? 'text-ink-900' : 'text-ink-400'
                          )}
                        >
                          {label}
                        </span>
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className="flex-1 h-px bg-ink-100 relative overflow-hidden">
                          <div
                            className={cn(
                              'absolute inset-y-0 left-0 bg-ink-900 transition-all duration-500',
                              done ? 'w-full' : 'w-0'
                            )}
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Step content */}
              {(loadError || availError) && (setupMissing || availSetupMissing) ? (
                <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_SQL_DETAIL} />
              ) : loadError || availError ? (
                <LoadErrorNotice
                  onRetry={() => {
                    if (loadError) onRetryLoad()
                    setAvailVersion((v) => v + 1)
                  }}
                />
              ) : (
              <>
              {step === 0 && (
                <StepService
                  services={services}
                  selected={form.service}
                  onSelect={(s) => setForm({ ...form, service: s })}
                />
              )}

              {step === 1 && form.service && (
                <StepDateTime
                  service={form.service}
                  date={form.date}
                  slot={form.slot}
                  calendarMonth={
                    calendarMonth ??
                    (() => {
                      const d = timeZone ? businessToday(timeZone) : new Date()
                      return new Date(d.getFullYear(), d.getMonth(), 1)
                    })()
                  }
                  onChangeMonth={setCalendarMonth}
                  onSelectDate={(d) => setForm({ ...form, date: d, slot: null })}
                  onSelectSlot={(s) => setForm({ ...form, slot: s })}
                  slots={slots}
                  businessHours={businessHours}
                  blockedDates={blockedDates}
                  loading={loadingAvail}
                  busyStatus={busyStatus}
                  onRetryBusy={() => setSlotsVersion((v) => v + 1)}
                  noticeHours={settings?.booking_notice_hours ?? 2}
                  timeZone={timeZone}
                  timeZoneMissing={!!settings && settings.time_zone === undefined}
                  error={submitError}
                />
              )}

              {step === 2 && (
                <StepDetails
                  form={form}
                  onChange={(updates) => setForm({ ...form, ...updates })}
                  submitError={submitError}
                />
              )}

              {step === 3 && confirmed && (
                <StepSuccess
                  confirmed={confirmed}
                  settings={settings}
                  demoMode={!isSupabaseConfigured}
                />
              )}
              </>
              )}

              {step < 3 && !loadError && !availError && (
                <div className="mt-10 pt-6 hairline flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    disabled={step === 0}
                    className="inline-flex items-center gap-2 text-[13px] text-ink-600 hover:text-ink-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>

                  {step < 2 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitError(null)
                        setStep((s) => s + 1)
                      }}
                      disabled={
                        (step === 0 && !form.service) ||
                        (step === 1 && (!form.date || !form.slot))
                      }
                      className="btn-primary"
                    >
                      Continue <ArrowRight size={15} />
                    </button>
                  )}

                  {step === 2 && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="btn-primary"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={15} className="animate-spin" /> Submitting…
                        </>
                      ) : (
                        <>
                          Request viewing <Sparkles size={14} />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="mt-10 pt-6 hairline flex justify-center">
                  <button onClick={startOver} className="btn-ghost">
                    Schedule another viewing
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline gap-4 border-b border-ink-100 pb-3">
      <span className="text-[11px] tracking-[0.18em] uppercase text-ink-500 shrink-0">
        {label}
      </span>
      <span className="text-right text-[13.5px] text-ink-900 font-medium truncate">
        {value}
      </span>
    </div>
  )
}

function StepService({
  services,
  selected,
  onSelect,
}: {
  services: Service[]
  selected: Service | null
  onSelect: (s: Service) => void
}) {
  return (
    <div className="animate-fade-up">
      <h3 className="font-display text-2xl md:text-3xl text-ink-900 tracking-tight">
        Choose your viewing type
      </h3>
      <p className="mt-2 text-[14px] text-ink-600">
        Select the experience that matches the kind of property you'd like to see.
      </p>

      {services.length === 0 ? (
        <div className="mt-8 text-center py-12 rounded-2xl bg-sand-50 border border-sand-100">
          <p className="text-ink-600">No viewing types available yet.</p>
        </div>
      ) : (
        <div className="mt-7 grid sm:grid-cols-2 gap-3">
          {services.map((s) => {
            const isSelected = selected?.id === s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelect(s)}
                className={cn(
                  'group text-left p-5 rounded-2xl border transition-all duration-300',
                  isSelected
                    ? 'border-ink-900 bg-ink-950 text-sand-50 shadow-soft'
                    : 'border-ink-200 bg-white hover:border-ink-400'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'font-display text-[18px] tracking-tight truncate',
                        isSelected ? 'text-sand-50' : 'text-ink-900'
                      )}
                    >
                      {s.name}
                    </p>
                    <div
                      className={cn(
                        'mt-1.5 flex items-center gap-3 text-[12px]',
                        isSelected ? 'text-sand-200/80' : 'text-ink-500'
                      )}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} /> {formatDuration(s.duration_minutes)}
                      </span>
                      <span>·</span>
                      <span className="font-medium">{formatPrice(s.price)}</span>
                    </div>
                  </div>
                  <div
                    className={cn(
                      'h-6 w-6 rounded-full border flex items-center justify-center transition-all duration-300 shrink-0',
                      isSelected
                        ? 'bg-sand-50 border-sand-50'
                        : 'border-ink-300 group-hover:border-ink-500'
                    )}
                  >
                    {isSelected && <Check size={13} className="text-ink-900" />}
                  </div>
                </div>
                {s.description && (
                  <p
                    className={cn(
                      'mt-3 text-[13px] leading-relaxed line-clamp-2',
                      isSelected ? 'text-sand-100/80' : 'text-ink-600'
                    )}
                  >
                    {s.description}
                  </p>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

const SETUP_FRESH_TITLE = "Online booking isn't set up yet."
const SETUP_UPDATE_TITLE = 'Online booking needs a database update.'
const SETUP_SQL_DETAIL = 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.'
const SETUP_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.'
const SETUP_TIME_ZONE_DETAIL = 'Site owner: choose your business time zone in the dashboard Settings.'

function SetupNotice({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex-1 flex items-center justify-center text-center px-4 py-10 rounded-2xl bg-rose-50 border border-rose-200">
      <div>
        <p className="text-[14px] font-medium text-ink-900">{title}</p>
        <p className="mt-1.5 text-[12.5px] text-ink-600">{detail}</p>
      </div>
    </div>
  )
}

function LoadErrorNotice({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center text-center px-4 py-10">
      <div>
        <p className="text-[13.5px] text-ink-600">{"We couldn't load the available times. Please try again."}</p>
        <button type="button" onClick={onRetry} className="btn-ghost mt-4">
          Try again
        </button>
      </div>
    </div>
  )
}

function StepDateTime({
  service,
  date,
  slot,
  calendarMonth,
  onChangeMonth,
  onSelectDate,
  onSelectSlot,
  slots,
  businessHours,
  blockedDates,
  loading,
  busyStatus,
  onRetryBusy,
  noticeHours,
  timeZone,
  timeZoneMissing,
  error,
}: {
  service: Service
  date: Date | null
  slot: TimeSlot | null
  calendarMonth: Date
  onChangeMonth: (d: Date) => void
  onSelectDate: (d: Date) => void
  onSelectSlot: (s: TimeSlot) => void
  slots: TimeSlot[]
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  loading: boolean
  busyStatus: BusyStatus
  onRetryBusy: () => void
  noticeHours: number
  timeZone: string | null | undefined
  timeZoneMissing: boolean
  error: string | null
}) {
  const days = useMemo(() => {
    const first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1)
    const startWeekday = first.getDay()
    const daysInMonth = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth() + 1,
      0
    ).getDate()

    const cells: { date: Date | null }[] = []
    for (let i = 0; i < startWeekday; i++) cells.push({ date: null })
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        date: new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), d),
      })
    }
    return cells
  }, [calendarMonth])

  if (timeZone === null) {
    return timeZoneMissing ? (
      <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
    ) : (
      <SetupNotice title={SETUP_FRESH_TITLE} detail={SETUP_TIME_ZONE_DETAIL} />
    )
  }
  if (timeZone === undefined) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="animate-spin text-ink-400" size={20} />
      </div>
    )
  }

  const now = businessNow(timeZone)
  const todayStr = toDateString(now)
  const earliestAllowed = new Date(now.getTime() + noticeHours * 60 * 60 * 1000)

  const isPastOrTooSoon = (d: Date) => {
    const ds = toDateString(d)
    if (ds < todayStr) return true
    if (ds === todayStr) {
      // also too-soon if no slots could happen today after the notice
      return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59).getTime() <
        earliestAllowed.getTime()
    }
    return false
  }

  return (
    <div className="animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-6">
        <div>
          <h3 className="font-display text-2xl md:text-3xl text-ink-900 tracking-tight">
            Pick a date &amp; time
          </h3>
          <p className="mt-2 text-[14px] text-ink-600">
            Hosting <span className="font-medium text-ink-900">{service.name}</span> ·{' '}
            {formatDuration(service.duration_minutes)}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3 rounded-2xl border border-ink-100 p-5 bg-white">
          <div className="flex items-center justify-between mb-5">
            <button
              type="button"
              onClick={() =>
                onChangeMonth(
                  new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                )
              }
              className="btn-icon !h-9 !w-9"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <p className="font-display text-lg text-ink-900 tracking-tight">
              {calendarMonth.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <button
              type="button"
              onClick={() =>
                onChangeMonth(
                  new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                )
              }
              className="btn-icon !h-9 !w-9"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAY_NAMES_SHORT.map((d) => (
              <div
                key={d}
                className="text-center text-[10.5px] tracking-[0.15em] uppercase text-ink-400 py-2"
              >
                {d.slice(0, 2)}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((cell, i) => {
              if (!cell.date) return <div key={i} />
              const d = cell.date
              const ds = toDateString(d)
              const past = isPastOrTooSoon(d)
              const bookable = isDateBookable({ date: d, businessHours, blockedDates })
              const disabled = past || !bookable
              const isSelected = !!date && toDateString(date) === ds
              const isToday = ds === todayStr
              return (
                <button
                  type="button"
                  key={ds}
                  disabled={disabled}
                  onClick={() => onSelectDate(d)}
                  className={cn(
                    'aspect-square rounded-xl flex flex-col items-center justify-center text-[13px] transition-all duration-200',
                    disabled
                      ? 'text-ink-300 cursor-not-allowed'
                      : isSelected
                      ? 'bg-ink-900 text-sand-50 font-medium scale-[1.02]'
                      : 'hover:bg-sand-100 text-ink-800'
                  )}
                >
                  <span>{d.getDate()}</span>
                  {isToday && !isSelected && (
                    <span className="h-1 w-1 rounded-full bg-ink-700 mt-0.5" />
                  )}
                  {isSelected && (
                    <span className="h-1 w-1 rounded-full bg-sand-50 mt-0.5" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="mt-5 pt-4 hairline flex items-center gap-5 text-[11px] text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-ink-900" /> Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border border-ink-300" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5 text-ink-300">
              <span className="h-2 w-2 rounded-full bg-ink-100" /> Unavailable
            </span>
          </div>
        </div>

        {/* Time slots */}
        <div className="lg:col-span-2 rounded-2xl border border-ink-100 p-5 bg-white min-h-[360px] flex flex-col">
          <div className="flex items-center gap-2 text-[12.5px] text-ink-700 mb-4">
            <Clock size={14} />
            <span className="font-medium">Available times</span>
          </div>

          {!date ? (
            <div className="flex-1 flex items-center justify-center text-center px-4">
              <p className="text-[13.5px] text-ink-500">
                Pick a date from the calendar to see open viewing times.
              </p>
            </div>
          ) : busyStatus === 'missing' ? (
            <SetupNotice title={SETUP_UPDATE_TITLE} detail={SETUP_UPDATE_DETAIL} />
          ) : busyStatus === 'error' ? (
            <LoadErrorNotice onRetry={onRetryBusy} />
          ) : loading || busyStatus === 'loading' ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="animate-spin text-ink-400" size={20} />
            </div>
          ) : slots.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-center px-4">
              <p className="text-[13.5px] text-ink-500">
                No openings on this day. Try another date — we typically host
                viewings during business hours.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pr-1">
              {slots.map((s, i) => {
                const isSelected =
                  !!slot && slot.start.getTime() === s.start.getTime()
                return (
                  <button
                    type="button"
                    key={i}
                    onClick={() => onSelectSlot(s)}
                    className={cn(
                      'px-3 py-3 rounded-xl border text-[13px] transition-all duration-200 font-medium tracking-tight',
                      isSelected
                        ? 'bg-ink-900 text-sand-50 border-ink-900'
                        : 'bg-white text-ink-800 border-ink-200 hover:border-ink-400'
                    )}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
          {error}
        </div>
      )}
    </div>
  )
}

function StepDetails({
  form,
  onChange,
  submitError,
}: {
  form: BookingFormData
  onChange: (updates: Partial<BookingFormData>) => void
  submitError: string | null
}) {
  return (
    <div className="animate-fade-up">
      <h3 className="font-display text-2xl md:text-3xl text-ink-900 tracking-tight">
        Your details
      </h3>
      <p className="mt-2 text-[14px] text-ink-600">
        We use this to confirm the viewing and coordinate with the listing.
      </p>

      <div className="mt-7 grid md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label htmlFor="booking-full-name" className="field-label">Full name</label>
          <div className="relative">
            <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              id="booking-full-name"
              className="field-input pl-11"
              placeholder="Iris Marchetti"
              value={form.fullName}
              onChange={(e) => onChange({ fullName: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label htmlFor="booking-email" className="field-label">Email address</label>
          <div className="relative">
            <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              id="booking-email"
              type="email"
              className="field-input pl-11"
              placeholder="iris@email.com"
              value={form.email}
              onChange={(e) => onChange({ email: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label htmlFor="booking-phone" className="field-label">Phone</label>
          <div className="relative">
            <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              id="booking-phone"
              type="tel"
              className="field-input pl-11"
              placeholder="+1 (212) 555-0142"
              value={form.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
            />
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="booking-notes" className="field-label">Notes (optional)</label>
          <textarea
            id="booking-notes"
            className="field-textarea"
            rows={4}
            placeholder="Anything we should know — accessibility, parking, second visitor, must-haves for the property…"
            value={form.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
          />
        </div>
      </div>

      {submitError && (
        <div role="alert" className="mt-5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px]">
          {submitError}
        </div>
      )}
    </div>
  )
}

function StepSuccess({
  confirmed,
  settings,
  demoMode,
}: {
  confirmed: BookingFormData
  settings: BusinessSettings | null
  demoMode?: boolean
}) {
  const phone = settings?.business_phone
  const email = settings?.business_email

  return (
    <div role="status" className="animate-fade-up text-center py-4">
      <div className="inline-flex h-16 w-16 rounded-full bg-emerald-100 items-center justify-center mb-6">
        <Check size={28} className="text-emerald-700" />
      </div>
      <h3 className="font-display text-3xl md:text-4xl tracking-tight text-ink-900">
        {demoMode ? 'Your viewing — preview only.' : 'Viewing request received.'}
      </h3>
      <p className="mt-3 text-[15px] text-ink-600 max-w-md mx-auto">
        {demoMode
          ? 'This is a preview of the confirmation screen. Once Supabase is connected, real bookings are saved to the database and a confirmation goes out by email.'
          : "We've sent the request to our viewing coordinator. Your viewing is pending until we confirm it by email with access details."}
      </p>
      {demoMode && (
        <div className="mt-6 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[12px]">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Demo mode · No data was saved
        </div>
      )}

      <div className="mt-10 mx-auto max-w-md rounded-2xl bg-sand-50 border border-sand-100 p-6 text-left">
        <p className="text-[10.5px] tracking-[0.22em] uppercase text-ink-500">
          Viewing summary
        </p>
        <p className="font-display text-2xl text-ink-900 tracking-tight mt-2">
          {confirmed.service?.name}
        </p>
        <div className="mt-4 space-y-2.5 text-[13.5px] text-ink-700">
          <div className="flex items-center gap-2">
            <CalendarDays size={14} className="text-ink-500" />
            {confirmed.date?.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-ink-500" />
            {confirmed.slot?.label} · {confirmed.service && formatDuration(confirmed.service.duration_minutes)}
          </div>
          <div className="flex items-center gap-2">
            <User size={14} className="text-ink-500" />
            {confirmed.fullName}
          </div>
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-ink-500" />
            {confirmed.email}
          </div>
        </div>
      </div>

      {(phone || email) && (
        <p className="mt-7 text-[13px] text-ink-500">
          Need to adjust?{' '}
          {phone && <span>Call us at <span className="text-ink-900 font-medium">{phone}</span></span>}
          {phone && email && <span> or </span>}
          {email && <span>email <span className="text-ink-900 font-medium">{email}</span></span>}.
        </p>
      )}
    </div>
  )
}
