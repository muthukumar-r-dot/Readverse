// Auth + role state for the whole app. Wraps Supabase Auth and joins the
// signed-in user to their `profiles` row so `role` ('admin' | 'user') is
// available everywhere via useAuth().
//
// This is the ONLY source of truth for "is this user an admin" on the
// client. The real enforcement always happens server-side via the RLS
// policies on books/loans/profiles -- isAdmin here is for UI decisions
// (show/hide the Add Book button etc), not security.

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(null)

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null)
      return
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', userId)
      .single()

    if (error) {
      // Most likely cause: the handle_new_user trigger hasn't run yet
      // for a brand-new signup, or RLS is blocking the read.
      console.error('Failed to load profile for signed-in user.', error)
      setProfile(null)
      return
    }
    setProfile(data)
  }, [])

  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!isMounted) return
      setSession(initialSession)
      await loadProfile(initialSession?.user?.id)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!isMounted) return
      setSession(nextSession)
      await loadProfile(nextSession?.user?.id)
    })

    return () => {
      isMounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email, password) => {
    setAuthError(null)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setAuthError(error.message)
      throw error
    }
    return data
  }, [])

  const signUp = useCallback(async (email, password, fullName) => {
    setAuthError(null)
    // New signups always land as role='user' -- see the handle_new_user
    // trigger in the schema. Promote to admin manually in Supabase later.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName || '' } },
    })
    if (error) {
      setAuthError(error.message)
      throw error
    }
    return data
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = {
    session,
    user: session?.user || null,
    profile,
    role: profile?.role || null,
    isAdmin: profile?.role === 'admin',
    isAuthenticated: Boolean(session),
    loading,
    authError,
    signIn,
    signUp,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
