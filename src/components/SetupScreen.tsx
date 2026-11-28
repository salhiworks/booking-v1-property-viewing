// Shown instead of the site in a production build that has no Supabase settings,
// so a live website never runs without its database (and never on demo data).
export default function SetupScreen() {
  return (
    <div className="min-h-screen bg-sand-50 flex items-center justify-center p-6">
      <div className="card p-8 md:p-10 max-w-lg w-full text-center">
        <h1 className="font-display text-2xl md:text-3xl text-ink-900 tracking-tight text-balance">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-ink-600">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  )
}
