import { useEffect, useId, useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { WEEKDAY_NAMES, cn } from '../../lib/utils'
import { PageHeader } from './PageHeader'
import type { BusinessHour } from '../../types'

export function BusinessHoursAdmin() {
  const [hours, setHours] = useState<BusinessHour[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)
  const rowId = useId()

  const load = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('business_hours')
        .select('*')
        .order('weekday')
      if (error) throw error
      // ensure 0..6 exist
      const map = new Map<number, BusinessHour>()
      ;(data || []).forEach((h: any) => map.set(h.weekday, h))
      const filled: BusinessHour[] = []
      for (let i = 0; i < 7; i++) {
        const existing = map.get(i)
        if (existing) filled.push(existing as BusinessHour)
        else
          filled.push({
            id: `placeholder-${i}`,
            weekday: i,
            is_open: i >= 1 && i <= 5,
            start_time: '10:00:00',
            end_time: '18:00:00',
          })
      }
      setHours(filled)
    } catch (err: any) {
      console.error('Load hours error:', err)
      setError(err?.message ?? 'Could not load business hours.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const updateRow = (weekday: number, updates: Partial<BusinessHour>) => {
    setHours((prev) =>
      prev.map((h) => (h.weekday === weekday ? { ...h, ...updates } : h))
    )
  }

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      for (const h of hours) {
        const payload = {
          weekday: h.weekday,
          is_open: h.is_open,
          start_time: h.start_time,
          end_time: h.end_time,
        }
        if (h.id.startsWith('placeholder-')) {
          const { error } = await supabase.from('business_hours').insert(payload)
          if (error) throw error
        } else {
          const { error } = await supabase
            .from('business_hours')
            .update(payload)
            .eq('id', h.id)
          if (error) throw error
        }
      }
      await load()
      setSavedAt(new Date())
    } catch (err: any) {
      console.error('Save hours error:', err)
      setError(err?.message ?? 'Could not save business hours.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Business Hours"
        description="Set the hours when viewings can be booked. Changes immediately affect the available time slots on the public site."
        actions={
          <button onClick={save} disabled={saving || loading} className="admin-btn-primary">
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            Save hours
          </button>
        }
      />

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="animate-spin text-ink-400" />
          </div>
        ) : (
          <div className="divide-y divide-ink-100">
            {hours.map((h) => (
              <div
                key={h.weekday}
                className={cn(
                  'p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4 transition-colors',
                  !h.is_open && 'bg-[#fafaf7]'
                )}
              >
                <div className="md:w-40 shrink-0">
                  <p id={`${rowId}-${h.weekday}-day`} className="font-display text-[18px] tracking-tight text-ink-900">
                    {WEEKDAY_NAMES[h.weekday]}
                  </p>
                  <p className="text-[11.5px] tracking-[0.15em] uppercase text-ink-400">
                    {h.is_open ? 'Open for viewings' : 'Closed'}
                  </p>
                </div>

                <label className="flex items-center gap-3 cursor-pointer md:w-40 shrink-0">
                  <input
                    type="checkbox"
                    aria-label={`Open on ${WEEKDAY_NAMES[h.weekday]}`}
                    checked={h.is_open}
                    onChange={(e) => updateRow(h.weekday, { is_open: e.target.checked })}
                    className="sr-only peer"
                  />
                  <span className="relative inline-flex h-5 w-9 items-center rounded-full bg-ink-200 peer-checked:bg-emerald-600 transition-colors">
                    <span className="inline-block h-3.5 w-3.5 transform rounded-full bg-white translate-x-1 peer-checked:translate-x-4 transition-transform" />
                  </span>
                  <span className="text-[12.5px] text-ink-600 select-none">
                    {h.is_open ? 'Accepting' : 'Closed'}
                  </span>
                </label>

                <div className="flex-1 flex flex-col md:flex-row gap-3">
                  <div className="md:w-44">
                    <label
                      id={`${rowId}-${h.weekday}-opens-label`}
                      htmlFor={`${rowId}-${h.weekday}-opens`}
                      className="text-[10.5px] tracking-[0.18em] uppercase text-ink-400 mb-1 block"
                    >
                      Opens
                    </label>
                    <input
                      id={`${rowId}-${h.weekday}-opens`}
                      aria-labelledby={`${rowId}-${h.weekday}-day ${rowId}-${h.weekday}-opens-label`}
                      type="time"
                      disabled={!h.is_open}
                      value={h.start_time.slice(0, 5)}
                      onChange={(e) =>
                        updateRow(h.weekday, { start_time: e.target.value + ':00' })
                      }
                      className="admin-input disabled:opacity-50 disabled:bg-ink-50"
                    />
                  </div>
                  <div className="md:w-44">
                    <label
                      id={`${rowId}-${h.weekday}-closes-label`}
                      htmlFor={`${rowId}-${h.weekday}-closes`}
                      className="text-[10.5px] tracking-[0.18em] uppercase text-ink-400 mb-1 block"
                    >
                      Closes
                    </label>
                    <input
                      id={`${rowId}-${h.weekday}-closes`}
                      aria-labelledby={`${rowId}-${h.weekday}-day ${rowId}-${h.weekday}-closes-label`}
                      type="time"
                      disabled={!h.is_open}
                      value={h.end_time.slice(0, 5)}
                      onChange={(e) =>
                        updateRow(h.weekday, { end_time: e.target.value + ':00' })
                      }
                      className="admin-input disabled:opacity-50 disabled:bg-ink-50"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div className="mt-5 rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] text-rose-700">
          {error}
        </div>
      )}
      {savedAt && (
        <p className="mt-4 text-[12.5px] text-emerald-700">
          Saved at {savedAt.toLocaleTimeString()}
        </p>
      )}
    </div>
  )
}
