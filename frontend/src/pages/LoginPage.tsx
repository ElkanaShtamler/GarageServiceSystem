import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { TextField } from '../components/Field'

export function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/dashboard'} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!username.trim() || !password) {
      setError('יש להזין שם משתמש וסיסמה')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await login(username.trim(), password)
    } catch (reason) {
      setError(getErrorMessage(reason))
      setSubmitting(false)
    }
  }

  return (
    <main className="login">
      <form className="card login__card" onSubmit={handleSubmit} noValidate>
        <header>
          <img src="/favicon.svg" alt="" width="52" height="52" />
          <h1>מערכת ניהול מוסך</h1>
          <p className="hint">יש להתחבר כדי להמשיך</p>
        </header>
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        <TextField
          label="שם משתמש"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          dir="ltr"
          maxLength={50}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
        <TextField
          label="סיסמה"
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          maxLength={100}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting && <span className="spinner" aria-hidden="true" />}
          {submitting ? 'מתחבר...' : 'התחברות'}
        </button>
        <p className="hint login__note">מערכת הדגמה. אין להזין פרטים אישיים או חתימות אמיתיות.</p>
      </form>
    </main>
  )
}
