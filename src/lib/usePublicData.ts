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

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setServices(DEMO_SERVICES)
      setSettings(DEMO_SETTINGS)
      setLoading(false)
      return
    }
    setLoading(true)
    setError(false)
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

  return { services, settings, loading, error, refresh: load, demoMode: !isSupabaseConfigured }
}
