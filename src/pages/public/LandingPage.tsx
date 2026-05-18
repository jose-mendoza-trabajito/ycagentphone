import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import './LandingPage.css'

import MouseParticles from './MouseParticles'

export default function LandingPage() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'Sophia · AI Recruitment Agent'
    async function loadPublicJobs() {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const meta = session.user.user_metadata
        const isCompany = meta?.role === 'company' || meta?.user_type === 'company'
        if (!isCompany) {
          navigate(ROUTES.JOBS)
          return
        }
        // Company users stay on landing and see public jobs
      }

      // Fetch top 6 recent jobs
      const { data: jobsData, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (!error && jobsData) {
        setJobs(jobsData)
      }
      setLoading(false)
    }
    loadPublicJobs()
  }, [navigate])

  return (
    <div className="landing-page">
      <MouseParticles />
      
      {/* Navbar */}
      <nav className="landing-nav">
        <Link to={ROUTES.HOME} className="landing-logo">
          <span className="landing-logo-text">Sophia</span>
          <span className="landing-logo-dot">.</span>
        </Link>
        
        <div className="landing-nav-actions">
          <Link to={ROUTES.COMPANY_LOGIN} className="nav-link">
            For Companies
          </Link>
          <Link to={ROUTES.LOGIN} className="btn-signin">
            Sign in
          </Link>
        </div>
      </nav>

      {/* Public Jobs Preview (Now at the top) */}
      <section className="landing-jobs-section">
        <div className="section-header">
          <h2 className="section-title">Apply for a job</h2>
          <p className="section-subtitle">Discover open roles from top companies</p>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#737373' }}>Loading opportunities...</p>
        ) : jobs.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#737373' }}>No public jobs available right now.</p>
        ) : (
          <div className="public-jobs-list">
            {jobs.map(job => (
              <Link to={ROUTES.JOB_DETAILS.replace(':id', job.id)} key={job.id} className="public-job-list-item">
                <div className="public-job-left">
                  <h3 className="public-job-title">{job.title}</h3>
                  <div className="public-job-meta">
                    <div className="meta-item">
                      <svg className="meta-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M8 1.5A4.5 4.5 0 0112.5 6c0 3-4.5 8.5-4.5 8.5S3.5 9 3.5 6A4.5 4.5 0 018 1.5z" stroke="currentColor" strokeWidth="1.5"/>
                        <circle cx="8" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      {job.location || 'Remote'}
                    </div>
                    <div className="meta-item">
                      <svg className="meta-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
                        <path d="M5 1v3M11 1v3M1.5 7h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      {new Date(job.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <div className="public-job-right">
                  <span className="btn-secondary-large" style={{ padding: '10px 20px', fontSize: '14px', borderRadius: '10px' }}>
                    View Details
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && jobs.length > 0 && (
          <div className="view-all-container">
            <Link to={ROUTES.REGISTER} className="btn-secondary-large" style={{ display: 'inline-block' }}>
              Create an account to view all
            </Link>
          </div>
        )}
      </section>

      {/* Hero Section (Now moved to the bottom as a CTA/Footer) */}
      <section className="landing-hero">
        <div className="hero-badge">Phase 3 — Now Live</div>
        <h1 className="hero-title">
          The modern way to hire<br/>and get hired.
        </h1>
        <p className="hero-subtitle">
          Connect with top companies, manage your applications in one place, and accelerate your career. Built for speed, designed for you.
        </p>
        <div className="hero-ctas">
          <Link to={ROUTES.REGISTER} className="btn-primary-large">
            I am a Candidate
          </Link>
          <Link to={ROUTES.COMPANY_LOGIN} className="btn-secondary-large">
            I am a Company
          </Link>
        </div>
      </section>

    </div>
  )
}
