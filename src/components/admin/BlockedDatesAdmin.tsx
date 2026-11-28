import { useEffect, useState } from 'react'
import { Plus, Trash2, Loader2, CalendarX } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { PageHeader } from './PageHeader'
import { Modal } from './Modal'
import { parseDateKey } from '../../lib/businessTime'
import { useBusinessToday } from '../../lib/useBusinessToday'
import type { BlockedDate } from '../../types'

export function BlockedDatesAdmin() {
  const [list, setList] = useState<BlockedDate[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The business's today: the earliest date that can be blocked.
  const today = useBusinessToday()
  const [form, setForm] = useState({ date: today, reason: '' })
  const [removingId, setRemovingId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .select('*')
        .order('blocked_date', { ascending: true })
      if (error) throw error
      setList((data || []) as BlockedDate[])
    } catch (err) {
      console.error('Load blocked dates error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const openCreate = () => {
    setForm({ date: today, reason: '' })
    setCreating(true)
    setError(null)
  }

  const create = async () => {
    if (!form.date) return
    setSaving(true)
    setError(null)
    try {
      const { error } = await supabase.from('blocked_dates').insert({
        blocked_date: form.date,
        reason: form.reason.trim() || null,
      })
      if (error) throw error
      await load()
      setCreating(false)
    } catch (err: any) {
      setError(err?.message ?? 'Could not add blocked date.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id: string) => {
    setRemovingId(id)
    try {
      const { error } = await supabase.from('blocked_dates').delete().eq('id', id)
      if (error) throw error
      setList((prev) => prev.filter((b) => b.id !== id))
    } catch (err) {
      console.error('Delete blocked date error:', err)
    } finally {
      setRemovingId(null)
    }
  }

  const upcoming = list.filter((b) => b.blocked_date >= today)
  const past = list.filter((b) => b.blocked_date < today)

  return (
    <div>
      <PageHeader
        eyebrow="Calendar"
        title="Blocked Dates"
        description="Block specific dates from being booked — holidays, off-site days, or any day when no viewings can be hosted."
        actions={
          <button onClick={openCreate} className="admin-btn-primary">
            <Plus size={14} /> Block a date
          </button>
        }
      />

      {loading ? (
        <div className="admin-card py-24 flex justify-center">
          <Loader2 className="animate-spin text-ink-400" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 admin-card overflow-hidden">
            <div className="px-5 py-4 border-b border-ink-100">
              <p className="text-[11px] tracking-[0.2em] uppercase text-ink-500">
                Upcoming blocks
              </p>
            </div>
            {upcoming.length === 0 ? (
              <div className="py-16 text-center">
                <CalendarX size={28} className="mx-auto text-ink-300 mb-3" />
                <p className="text-[14px] text-ink-600">No upcoming dates are blocked.</p>
                <p className="text-[12.5px] text-ink-400 mt-1">
                  Block dates for holidays or off-site days as needed.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-ink-100">
                {upcoming.map((b) => (
                  <BlockedRow
                    key={b.id}
                    block={b}
                    removing={removingId === b.id}
                    onRemove={() => remove(b.id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="admin-card overflow-hidden">
            <div className="px-5 py-4 border-b border-ink-100">
              <p className="text-[11px] tracking-[0.2em] uppercase text-ink-500">
                Past blocks
              </p>
            </div>
            {past.length === 0 ? (
              <div className="py-12 text-center text-[13px] text-ink-500">
                No history yet.
              </div>
            ) : (
              <div className="divide-y divide-ink-100 max-h-[440px] overflow-y-auto">
                {past.map((b) => (
                  <BlockedRow
                    key={b.id}
                    block={b}
                    removing={removingId === b.id}
                    onRemove={() => remove(b.id)}
                    compact
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Block a date"
        description="Bookings will not be accepted for the selected date."
        footer={
          <>
            <button onClick={() => setCreating(false)} className="admin-btn-secondary">
              Cancel
            </button>
            <button onClick={create} disabled={saving} className="admin-btn-primary">
              {saving ? <Loader2 size={13} className="animate-spin" /> : 'Block date'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="field-label">Date</label>
            <input
              type="date"
              value={form.date}
              min={today}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="admin-input"
            />
          </div>
          <div>
            <label className="field-label">Reason (optional)</label>
            <input
              type="text"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Holiday, off-site, team training…"
              className="admin-input"
            />
          </div>
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] text-rose-700">
              {error}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

function BlockedRow({
  block,
  removing,
  onRemove,
  compact,
}: {
  block: BlockedDate
  removing: boolean
  onRemove: () => void
  compact?: boolean
}) {
  const dt = parseDateKey(block.blocked_date)
  return (
    <div className="px-5 py-4 flex items-center gap-4 hover:bg-[#fafaf7] transition-colors">
      <div className="h-12 w-12 rounded-lg bg-sand-50 border border-sand-100 flex flex-col items-center justify-center text-ink-900">
        <span className="text-[9.5px] tracking-[0.15em] uppercase text-ink-500 leading-none">
          {dt.toLocaleDateString('en-US', { month: 'short' })}
        </span>
        <span className="font-display text-lg leading-none mt-0.5">{dt.getDate()}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-medium text-ink-900">
          {dt.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
        <p className={`text-[12px] ${block.reason ? 'text-ink-600' : 'text-ink-400 italic'}`}>
          {block.reason || 'No reason given'}
        </p>
      </div>
      {!compact && (
        <button
          onClick={onRemove}
          disabled={removing}
          className="admin-btn-danger !px-3 !py-1.5 !text-[12px]"
        >
          {removing ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
          Unblock
        </button>
      )}
    </div>
  )
}
