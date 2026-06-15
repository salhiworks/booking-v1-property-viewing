import { useState } from 'react'
import { X, Database, ExternalLink, ChevronRight, Settings2, KeyRound } from 'lucide-react'
import { isSupabaseConfigured } from '../lib/supabase'

export function SetupBanner() {
  const [dismissed, setDismissed] = useState(false)
  const [open, setOpen] = useState(false)

  if (isSupabaseConfigured || dismissed) return null

  return (
    <>
      <div className="fixed bottom-5 right-5 z-[70] max-w-[calc(100vw-2.5rem)] animate-fade-up">
        <div className="relative w-[340px] rounded-2xl bg-white border border-ink-100 shadow-soft overflow-hidden">
          <div
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{
              background:
                'linear-gradient(90deg, #cc8e26 0%, #dfa83c 50%, #cc8e26 100%)',
            }}
          />
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-3 right-3 text-ink-400 hover:text-ink-900 transition-colors p-1 rounded"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>

          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 ring-1 ring-amber-200/60">
                <Database size={15} />
              </span>
              <div>
                <p className="text-[10.5px] tracking-[0.2em] uppercase text-amber-700/80 leading-none">
                  Demo mode
                </p>
                <p className="text-[14px] font-medium text-ink-900 leading-tight mt-0.5">
                  Supabase isn't connected yet
                </p>
              </div>
            </div>

            <p className="mt-3.5 text-[12.5px] leading-relaxed text-ink-600">
              The site is running on sample data so you can preview the design. To
              enable real services, bookings, business hours, and admin access,
              add your Supabase URL and anon key.
            </p>

            <button
              onClick={() => setOpen(true)}
              className="mt-4 w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-ink-900 text-sand-50 text-[12.5px] font-medium hover:bg-ink-800 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Settings2 size={13} /> Connect Supabase
              </span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {open && <SetupModal onClose={() => setOpen(false)} />}
    </>
  )
}

function SetupModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-ink-950/45 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-glow border border-ink-100 max-h-[90vh] flex flex-col animate-scale-in">
        <div className="flex items-start justify-between gap-4 px-7 py-5 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-sand-50">
              <Database size={17} />
            </span>
            <div>
              <h2 className="font-display text-xl tracking-tight text-ink-900">
                Connect Supabase
              </h2>
              <p className="text-[12.5px] text-ink-500 mt-0.5">
                Three small steps to enable the live backend.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-400 hover:text-ink-900 transition-colors p-1 rounded"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-7 py-6 overflow-y-auto space-y-6">
          <Step
            n={1}
            title="Create a Supabase project"
            body={
              <>
                Sign in at{' '}
                <a
                  href="https://supabase.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink-900 underline underline-offset-4 inline-flex items-center gap-1"
                >
                  supabase.com <ExternalLink size={11} />
                </a>{' '}
                and create a project. Then open <em>Project Settings → API</em> to
                find your project URL and anon (publishable) key.
              </>
            }
          />

          <Step
            n={2}
            title="Add the credentials to .env"
            body={
              <>
                Open the <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">.env</code>{' '}
                file at the project root and replace the placeholders:
                <pre className="mt-3 rounded-lg bg-ink-950 text-sand-100 text-[12px] p-4 overflow-x-auto leading-relaxed">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...your_anon_key...`}
                </pre>
                <p className="text-[12px] text-ink-500 mt-2">
                  Restart the dev server after saving (
                  <code className="rounded bg-ink-100 px-1 py-0.5 text-[11px]">npm run dev</code>
                  ).
                </p>
              </>
            }
          />

          <Step
            n={3}
            title="Run the schema and seed an admin"
            body={
              <>
                Create the required tables — <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">services</code>,{' '}
                <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">appointments</code>,{' '}
                <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">business_hours</code>,{' '}
                <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">blocked_dates</code>,{' '}
                <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">business_settings</code>,{' '}
                <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">admin_users</code>{' '}
                — and an RLS policy that lets public users <em>insert</em> into{' '}
                <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">appointments</code>.
                Then add a row to <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">admin_users</code>{' '}
                with your authenticated user's <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">user_id</code>{' '}
                to unlock the dashboard at <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[12px]">/admin</code>.
              </>
            }
          />

          <div className="rounded-xl bg-sand-50 border border-sand-100 p-4 flex items-start gap-3">
            <KeyRound size={15} className="text-gold-600 mt-0.5 shrink-0" />
            <p className="text-[12.5px] text-ink-700 leading-relaxed">
              Until then the public site, services section, and booking flow run
              on safe sample data — your design and copy stay fully visible.
            </p>
          </div>
        </div>

        <div className="px-7 py-4 border-t border-ink-100 flex items-center justify-between bg-[#fafaf7] rounded-b-2xl">
          <a
            href="https://supabase.com/docs/guides/getting-started"
            target="_blank"
            rel="noreferrer"
            className="text-[12.5px] text-ink-600 hover:text-ink-900 inline-flex items-center gap-1.5"
          >
            Supabase docs <ExternalLink size={11} />
          </a>
          <button onClick={onClose} className="admin-btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}

function Step({ n, title, body }: { n: number; title: string; body: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 h-7 w-7 rounded-full bg-ink-900 text-sand-50 flex items-center justify-center text-[12px] font-medium">
        {n}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-[16px] tracking-tight text-ink-900">{title}</p>
        <div className="mt-1.5 text-[13px] text-ink-600 leading-relaxed">{body}</div>
      </div>
    </div>
  )
}
