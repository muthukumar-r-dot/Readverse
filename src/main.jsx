import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { BooksProvider } from './context/BooksContext.jsx'
import { WishlistProvider } from './context/WishlistContext.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import LoginForm from './components/LoginForm.jsx'
import './index.css'

// Gatekeeper: books RLS requires an authenticated session (see
// books_select_authenticated policy), so the catalog can't render at
// all until someone is signed in. Shows a spinner while the session is
// being resolved, the login form if signed out, and the app once signed in.
function AuthGate() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-inkfaint text-sm">Loading…</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return (
    <BooksProvider>
      <WishlistProvider>
        <App />
      </WishlistProvider>
    </BooksProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  </React.StrictMode>
)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline caching is a nice-to-have; ignore failures (e.g. in dev over http).
    })
  })
}
