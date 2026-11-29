import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Database, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { IMAGES } from '../../lib/images'

interface Props {
  onSignedIn?: () => void
  unauthorized?: boolean
  userEmail?: string | null
  onSignOut?: () => void
}

export function AdminLogin({ onSignedIn, unauthorized, userEmail, onSignOut }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const demoMode = !isSupabaseConfigured

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (demoMode) return
    setSubmitting(true)
    setError(null)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (signInError) {
        setError(signInError.message || 'Sign in failed. Check your email and password.')
        return
      }
      onSignedIn?.()
    } catch (err: any) {
      setError(err?.message ?? 'Sign in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#fbf9f5]">
      <div className="flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12px] tracking-[0.18em] uppercase text-ink-500 hover:text-ink-900 transition-colors mb-12"
          >
            <ArrowLeft size={14} /> Back to site
          </Link>

          <div className="inline-flex h-10 w-10 rounded-full bg-ink-900 text-sand-50 items-center justify-center mb-6">
            <ShieldCheck size={18} />
          </div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight text-ink-900">
            Coordinator sign in
          </h1>
          <p className="mt-2 text-[14px] text-ink-600 leading-relaxed">
            Access the Maison Estate viewing dashboard. Authentication is managed
            through Supabase — your session stays signed in until you sign out.
          </p>

          {demoMode && !unauthorized && (
            <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-[13px] text-amber-800 flex items-start gap-3">
              <Database size={15} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Supabase isn't connected.</p>
                <p className="text-[12.5px] text-amber-700/90 mt-1 leading-relaxed">
                  Add your Supabase URL and anon key to <code className="bg-amber-100 px-1 rounded text-[11px]">.env</code>{' '}
                  to enable admin sign in. Sign in is disabled until then.
                </p>
              </div>
            </div>
          )}

          {unauthorized && (
            <div className="mt-6 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-800">
              You are signed in{userEmail ? ` as ${userEmail}` : ''}, but you are not
              authorized as an admin. Please contact an administrator to be added.
              <button
                onClick={onSignOut}
                className="mt-2 block text-[12px] underline underline-offset-4"
              >
                Sign out
              </button>
            </div>
          )}

          {!unauthorized && (
            <form onSubmit={submit} className="mt-8 space-y-4">
              <div>
                <label htmlFor="admin-email" className="field-label">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="field-input pl-11"
                    placeholder="coordinator@maisonestate.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-password" className="field-label">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
                  <input
                    id="admin-password"
                    type={showPw ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="field-input pl-11 pr-11"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 p-1"
                  >
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || demoMode}
                className="btn-primary w-full mt-2"
              >
                {submitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Signing in…
                  </>
                ) : demoMode ? (
                  <>Sign in disabled · Connect Supabase</>
                ) : (
                  <>Sign in to dashboard</>
                )}
              </button>
            </form>
          )}

          <p className="mt-8 text-[12px] text-ink-500 leading-relaxed">
            Access is granted to property managers, viewing coordinators, and the
            real-estate team. If you should have access, ask an administrator to
            add your account.
          </p>
        </div>
      </div>

      <div className="hidden lg:block relative overflow-hidden">
        <img
          src={IMAGES.interior}
          alt="Refined interior of a property prepared for viewing"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-ink-950/70 via-ink-950/30 to-transparent" />
        <div className="absolute inset-0 p-12 flex flex-col justify-between text-sand-50">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sand-50 text-ink-900 font-display">
              M
            </span>
            <span className="font-display text-xl tracking-tight">Maison Estate</span>
          </div>
          <div>
            <p className="text-[11px] tracking-[0.22em] uppercase opacity-80">
              Coordinator dashboard
            </p>
            <p className="mt-3 font-display text-3xl md:text-4xl leading-tight max-w-md text-balance">
              Every viewing, every detail — coordinated from one quiet place.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
