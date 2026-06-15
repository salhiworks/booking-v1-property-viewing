import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const looksLikeRealValue = (v?: string) =>
  !!v && v.trim().length > 8 && !v.includes('PASTE_YOUR')

export const isSupabaseConfigured =
  looksLikeRealValue(supabaseUrl) &&
  looksLikeRealValue(supabaseAnonKey) &&
  (supabaseUrl!.startsWith('http://') || supabaseUrl!.startsWith('https://'))

// Fall back to a safe placeholder so createClient doesn't throw at import time.
// Any actual network calls are gated by isSupabaseConfigured at the hook layer.
const safeUrl = isSupabaseConfigured ? supabaseUrl! : 'https://placeholder.supabase.co'
const safeKey = isSupabaseConfigured ? supabaseAnonKey! : 'placeholder-anon-key'

if (!isSupabaseConfigured) {
  console.info(
    '[Maison Estate] Supabase is not connected — running in demo mode with sample data.'
  )
}

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
