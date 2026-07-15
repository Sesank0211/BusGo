import { useCallback, useMemo, useState } from 'react'
import {
  apiLoginAdmin,
  apiLoginPassenger,
  apiRegister,
} from '../services/api'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const raw = sessionStorage.getItem('btbs_session')
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  const persist = useCallback((next) => {
    setSession(next)
    if (next) sessionStorage.setItem('btbs_session', JSON.stringify(next))
    else sessionStorage.removeItem('btbs_session')
  }, [])

  const login = useCallback(
    async (username, password, role) => {
      if (role === 'admin') {
        try {
          const data = await apiLoginAdmin(username, password)
          if (!data.ok) {
            return { ok: false, error: data.error || 'Invalid admin credentials.' }
          }
          persist({
            role: 'admin',
            username,
            token: data.token,
          })
          return { ok: true }
        } catch (e) {
          return { ok: false, error: e.message || 'Admin sign in failed.' }
        }
      }
      try {
        const data = await apiLoginPassenger(username, password)
        if (!data.ok) {
          return { ok: false, error: data.error || 'Invalid username or password.' }
        }
        const p = data.passenger
        persist({
          role: 'passenger',
          username: p.username,
          pin: p.pin,
          name: `${p.firstName} ${p.lastName}`,
          token: data.token,
        })
        return { ok: true }
      } catch (e) {
        return { ok: false, error: e.message || 'Sign in failed.' }
      }
    },
    [persist]
  )

  const register = useCallback(
    async (payload) => {
      try {
        const data = await apiRegister(payload)
        if (!data.ok) {
          return { ok: false, error: data.error || 'Registration failed.' }
        }
        const p = data.passenger
        persist({
          role: 'passenger',
          username: p.username,
          pin: p.pin,
          name: `${p.firstName} ${p.lastName}`,
          token: data.token,
        })
        return { ok: true, pin: data.pin }
      } catch (e) {
        return { ok: false, error: e.message || 'Registration failed.' }
      }
    },
    [persist]
  )

  const logout = useCallback(() => persist(null), [persist])

  const value = useMemo(
    () => ({
      session,
      isPassenger: session?.role === 'passenger',
      isAdmin: session?.role === 'admin',
      login,
      register,
      logout,
    }),
    [session, login, register, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
