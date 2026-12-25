import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import { ApiError, setUnauthorizedHandler } from '../api/client'
import type { User } from '../api/types'
import { ErrorState } from '../components/ErrorState'
import { Spinner } from '../components/Spinner'
import { useAsync } from '../hooks/useAsync'
import { AuthContext } from './AuthContext'

/** Returns null when nobody is logged in. Other failures are real errors. */
async function loadSession(signal: AbortSignal): Promise<{ user: User | null }> {
  try {
    return { user: await authApi.getCurrentUser(signal) }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return { user: null }
    throw error
  }
}

/** Checks the session on load, before any page is shown, and shares the current user. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useAsync(loadSession)
  // undefined: use the user found on load. Otherwise the result of a later login, logout or expiry.
  const [changedUser, setChangedUser] = useState<User | null | undefined>(undefined)
  const user = changedUser === undefined ? (session.data?.user ?? null) : changedUser

  useEffect(() => {
    setUnauthorizedHandler(() => setChangedUser(null))
    return () => setUnauthorizedHandler(() => {})
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    setChangedUser(await authApi.login(username, password))
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setChangedUser(null)
  }, [])

  const value = useMemo(() => ({ user, isManager: user?.role === 'Manager', login, logout }), [user, login, logout])

  if (session.loading) return <Spinner label="טוען את המערכת..." fullPage />
  if (session.error) {
    return (
      <main className="page">
        <ErrorState message={session.error} onRetry={session.retry} />
      </main>
    )
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
