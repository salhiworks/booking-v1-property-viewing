import { useEffect, useId, useState } from 'react'
import { Loader2, Save, Mail, Phone, MapPin, Building2, type LucideIcon } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { PageHeader } from './PageHeader'
import type { BusinessSettings } from '../../types'
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../lib/businessTime'

interface FormState {
  business_name: string
  business_email: string
  business_phone: string
  business_address: string
  slot_interval_minutes: number
  booking_notice_hours: number
  time_zone: string
}

const empty: FormState = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: DEFAULT_TIME_ZONE,
}

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed'

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === '1'
  } catch {
    return false
  }
}

export function BusinessSettingsAdmin() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [form, setForm] = useState<FormState>(empty)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The saved time zone (no row yet means the sample default applies); null until loaded.
  const [savedTimeZone, setSavedTimeZone] = useState<string | null>(null)
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed)
  const fieldId = useId()
  const showTzReminder = !tzReminderDismissed && savedTimeZone === DEFAULT_TIME_ZONE

  const dismissTzReminder = () => {
    setTzReminderDismissed(true)
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1')
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  }

  const load = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('business_settings')
        .select('*')
        .limit(1)
        .maybeSingle()
      if (error) throw error
      setSavedTimeZone(data ? (data as BusinessSettings).time_zone ?? null : DEFAULT_TIME_ZONE)
      if (data) {
        const s = data as BusinessSettings
        setSettings(s)
        setForm({
          business_name: s.business_name || '',
          business_email: s.business_email || '',
          business_phone: s.business_phone || '',
          business_address: s.business_address || '',
          slot_interval_minutes: s.slot_interval_minutes || 30,
          booking_notice_hours: s.booking_notice_hours || 2,
          time_zone: s.time_zone || DEFAULT_TIME_ZONE,
        })
      } else {
        setSettings(null)
        setForm(empty)
      }
    } catch (err: any) {
      console.error('Load settings error:', err)
      setError(err?.message ?? 'Could not load business settings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const payload = {
        business_name: form.business_name.trim(),
        business_email: form.business_email.trim(),
        business_phone: form.business_phone.trim(),
        business_address: form.business_address.trim(),
        slot_interval_minutes: Number(form.slot_interval_minutes) || 30,
        booking_notice_hours: Number(form.booking_notice_hours) || 0,
        time_zone: form.time_zone.trim() || 'America/New_York',
      }
      if (settings) {
        const { error } = await supabase
          .from('business_settings')
          .update(payload)
          .eq('id', settings.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('business_settings').insert(payload)
        if (error) throw error
      }
      await load()
      setSavedAt(new Date())
    } catch (err: any) {
      setError(err?.message ?? 'Could not save business settings.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-ink-400" />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Business"
        title="Business Settings"
        description="Your business identity, contact details, and how booking availability is generated. These details appear across the public site and booking confirmations."
        actions={
          <button onClick={save} disabled={saving} className="admin-btn-primary">
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            Save settings
          </button>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="admin-card p-6 lg:col-span-2">
          <p className="font-display text-lg text-ink-900 tracking-tight mb-1">
            Business identity
          </p>
          <p className="text-[12.5px] text-ink-500 mb-6">
            How clients see your business on the website and in confirmations.
          </p>

          <div className="space-y-4">
            <Field
              icon={Building2}
              label="Business Name"
              value={form.business_name}
              onChange={(v) => setForm({ ...form, business_name: v })}
              placeholder="Maison Estate"
            />
            <Field
              icon={Mail}
              label="Business Email"
              type="email"
              value={form.business_email}
              onChange={(v) => setForm({ ...form, business_email: v })}
              placeholder="concierge@maisonestate.com"
            />
            <Field
              icon={Phone}
              label="Business Phone"
              type="tel"
              value={form.business_phone}
              onChange={(v) => setForm({ ...form, business_phone: v })}
              placeholder="+1 (212) 555-0148"
            />
            <Field
              icon={MapPin}
              label="Business Address"
              value={form.business_address}
              onChange={(v) => setForm({ ...form, business_address: v })}
              placeholder="142 West Broadway, New York, NY 10013"
            />
          </div>
        </div>

        <div className="admin-card p-6">
          <p className="font-display text-lg text-ink-900 tracking-tight mb-1">
            Booking rules
          </p>
          <p className="text-[12.5px] text-ink-500 mb-6">
            Control how booking slots are generated.
          </p>

          <div className="space-y-4">
            <div>
              <label htmlFor={`${fieldId}-interval`} className="field-label">Slot Interval (minutes)</label>
              <input
                id={`${fieldId}-interval`}
                type="number"
                min={5}
                step={5}
                className="admin-input"
                value={form.slot_interval_minutes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    slot_interval_minutes: parseInt(e.target.value || '0', 10),
                  })
                }
              />
              <p className="text-[11.5px] text-ink-500 mt-1.5">
                How often a new slot starts. E.g. 30 = every half hour.
              </p>
            </div>
            <div>
              <label htmlFor={`${fieldId}-notice`} className="field-label">Booking Notice (hours)</label>
              <input
                id={`${fieldId}-notice`}
                type="number"
                min={0}
                step={1}
                className="admin-input"
                value={form.booking_notice_hours}
                onChange={(e) =>
                  setForm({
                    ...form,
                    booking_notice_hours: parseInt(e.target.value || '0', 10),
                  })
                }
              />
              <p className="text-[11.5px] text-ink-500 mt-1.5">
                Minimum hours of advance notice required for bookings.
              </p>
            </div>
            <div>
              <label htmlFor={`${fieldId}-timezone`} className="field-label">Time Zone</label>
              <select
                id={`${fieldId}-timezone`}
                className="admin-input"
                value={form.time_zone}
                onChange={(e) => setForm({ ...form, time_zone: e.target.value })}
              >
                {timeZoneOptions(form.time_zone).map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
              <p className="text-[11.5px] text-ink-500 mt-1.5">
                Bookings, availability and booking notice use this time zone.
              </p>
              {showTzReminder && (
                <p className="text-[11.5px] text-ink-500 mt-1.5">
                  Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose
                  yours so available times and booking notice are right.{' '}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-medium text-ink-900 underline underline-offset-2"
                  >
                    It's correct
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] text-rose-700">
          {error}
        </div>
      )}
      <div role="status">
        {savedAt && (
          <p className="mt-4 text-[12.5px] text-emerald-700">
            Saved at {savedAt.toLocaleTimeString()}
          </p>
        )}
      </div>
    </div>
  )
}

function Field({
  icon: Icon,
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  icon: LucideIcon
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <Icon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="admin-input pl-10"
        />
      </div>
    </div>
  )
}
