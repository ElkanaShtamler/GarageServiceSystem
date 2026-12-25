import { createContext, useContext } from 'react'
import type { User } from '../api/types'

export interface AuthContextValue {
  user: User | null
  /** Controls only what the UI shows. The API enforces the permission itself. */
  isManager: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
