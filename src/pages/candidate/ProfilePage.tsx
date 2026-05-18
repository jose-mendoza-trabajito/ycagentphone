import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import '../../styles/sophia.css'
import './JobsPage.css' // Reusamos el navbar de JobsPage

// Función helper para formatear el teléfono
function formatUSPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10)
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  
  const [userId, setUserId] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    document.title = 'Sophia · My Profile'
    async function loadProfile() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        navigate(ROUTES.LOGIN)
        return
      }
      
      const uid = session.user.id
      setUserId(uid)
      setEmail(session.user.email || '')

      const { data: profile } = await supabase
        .from('profiles')
        .select('phone_number, full_name')
        .eq('id', uid)
        .single()
      
      if (profile) {
        if (profile.phone_number) {
          // Remover el +1 inicial para mostrarlo en el input formateado
          const raw = profile.phone_number.replace('+1', '')
          setPhone(formatUSPhone(raw))
        }
        if (profile.full_name) {
          setFullName(profile.full_name)
        }
      }
      
      setLoading(false)
    }
    loadProfile()
  }, [navigate])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/")
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMsg(null)
    setSaving(true)

    const digits = phone.replace(/\D/g, '')
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit US phone number.')
      setSaving(false)
      return
    }

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          phone_number: `+1${digits}`, 
          full_name: fullName,
          updated_at: new Date().toISOString() 
        })
        .eq('id', userId)

      if (updateError) throw updateError
      setSuccessMsg('Profile updated successfully.')
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    setDeleteError(null)
    try {
      // Calls a custom Postgres function (RPC) to delete the user from auth.users
      const { error: rpcError } = await supabase.rpc('delete_user')
      if (rpcError) throw rpcError
      
      // Clear session
      await supabase.auth.signOut()
      navigate(ROUTES.HOME)
    } catch (err: any) {
      console.error(err)
      setDeleteError(err.message || 'Failed to delete account. Please ensure the delete_user RPC is created in your database.')
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="jobs-page">
        <main className="jobs-main">
          <p style={{ textAlign: 'center', color: '#737373', marginTop: '40px' }}>Loading profile...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="jobs-page">
      {/* Navbar reusado de JobsPage */}
      <header className="jobs-nav">
        <div className="jobs-nav-inner">
          <Link to="/" className="sophia-logo jobs-nav-logo" style={{ textDecoration: 'none' }}>
            <span className="sophia-logo-text">Sophia</span>
            <span className="sophia-logo-dot">.</span>
          </Link>
          <div className="jobs-nav-right">
            <Link to={ROUTES.JOBS} className="jobs-signout-btn" style={{ textDecoration: 'none', background: 'transparent' }}>
              Back to Jobs
            </Link>
            <button id="signout-btn" className="jobs-signout-btn" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="jobs-main" style={{ maxWidth: '600px' }}>
        <div className="jobs-hero" style={{ marginBottom: '24px' }}>
          <h1 className="jobs-hero-title">Your Profile</h1>
          <p className="jobs-hero-sub">Manage your personal information</p>
        </div>

        <div className="sophia-card" style={{ maxWidth: '100%', padding: '32px' }}>
          <form onSubmit={handleSave} className="sophia-form">
            {error && <div className="sophia-error" role="alert">{error}</div>}
            {successMsg && (
              <div className="sophia-error" style={{ background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' }} role="alert">
                {successMsg}
              </div>
            )}

            <div className="sophia-field">
              <label htmlFor="profile-email">Email address</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                disabled
                style={{ background: '#fafafa', color: '#a3a3a3', cursor: 'not-allowed' }}
                title="Email cannot be changed"
              />
            </div>

            <div className="sophia-field" style={{ marginTop: '8px' }}>
              <label htmlFor="profile-fullname">Full name</label>
              <input
                id="profile-fullname"
                type="text"
                required
                placeholder="Your full name"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
              />
            </div>

            <div className="sophia-field" style={{ marginTop: '8px' }}>
              <label htmlFor="profile-phone">US Phone number</label>
              <div className="phone-input-row" style={{ marginTop: '0' }}>
                <span className="phone-prefix">+1</span>
                <input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel-national"
                  required
                  placeholder="(555) 555-5555"
                  value={phone}
                  onChange={e => setPhone(formatUSPhone(e.target.value))}
                />
              </div>
            </div>

            <button type="submit" className="sophia-btn-primary" disabled={saving} style={{ marginTop: '24px' }}>
              {saving ? 'Saving changes...' : 'Save changes'}
            </button>
          </form>
        </div>

        {/* Delete Account Section */}
        <div className="sophia-card" style={{ maxWidth: '100%', padding: '32px', marginTop: '24px', border: '1px solid #ef4444' }}>
          <h2 style={{ fontSize: '18px', color: '#ef4444', margin: '0 0 8px' }}>Danger Zone</h2>
          <p style={{ color: '#737373', fontSize: '14px', margin: '0 0 20px', lineHeight: '1.5' }}>
            Permanently delete your account and all associated data. This action is irreversible.
          </p>
          
          {deleteError && (
            <div className="sophia-error" style={{ marginBottom: '16px' }} role="alert">
              {deleteError}
            </div>
          )}

          {!showConfirmDelete ? (
            <button 
              type="button"
              onClick={() => setShowConfirmDelete(true)}
              style={{
                padding: '10px 20px',
                background: '#ef4444',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              Delete account
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ color: '#ef4444', fontWeight: 600, margin: 0, fontSize: '14px' }}>
                ⚠️ Are you absolutely sure? This will permanently delete all your data and interview history.
              </p>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  style={{
                    padding: '10px 20px',
                    background: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: deleting ? 'not-allowed' : 'pointer',
                    opacity: deleting ? 0.7 : 1
                  }}
                >
                  {deleting ? 'Deleting account...' : 'Yes, delete permanently'}
                </button>
                <button 
                  type="button"
                  disabled={deleting}
                  onClick={() => setShowConfirmDelete(false)}
                  style={{
                    padding: '10px 20px',
                    background: '#e5e5e5',
                    color: '#525252',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '14px',
                    cursor: deleting ? 'not-allowed' : 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
