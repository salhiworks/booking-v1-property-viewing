import type { Appointment, BlockedDate, BusinessHour, BusinessSettings, Service, TimeSlot } from '../types'
import { toDateString } from './utils'

function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map((x) => parseInt(x, 10))
  const out = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes || 0, 0, 0)
  return out
}

function formatLabel(d: Date): string {
  let h = d.getHours()
  const m = d.getMinutes()
  const period = h >= 12 ? 'PM' : 'AM'
  if (h === 0) h = 12
  else if (h > 12) h = h - 12
  return `${h}:${String(m).padStart(2, '0')} ${period}`
}

interface GenerateSlotsArgs {
  date: Date
  service: Service
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  appointments: Appointment[]
  settings: BusinessSettings | null
}

export function generateAvailableSlots({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
}: GenerateSlotsArgs): TimeSlot[] {
  if (!service || !date) return []

  const dateStr = toDateString(date)

  // Skip blocked dates
  if (blockedDates.some((b) => b.blocked_date === dateStr)) return []

  // Find weekday hours
  const weekday = date.getDay()
  const dayHours = businessHours.find((h) => h.weekday === weekday)
  if (!dayHours || !dayHours.is_open) return []

  const slotInterval = settings?.slot_interval_minutes ?? 30
  const noticeHours = settings?.booking_notice_hours ?? 2
  const duration = service.duration_minutes

  const dayStart = combineDateAndTime(date, dayHours.start_time)
  const dayEnd = combineDateAndTime(date, dayHours.end_time)

  const earliestAllowed = new Date(Date.now() + noticeHours * 60 * 60 * 1000)

  // Existing appointments on this date that are not cancelled
  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateStr && a.status !== 'cancelled'
  )

  const slots: TimeSlot[] = []
  let cursor = new Date(dayStart)

  while (cursor.getTime() + duration * 60 * 1000 <= dayEnd.getTime()) {
    const start = new Date(cursor)
    const end = new Date(cursor.getTime() + duration * 60 * 1000)

    if (start.getTime() < earliestAllowed.getTime()) {
      cursor = new Date(cursor.getTime() + slotInterval * 60 * 1000)
      continue
    }

    const overlaps = dayAppointments.some((appt) => {
      const apptStart = combineDateAndTime(date, appt.start_time)
      const apptEnd = combineDateAndTime(date, appt.end_time)
      return start.getTime() < apptEnd.getTime() && end.getTime() > apptStart.getTime()
    })

    if (!overlaps) {
      slots.push({ start, end, label: formatLabel(start) })
    }

    cursor = new Date(cursor.getTime() + slotInterval * 60 * 1000)
  }

  return slots
}

export function isDateBookable({
  date,
  businessHours,
  blockedDates,
}: {
  date: Date
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
}): boolean {
  const dateStr = toDateString(date)
  if (blockedDates.some((b) => b.blocked_date === dateStr)) return false
  const weekday = date.getDay()
  const dayHours = businessHours.find((h) => h.weekday === weekday)
  return !!dayHours && dayHours.is_open
}
