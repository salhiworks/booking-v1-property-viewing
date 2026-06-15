import { useEffect, useState } from 'react'
import { Edit3, Plus, Loader2, Power, ToggleLeft, ToggleRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { cn, formatDuration, formatPrice } from '../../lib/utils'
import { imageForService } from '../../lib/images'
import { PageHeader } from './PageHeader'
import { Modal } from './Modal'
import type { Service } from '../../types'

interface FormState {
  name: string
  description: string
  duration_minutes: number
  price: number
  is_active: boolean
}

const empty: FormState = {
  name: '',
  description: '',
  duration_minutes: 30,
  price: 0,
  is_active: true,
}

export function ServicesAdmin() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Service | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState<FormState>(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      setServices((data || []) as Service[])
    } catch (err) {
      console.error('Load services error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const openCreate = () => {
    setForm(empty)
    setEditing(null)
    setCreating(true)
    setError(null)
  }

  const openEdit = (s: Service) => {
    setForm({
      name: s.name,
      description: s.description ?? '',
      duration_minutes: s.duration_minutes,
      price: s.price ?? 0,
      is_active: s.is_active,
    })
    setEditing(s)
    setCreating(false)
    setError(null)
  }

  const close = () => {
    setEditing(null)
    setCreating(false)
    setError(null)
  }

  const save = async () => {
    if (!form.name.trim()) {
      setError('Name is required.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        duration_minutes: Number(form.duration_minutes) || 30,
        price: Number(form.price) || 0,
        is_active: form.is_active,
      }
      if (editing) {
        const { error } = await supabase
          .from('services')
          .update(payload)
          .eq('id', editing.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('services').insert(payload)
        if (error) throw error
      }
      await load()
      close()
    } catch (err: any) {
      setError(err?.message ?? 'Could not save service.')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (s: Service) => {
    setTogglingId(s.id)
    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: !s.is_active })
        .eq('id', s.id)
      if (error) throw error
      setServices((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x))
      )
    } catch (err) {
      console.error('Toggle service error:', err)
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Catalog"
        title="Viewing Types"
        description="The viewing experiences clients can request. Deactivate types to hide them from the public site without deleting historical bookings."
        actions={
          <button onClick={openCreate} className="admin-btn-primary">
            <Plus size={14} /> New viewing type
          </button>
        }
      />

      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="animate-spin text-ink-400" />
          </div>
        ) : services.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-ink-700 font-medium">No viewing types yet.</p>
            <p className="text-[13px] text-ink-500 mt-1">
              Add your first viewing type to start accepting bookings.
            </p>
            <button onClick={openCreate} className="admin-btn-primary mt-5">
              <Plus size={14} /> New viewing type
            </button>
          </div>
        ) : (
          <div className="divide-y divide-ink-100">
            {services.map((s) => (
              <div
                key={s.id}
                className="p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-5 hover:bg-[#fafaf7] transition-colors"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <img
                    src={imageForService(s.name)}
                    alt=""
                    className="h-14 w-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-display text-[17px] text-ink-900 tracking-tight truncate">
                        {s.name}
                      </p>
                      <span
                        className={cn(
                          'badge',
                          s.is_active
                            ? 'badge-confirmed'
                            : 'bg-ink-100 text-ink-500'
                        )}
                      >
                        {s.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    {s.description && (
                      <p className="text-[12.5px] text-ink-500 mt-0.5 line-clamp-1">
                        {s.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-8 md:w-72 md:justify-end">
                  <div className="text-left md:text-right">
                    <p className="text-[10.5px] tracking-[0.18em] uppercase text-ink-400">
                      Duration
                    </p>
                    <p className="text-[13.5px] text-ink-900 font-medium">
                      {formatDuration(s.duration_minutes)}
                    </p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-[10.5px] tracking-[0.18em] uppercase text-ink-400">
                      Fee
                    </p>
                    <p className="text-[13.5px] text-ink-900 font-medium">
                      {formatPrice(s.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive(s)}
                    disabled={togglingId === s.id}
                    className="admin-btn-secondary !px-3 !py-2"
                    title={s.is_active ? 'Hide from public site' : 'Show on public site'}
                  >
                    {togglingId === s.id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : s.is_active ? (
                      <ToggleRight size={15} className="text-emerald-600" />
                    ) : (
                      <ToggleLeft size={15} className="text-ink-400" />
                    )}
                  </button>
                  <button onClick={() => openEdit(s)} className="admin-btn-secondary">
                    <Edit3 size={13} /> Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={creating || !!editing}
        onClose={close}
        title={editing ? 'Edit viewing type' : 'New viewing type'}
        description={
          editing
            ? 'Update the name, description, duration, or fee. Deactivated types are hidden from the public site.'
            : 'Add a new property viewing experience that clients can book.'
        }
        size="lg"
        footer={
          <>
            <button onClick={close} className="admin-btn-secondary">
              Cancel
            </button>
            <button onClick={save} disabled={saving} className="admin-btn-primary">
              {saving ? (
                <>
                  <Loader2 size={13} className="animate-spin" /> Saving…
                </>
              ) : editing ? (
                'Save changes'
              ) : (
                'Create viewing type'
              )}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="field-label">Name</label>
            <input
              className="admin-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Luxury Property Viewing"
            />
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea
              className="admin-input min-h-[100px] resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="A short, client-facing description of this viewing experience."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label">Duration (minutes)</label>
              <input
                type="number"
                min={5}
                step={5}
                className="admin-input"
                value={form.duration_minutes}
                onChange={(e) =>
                  setForm({ ...form, duration_minutes: parseInt(e.target.value || '0', 10) })
                }
              />
            </div>
            <div>
              <label className="field-label">Fee (USD)</label>
              <input
                type="number"
                min={0}
                step={1}
                className="admin-input"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: parseFloat(e.target.value || '0') })
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="sr-only peer"
            />
            <span className="relative inline-flex h-5 w-9 items-center rounded-full bg-ink-200 peer-checked:bg-ink-900 transition-colors">
              <span className="inline-block h-3.5 w-3.5 transform rounded-full bg-white translate-x-1 peer-checked:translate-x-4 transition-transform" />
            </span>
            <span className="text-[13px] text-ink-700">
              Active — visible on the public site
            </span>
          </label>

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
