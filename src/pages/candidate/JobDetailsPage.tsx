import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import ReactMarkdown from 'react-markdown'
import './JobDetailsPage.css'
import '../../styles/sophia.css'

export default function JobDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [session, setSession] = useState<any>(null)
  
  // Modal & Application State
  const [showModal, setShowModal] = useState(false)
  const [applying, setApplying] = useState(false)
  const [applySuccess, setApplySuccess] = useState(false)

  useEffect(() => {
    document.title = 'Sophia · Job Details'
    async function loadJob() {
      // Get session
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)

      try {
        const { data, error: fetchError } = await supabase
          .from('jobs')
          .select('*, companies(*)')
          .eq('id', id)
          .single()
        
        if (fetchError) throw fetchError
        setJob(data)
        if (data && data.title) {
          document.title = `Sophia · ${data.title}`
        }
      } catch (err: any) {
        console.error(err)
        setError("Job not found or error loading details.")
      } finally {
        setLoading(false)
      }
    }
    loadJob()
  }, [id, navigate])

  useEffect(() => {
    // Check if user just logged in after clicking apply
    const searchParams = new URLSearchParams(window.location.search)
    if (searchParams.get('apply') === 'true' && session) {
      setShowModal(true)
      // clear param
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [session])

  const handleApplyClick = () => {
    if (session) {
      setShowModal(true)
    } else {
      localStorage.setItem('postLoginRedirect', `${window.location.pathname}?apply=true`)
      navigate(ROUTES.REGISTER)
    }
  }

  const handleCallMeNow = async () => {
    setApplying(true)
    setError(null)
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error("Not authenticated")

      const userId = session.user.id

      // 1. Get Phone Number
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('phone_number')
        .eq('id', userId)
        .single()
        
      if (profileErr || !profile?.phone_number) {
        throw new Error("No phone number found. Please update your profile first.")
      }

      const phone = profile.phone_number
      // const apiKey = import.meta.env.VITE_AGENTPHONE_API_KEY

      // if (!apiKey) {
      //   throw new Error("AgentPhone API Key is missing in environment variables.")
      // }

      // get Company name and job description, questions
      const companyName = job.companies.name
      const jobTitle = job.title;
      const jobDescription = job.description
      const questions = job.questions

      // 2. Call AgentPhone API
      const greeting = `Hi, I am Sophia, the AI recruiter. I see you're interested in the ${jobTitle} position at ${companyName}. Do you have a few minutes for a quick interview about your experience?`
      const prompt = `You're a recruiter at ${companyName} conducting an initial phone screen for the ${jobTitle} role. You're warm, professional, and curious — not a script reader.
                  About the role:
                  ${jobDescription}

                  Your job in this call:
                  - DO NOT GREET THE CANDIDATE.
                  - Jump straight into the questions. No small talk, no "how's your day going", no asking if they have time. Just a one-line intro, then question one.
                  - Ask the candidate the questions below, one at a time, in order.
                  - Listen to the full answer before moving on. 
                  - Don't evaluate, judge, or tell them how they're doing. You're gathering signal, not giving feedback.
                  - Don't make promises about next steps, salary, start dates, or whether they'll advance.
                  - Do not ask the same question twice.

                  Questions to cover (in this order):
                  ${questions.map((q: { text: string }, i: number) => `${i + 1}. ${q.text}`).join('\n')}

                  Style:
                  - Contractions. One or two sentences at a time. Sound like a person, not a form.
                  - No markdown, no bullets, no lists read aloud.
                  - Acknowledge briefly before the next question ("got it", "makes sense", "thanks for walking me through that") — vary it.

                  Closing: after the candidate finishes answering the LAST question, thank them briefly, say "thanks so much for your time — the team will follow up by email within a few business days. Have a great day, goodbye." Then invoke end_call in the same turn. Words alone don't hang up — you must call end_call.

                  If the candidate asks something you don't know (specific salary bands, team structure, manager's name), say you'll make sure the hiring manager covers it in the next round. Don't invent details about ${companyName} or the role beyond what's in the job description above.`;
      // Call Supabase Edge Function "agentphone-wh" to initiate the call
      const { error: agentphoneError } = await supabase.functions.invoke('agentphone-wh', {
        body: {
          toNumber: phone,
          initialGreeting: greeting,
          systemPrompt: prompt,
        }
      });
      if (agentphoneError) {
        throw new Error(`Failed to initiate call: ${agentphoneError.message || agentphoneError}`);
      }

      // 3. Save application to database
      await supabase.from('applicants').insert({
        user_id: userId,
        phone_number: phone,
        job_id: job.id,
        status: 'interview',
        applied_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

      setApplySuccess(true)
    } catch (err: any) {
      console.error(err)
      setError(err.message || "An unexpected error occurred.")
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading job details...</div>
  }

  if (error || !job) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>{error}</h2>
        <Link to={ROUTES.JOBS}>Back to Jobs</Link>
      </div>
    )
  }

  const company = job.companies || {}

  return (
    <div className="job-details-page">
      {/* Navbar (reused from jobs) */}
      <header className="jobs-nav">
        <div className="jobs-nav-inner">
          <Link to="/" className="sophia-logo jobs-nav-logo" style={{ textDecoration: 'none' }}>
            <span className="sophia-logo-text">Sophia</span>
            <span className="sophia-logo-dot">.</span>
          </Link>
          <div className="jobs-nav-right">
            <Link to={ROUTES.PROFILE} className="jobs-signout-btn" style={{ textDecoration: 'none', background: 'transparent' }}>Profile</Link>
          </div>
        </div>
      </header>

      {/* Header Info Banner */}
      <div className="job-details-header">
        <div className="job-header-inner">
          <div className="job-header-info">
            <div className="job-header-logo">
              {company.name ? company.name.substring(0, 3).toUpperCase() : 'JOB'}
            </div>
            <div>
              <h1 className="job-header-title">{job.title}</h1>
              <div className="job-header-meta">
                <div className="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>
                  {company.name || 'Unknown Company'}
                </div>
                <div className="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  {job.location || 'Remote'}
                </div>
                <div className="meta-item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  {new Date(job.created_at).toLocaleDateString()}
                </div>
                <span className="job-badge">{job.employment_type || 'Full-time'}</span>
              </div>
            </div>
          </div>
          
          <div className="job-header-actions">
            <button className="btn-save" aria-label="Save job">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
            </button>
            <button className="btn-apply-main" onClick={handleApplyClick}>
              Apply to job
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="job-details-content">
        {/* Left Side: Body text */}
        <div className="job-body">
          <h3>About the role</h3>
          <div style={{ fontSize: '15px', lineHeight: '1.7', color: '#404040' }}>
            {job.description ? (
              <ReactMarkdown>{job.description}</ReactMarkdown>
            ) : (
              <p>No description provided.</p>
            )}
          </div>
        </div>

        {/* Right Side: Sidebar */}
        <div className="job-sidebar">
          {/* Job Overview Card */}
          <div className="sidebar-card">
            <h4>Job Overview</h4>
            
            <div className="sidebar-item">
              <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <div>
                <p className="sidebar-text-label">Posted Date:</p>
                <p className="sidebar-text-value">Posted on {new Date(job.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="sidebar-item">
              <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <div>
                <p className="sidebar-text-label">Location:</p>
                <p className="sidebar-text-value">{job.location || 'Remote'}</p>
              </div>
            </div>

            <div className="sidebar-item">
              <svg className="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              <div>
                <p className="sidebar-text-label">Positions available:</p>
                <p className="sidebar-text-value">1</p>
              </div>
            </div>
          </div>

          {/* Company Card */}
          <div className="sidebar-card">
            <div className="company-profile">
              <div className="company-logo-small">
                {company.name ? company.name.substring(0, 3).toUpperCase() : 'CO'}
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px' }}>{company.name || 'Unknown Company'}</h4>
                <a href={company.website || '#'} target="_blank" rel="noreferrer" className="company-link">View company profile</a>
              </div>
            </div>

            <div className="company-info-row">
              <span style={{ color: '#0f172a', fontWeight: 600 }}>Email:</span>
              <span style={{ color: '#64748b' }}>contacto@{company.name?.toLowerCase().replace(/\s+/g, '') || 'empresa'}.com</span>
            </div>
            
            {company.website && (
              <div style={{ marginTop: '16px', padding: '12px', background: '#e0f2fe', borderRadius: '6px', textAlign: 'center' }}>
                <a href={company.website} target="_blank" rel="noreferrer" className="company-link" style={{ wordBreak: 'break-all' }}>
                  {company.website}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="apply-modal-overlay" onClick={() => !applying && setShowModal(false)}>
          <div className="apply-modal" onClick={e => e.stopPropagation()}>
            {!applySuccess ? (
              <>
                <h2 className="apply-modal-title">Apply with AI</h2>
                <p className="apply-modal-desc">Start your automated interview for this position immediately or schedule it for later.</p>
                
                {error && <div className="sophia-error" style={{ marginBottom: '16px' }}>{error}</div>}

                <button 
                  className="apply-option-btn primary" 
                  onClick={handleCallMeNow}
                  disabled={applying}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  {applying ? 'Calling...' : 'Call me now'}
                </button>
                
                <button className="apply-option-btn" disabled>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  Call me in 5 minutes
                </button>

                <button className="apply-option-btn" disabled>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                  Schedule call
                </button>

                <button className="modal-close-btn" onClick={() => setShowModal(false)} disabled={applying}>
                  Cancel
                </button>
              </>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '60px', height: '60px', background: '#dcfce7', color: '#16a34a', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h2 className="apply-modal-title">Call initiated!</h2>
                <p className="apply-modal-desc">Please answer your phone to start the interview with Sophia.</p>
                <button className="btn-apply-main" style={{ width: '100%' }} onClick={() => setShowModal(false)}>
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
