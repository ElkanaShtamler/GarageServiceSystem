import { request } from './client'
import type { User } from './types'

export const getCurrentUser = (signal?: AbortSignal) => request<User>('/auth/me', { signal })

export const login = (username: string, password: string) =>
  request<User>('/auth/login', { method: 'POST', body: { username, password } })

export const logout = () => request<void>('/auth/logout', { method: 'POST' })
