/**
 * FILE: src/hooks/useSession.js
 * ============================================================================
 * English:
 * Who is using the app right now: a signed-in diner, a signed-in kitchen, or
 * a visitor just browsing.
 *
 * Browsing without an account is a first-class state here, not an error. The
 * backend's /auth/me answers 200 with role: null for a visitor, so this hook
 * never treats "not signed in" as a failure.
 *
 * Hinglish (Crux):
 * Ye hook batata hai ki abhi app kaun chala raha hai — logged-in diner,
 * logged-in kitchen, ya sirf browse karne wala visitor. Bina login browse
 * karna yahan bilkul allowed hai, error nahi.
 * ============================================================================
 */

import { useState, useEffect, useCallback } from 'react'
import { API_BASE_URL } from '../config/api'

export const useSession = () => {
  // null while the first check is still in flight, so the interface can avoid
  // flashing "Sign in" at someone who turns out to be signed in already.
  // Hinglish: Pehli check chalne tak null — warna logged-in user ko ek pal ke
  // liye "Sign in" dikh jata, jo bura lagta hai.
  const [session, setSession] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/me`, { credentials: 'include' })
      const data = await res.json()
      setSession(data)
    } catch {
      // Backend unreachable: treat as a visitor so the feed still works.
      // Hinglish: Backend na mile to visitor maan lete hain, feed chalti rahe.
      setSession({ role: null, account: null })
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  return {
    session,
    checking: session === null,
    isDiner: session?.role === 'user',
    isKitchen: session?.role === 'partner',
    isSignedIn: Boolean(session?.role),
    refresh
  }
}

export default useSession
