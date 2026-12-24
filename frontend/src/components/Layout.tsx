import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

export function Layout() {
  const { user, logout } = useAuth()
  const [error, setError] = useState<string | null>(null)

  async function handleLogout() {
    setError(null)
    try {
      await logout()
    } catch (reason) {
      setError(getErrorMessage(reason))
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar__inner">
          <span className="topbar__brand">
            <img src="/favicon.svg" alt="" width="32" height="32" />
            מערכת ניהול מוסך
          </span>
          <nav className="topbar__nav" aria-label="ניווט ראשי">
            <NavLink to="/dashboard">דשבורד</NavLink>
            <NavLink to="/intake">קליטת רכב חדש</NavLink>
          </nav>
          <div className="topbar__user">
            <span>{user?.fullName}</span>
            <button type="button" className="button button--on-dark" onClick={handleLogout}>
              התנתקות
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        <Outlet />
      </main>
    </>
  )
}
