import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import './CompanyAuth.css'

const GOOGLE_SVG = (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
)

export default function CompanyLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate(ROUTES.COMPANY_HOME, { replace: true })
    })
  }, [navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) throw signInError
      navigate(ROUTES.COMPANY_HOME)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${ROUTES.COMPANY_HOME}` },
    })
  }

  return (
    <div className="company-auth-page">
      <div className="company-auth-card">

        <Link to={ROUTES.HOME} className="company-auth-logo">
          <span className="company-auth-logo-text">Sophia</span>
          <span className="company-auth-logo-dot">.</span>
        </Link>

        <h1 className="company-auth-heading">Sign in to your company account</h1>
        <p className="company-auth-subheading">Find and recruit top talent with AI-powered calls</p>

        <button
          className="company-btn-google"
          onClick={handleGoogle}
          disabled={googleLoading}
        >
          {GOOGLE_SVG}
          <span>{googleLoading ? 'Redirecting…' : 'Continue with Google'}</span>
        </button>

        <div className="company-auth-divider"><span>or</span></div>

        <form onSubmit={handleLogin} className="company-auth-form">
          {error && <div className="company-auth-error" role="alert">{error}</div>}

          <div className="company-auth-field">
            <label htmlFor="company-login-email">Email address</label>
            <input
              id="company-login-email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="company-auth-field">
            <label htmlFor="company-login-password">Password</label>
            <div className="company-auth-input-wrapper">
              <input
                id="company-login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                placeholder="Your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="company-auth-toggle-pw"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" className="company-btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="company-auth-footer">
          Don't have an account?{' '}
          <Link to={ROUTES.COMPANY_REGISTER}>Create one</Link>
        </p>
      </div>
    </div>
  )
}
