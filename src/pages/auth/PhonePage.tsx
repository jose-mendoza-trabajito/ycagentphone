import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import '../../styles/sophia.css'
import './PhonePage.css'

function formatUSPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

function isValidUSPhone(formatted: string): boolean {
  return formatted.replace(/\D/g, '').length === 10
}

export default function PhonePage() {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    async function checkExistingPhone() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          navigate(ROUTES.LOGIN)
          return
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('phone_number')
          .eq('id', user.id)
          .maybeSingle()

        if (profile && profile.phone_number) {
          // Returning user already has a phone number!
          const redirect = localStorage.getItem('postLoginRedirect')
          if (redirect) {
            localStorage.removeItem('postLoginRedirect')
            navigate(redirect)
          } else {
            navigate(ROUTES.JOBS)
          }
          return
        }
      } catch (err) {
        console.error('Error checking phone number:', err)
      } finally {
        setChecking(false)
      }
    }
    checkExistingPhone()
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!isValidUSPhone(phone)) {
      setError('Please enter a valid 10-digit US phone number.')
      return
    }
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const digits = phone.replace(/\D/g, '')
        const fullName = user.user_metadata?.full_name || user.user_metadata?.name || ''
        const { error: updateError } = await supabase
          .from('profiles')
          .upsert({ 
            id: user.id, 
            phone_number: `+1${digits}`,
            full_name: fullName,
            updated_at: new Date().toISOString()
          }, { onConflict: 'id' })
          
        if (updateError) {
          // 23505 is the Postgres code for unique violation
          if (updateError.code === '23505' || updateError.message.includes('unique constraint') || updateError.message.includes('duplicate key')) {
            throw new Error('This phone number is already in use by another account.')
          }
          throw updateError
        }
      }
      
      const redirect = localStorage.getItem('postLoginRedirect')
      if (redirect) {
        localStorage.removeItem('postLoginRedirect')
        navigate(redirect)
      } else {
        navigate(ROUTES.JOBS)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (checking) return null

  return (
    <div className="sophia-page">
      <div className="sophia-card">

        {/* Logo */}
        <Link to="/" className="sophia-logo" style={{ textDecoration: 'none' }}>
          <span className="sophia-logo-text">Sophia</span>
          <span className="sophia-logo-dot">.</span>
        </Link>

        {/* Step indicator */}
        <div className="phone-steps">
          <div className="phone-step phone-step--done">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="phone-step-line phone-step-line--done" />
          <div className="phone-step phone-step--active"><span>2</span></div>
          <div className="phone-step-line" />
          <div className="phone-step phone-step--upcoming"><span>3</span></div>
        </div>
        <p className="phone-steps-label">Step 2 of 3 — Contact info</p>

        <h1 className="sophia-heading">Your phone number</h1>
        <p className="sophia-subheading">We'll use this to keep you updated on your applications</p>

        <form id="phone-form" onSubmit={handleSubmit} className="sophia-form">
          {error && <div className="sophia-error" role="alert">{error}</div>}

          <div className="sophia-field">
            <label htmlFor="phone-input">US Phone number</label>
            <div className="phone-input-row">
              <span className="phone-prefix">+1</span>
              <input
                id="phone-input"
                type="tel"
                autoComplete="tel-national"
                required
                placeholder="(555) 555-5555"
                value={phone}
                onChange={e => setPhone(formatUSPhone(e.target.value))}
              />
            </div>
            <span className="phone-hint">US numbers only. Format: (555) 555-5555</span>
          </div>

          <button id="phone-submit-btn" type="submit" className="sophia-btn-primary" disabled={loading}>
            {loading ? 'Saving…' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}
