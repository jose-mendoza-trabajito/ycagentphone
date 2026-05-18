import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import '../../styles/sophia.css'
import './JobsPage.css'

export default function JobsPage() {
  const navigate = useNavigate()
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, _setActiveCategory] = useState('All')

  useEffect(() => {
    document.title = 'Sophia · Available Positions'
    async function loadData() {
      // 1. Verificar sesión activa
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        navigate(ROUTES.LOGIN)
        return
      }
      setUserEmail(session.user.email ?? null)

      // 2. Obtener lista de trabajos desde Supabase
      const { data: jobsData, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (!error && jobsData) {
        setJobs(jobsData)
      }
      setLoading(false)
    }
    loadData()
  }, [navigate])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate("/")
  }

  // Extraemos los tipos de empleo únicos de la DB para usarlos como filtros
  // const categories = ['All', ...Array.from(new Set(jobs.map(j => j.employment_type).filter(Boolean)))]

  // Filtramos la lista según la pestaña seleccionada
  const filteredJobs = activeCategory === 'All' 
    ? jobs 
    : jobs.filter(j => j.employment_type === activeCategory)

  if (loading) {
    return (
      <div className="jobs-page">
        <main className="jobs-main">
          <p style={{ textAlign: 'center', color: '#737373', marginTop: '40px' }}>Loading opportunities...</p>
        </main>
      </div>
    )
  }

  return (
    <div className="jobs-page">
      {/* Navbar */}
      <header className="jobs-nav">
        <div className="jobs-nav-inner">
          <Link to="/" className="sophia-logo jobs-nav-logo" style={{ textDecoration: 'none' }}>
            <span className="sophia-logo-text">Sophia</span>
            <span className="sophia-logo-dot">.</span>
          </Link>
          <div className="jobs-nav-right">
            <span className="jobs-nav-email">{userEmail}</span>
            <Link to={ROUTES.PROFILE} className="jobs-signout-btn" style={{ textDecoration: 'none', background: 'transparent' }}>
              Profile
            </Link>
            <button id="signout-btn" className="jobs-signout-btn" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="jobs-main">
        <div className="jobs-hero">
          <h1 className="jobs-hero-title">Available Positions</h1>
          <p className="jobs-hero-sub">Browse opportunities matched to your profile</p>
        </div>

        {/* Category filter bar */}
        {/*categories.length > 1 && (
          <div className="jobs-filters" role="tablist" aria-label="Filter by type">
            {categories.map(cat => (
              <button
                key={cat as string}
                role="tab"
                aria-selected={activeCategory === cat}
                id={`filter-${(cat as string).toLowerCase().replace(/\s+/g, '-')}`}
                className={`jobs-filter-btn${activeCategory === cat ? ' jobs-filter-btn--active' : ''}`}
                onClick={() => setActiveCategory(cat as string)}
              >
                {cat as string}
              </button>
            ))}
          </div>
        )*/}

        {/* Jobs grid */}
        {filteredJobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', background: '#fff', borderRadius: '16px', border: '1.5px dashed #e5e5e5' }}>
            <p style={{ margin: 0, color: '#737373' }}>No jobs available right now.</p>
          </div>
        ) : (
          <div className="jobs-list" aria-label="Job listings">
            {filteredJobs.map(job => (
              <article key={job.id} className="job-list-item" aria-label={job.title}>
                <div className="job-item-left">
                  <h2 className="job-card-title">{job.title}</h2>
                  <div className="job-card-meta">
                    <span className="job-card-category">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="1" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      {job.employment_type || 'Full-time'}
                    </span>
                    <span className="job-card-location">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M8 1.5A4.5 4.5 0 0112.5 6c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 018 1.5z" stroke="currentColor" strokeWidth="1.5"/>
                        <circle cx="8" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      {job.location || 'Remote'}
                    </span>
                    <span className="job-card-date">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M5 1v3M11 1v3M1.5 7h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      {new Date(job.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="job-item-right">
                  <Link
                    id={`apply-job-${job.id}`}
                    className="job-card-apply"
                    to={ROUTES.JOB_DETAILS.replace(':id', job.id)}
                    aria-label={`Apply to ${job.title}`}
                    style={{ textDecoration: 'none', paddingInline: '10px' }}
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
