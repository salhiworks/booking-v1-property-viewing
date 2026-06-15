import { useCallback, useEffect, useRef, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabase'

type AdminAuthState = {
  loading: boolean
  authed: boolean
  isAdmin: boolean
  userEmail: string | null
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({
    loading: isSupabaseConfigured,
    authed: false,
    isAdmin: false,
    userEmail: null,
  })
  const checkInFlight = useRef(false)

  const verifyAdmin = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setState({ loading: false, authed: false, isAdmin: false, userEmail: null })
      return
    }
    if (checkInFlight.current) return
    checkInFlight.current = true
    try {
      const { data: sessionData } = await supabase.auth.getSession()
      const session = sessionData.session
      if (!session) {
        setState({ loading: false, authed: false, isAdmin: false, userEmail: null })
        return
      }
      const { data: userData } = await supabase.auth.getUser()
      const user = userData.user
      if (!user) {
        setState({ loading: false, authed: false, isAdmin: false, userEmail: null })
        return
      }
      try {
        const { data: adminRow, error } = await supabase
          .from('admin_users')
          .select('id, user_id')
          .eq('user_id', user.id)
          .maybeSingle()

        if (error) {
          // do not sign user out on transient errors
          console.warn('admin_users lookup error:', error.message)
          setState({
            loading: false,
            authed: true,
            isAdmin: false,
            userEmail: user.email ?? null,
          })
          return
        }

        setState({
          loading: false,
          authed: true,
          isAdmin: !!adminRow,
          userEmail: user.email ?? null,
        })
      } catch (err) {
        console.warn('admin verify failed:', err)
        setState({
          loading: false,
          authed: true,
          isAdmin: false,
          userEmail: user.email ?? null,
        })
      }
    } finally {
      checkInFlight.current = false
    }
  }, [])

  useEffect(() => {
    void verifyAdmin()
    if (!isSupabaseConfigured) return
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setState({ loading: false, authed: false, isAdmin: false, userEmail: null })
        return
      }
      if (
        event === 'SIGNED_IN' ||
        event === 'INITIAL_SESSION' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        void verifyAdmin()
      }
    })
    return () => {
      sub.subscription.unsubscribe()
    }
  }, [verifyAdmin])

  const signOut = async () => {
    if (!isSupabaseConfigured) return
    await supabase.auth.signOut()
  }

  return { ...state, refresh: verifyAdmin, signOut, demoMode: !isSupabaseConfigured }
}
