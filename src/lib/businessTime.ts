// The business's own clock. Booking rules ("too soon", past times, today)
// follow the business time zone, never the visitor's browser zone.
export const DEFAULT_TIME_ZONE = 'America/New_York'

export function resolveTimeZone(timeZone?: string | null): string {
  if (timeZone) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone })
      return timeZone
    } catch {
      // Invalid IANA name: fall back below.
    }
  }
  return DEFAULT_TIME_ZONE
}

/**
 * The business wall-clock time right now, as a naive local Date whose
 * components (year, month, day, hour, minute) are the business's. It compares
 * correctly with the slot Dates built from appointment_date + start_time.
 */
export function businessNow(timeZone?: string | null): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: resolveTimeZone(timeZone),
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).formatToParts(new Date())
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
}
