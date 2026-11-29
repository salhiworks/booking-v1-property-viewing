import { useEffect, useState, useCallback } from 'react'
import { isSupabaseConfigured, supabase } from './supabase'
import { DEMO_SERVICES, DEMO_SETTINGS } from './demoData'
import type { BusinessSettings, Service } from '../types'

interface PublicData {
  services: Service[]
  settings: BusinessSettings | null
  loading: boolean
  /** The services or settings could not be loaded (never replaced by demo data). */
  error: boolean
  /** The load failed because the tables do not exist yet (fresh database). */
  setupMissing: boolean
  refresh: () => Promise<void>
  demoMode: boolean
}

export function usePublicData(): PublicData {
  const [services, setServices] = useState<Service[]>(
    isSupabaseConfigured ? [] : DEMO_SERVICES
  )
  const [settings, setSettings] = useState<BusinessSettings | null>(
    isSupabaseConfigured ? null : DEMO_SETTINGS
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState(false)
  const [setupMissing, setSetupMissing] = useState(false)

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setServices(DEMO_SERVICES)
      setSettings(DEMO_SETTINGS)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(false)
    setSetupMissing(false)
    try {
      const [svcRes, setRes] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('price', { ascending: true }),
        supabase.from('business_settings').select('*').limit(1).maybeSingle(),
      ])
      if (svcRes.data) setServices(svcRes.data as Service[])
      if (!setRes.error) setSettings((setRes.data as BusinessSettings | null) ?? null)
      if (svcRes.error || setRes.error) setError(true)
      // Table not found: the setup SQL has not been run on this database yet.
      setSetupMissing(
        [svcRes.error, setRes.error].some((e) => e?.code === 'PGRST205' || e?.code === '42P01')
      )
    } catch (err) {
      console.error('Public data load error:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return {
    services,
    settings,
    loading,
    error,
    setupMissing,
    refresh: load,
    demoMode: !isSupabaseConfigured,
  }
}
