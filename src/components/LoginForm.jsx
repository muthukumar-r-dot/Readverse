// Minimal login screen. Styling deliberately reuses the existing V1
// input/button classes (.input, .btn-primary) already defined in
// index.css so this drops in without needing new CSS.

import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginForm() {
  const { signIn, authError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [localError, setLocalError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setLocalError('')
    if (!email.trim() || !password) {
      setLocalError('Enter both email and password.')
      return
    }
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } catch (err) {
      setLocalError(err.message || 'Sign in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-card border border-line rounded-card shadow-card p-6 sm:p-7">
        <h1 className="font-display text-2xl">Readverse</h1>
        <p className="text-sm text-inkfaint mt-1">Sign in to access the library.</p>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-xs uppercase tracking-wide text-inkfaint">Email</label>
            <input
              type="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input mt-1"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wide text-inkfaint">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input mt-1"
              placeholder="••••••••"
            />
          </div>
          {(localError || authError) && (
            <p className="text-rose text-sm">{localError || authError}</p>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full mt-6">
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
