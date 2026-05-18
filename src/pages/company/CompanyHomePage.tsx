import { useCallback, useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { ROUTES } from '../../lib/routes'
import type { Job } from '../../lib/companyJobs'
import { fetchCompanyJobs } from '../../lib/companyJobs'
import JobList from './JobList'
import JobFormModal from './JobFormModal'
import JobPreviewModal from './JobPreviewModal'
import './CompanyHome.css'

export default function CompanyHomePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [signingOut, setSigningOut] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [jobsLoading, setJobsLoading] = useState(false)
  const [jobsError, setJobsError] = useState<string | null>(null)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editJob, setEditJob] = useState<Job | null>(null)
  const [previewJob, setPreviewJob] = useState<Job | null>(null)

  const [company, setCompany] = useState<any | null>(null)
  const [companyName, setCompanyName] = useState('')
  const [companyWebsite, setCompanyWebsite] = useState('')
  const [companyDescription, setCompanyDescription] = useState('')
  const [savingCompany, setSavingCompany] = useState(false)
  const [companyError, setCompanyError] = useState<string | null>(null)

  const loadJobs = useCallback(async (companyId: string) => {
    setJobsLoading(true)
    setJobsError(null)
    try {
      const data = await fetchCompanyJobs(companyId)
      setJobs(data)
    } catch (err) {
      setJobsError(err instanceof Error ? err.message : 'Failed to load jobs')
    } finally {
      setJobsLoading(false)
    }
  }, [])

  useEffect(() => {
    document.title = 'Sophia · Recruiter Dashboard'
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        navigate(ROUTES.COMPANY_LOGIN, { replace: true })
        return
      }

      const meta = data.session.user.user_metadata
      if (!meta?.role || meta.role !== 'company') {
        await supabase.auth.updateUser({ data: { role: 'company', user_type: 'company' } })
      }

      const { data: existingCompany } = await supabase
        .from('companies')
        .select('*')
        .eq('owner_id', data.session.user.id)
        .maybeSingle()

      if (existingCompany) {
        setCompany(existingCompany)
        loadJobs(existingCompany.id)
      }
      setLoading(false)
    })
  }, [navigate, loadJobs])

  const handleSignOut = async () => {
    setSigningOut(true)
    await supabase.auth.signOut()
    navigate("/", { replace: true })
  }

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!companyName.trim()) {
      setCompanyError('Company name is required.')
      return
    }
    setSavingCompany(true)
    setCompanyError(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('No active session.')

      const { data, error } = await supabase
        .from('companies')
        .insert({
          owner_id: session.user.id,
          name: companyName.trim(),
          website: companyWebsite.trim() || null,
          description: companyDescription.trim() || null
        })
        .select()
        .single()

      if (error) throw error

      setCompany(data)
      setJobs([])
    } catch (err: any) {
      setCompanyError(err.message || 'Failed to create company.')
    } finally {
      setSavingCompany(false)
    }
  }

  const handleEditFromPreview = (job: Job) => {
    setPreviewJob(null)
    setEditJob(job)
  }

  if (loading) return null

  if (!company) {
    return (
      <div className="company-home-page">
        <div className="company-home-card" style={{ maxWidth: '540px' }}>
          <div className="company-home-header">
            <Link to="/" className="company-home-logo" style={{ textDecoration: 'none' }}>
              <span className="company-home-logo-text">Sophia</span>
              <span className="company-home-logo-dot">.</span>
            </Link>
            <button
              className="company-home-signout"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h1 className="company-home-heading">Complete your profile</h1>
            <p className="company-home-sub">Please set up your company details to continue.</p>
          </div>

          <form onSubmit={handleCreateCompany} className="modal-body modal-form" style={{ padding: 0 }}>
            {companyError && (
              <div className="form-server-error" style={{ marginBottom: '16px' }}>{companyError}</div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="onboard-name">Company Name *</label>
              <input
                id="onboard-name"
                className="form-input"
                type="text"
                required
                placeholder="e.g. Acme Corp"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
              />
            </div>

            <div className="form-field" style={{ marginTop: '12px' }}>
              <label className="form-label" htmlFor="onboard-website">Website URL</label>
              <input
                id="onboard-website"
                className="form-input"
                type="url"
                placeholder="e.g. https://acme.com"
                value={companyWebsite}
                onChange={e => setCompanyWebsite(e.target.value)}
              />
            </div>

            <div className="form-field" style={{ marginTop: '12px' }}>
              <label className="form-label" htmlFor="onboard-desc">Description</label>
              <textarea
                id="onboard-desc"
                className="form-textarea"
                placeholder="Briefly describe what your company does…"
                rows={4}
                value={companyDescription}
                onChange={e => setCompanyDescription(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="company-home-create-btn"
              disabled={savingCompany}
              style={{ width: '100%', marginTop: '24px', padding: '12px' }}
            >
              {savingCompany ? 'Saving details…' : 'Save and continue'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="company-home-page">
      <div className="company-home-card">
        <div className="company-home-header">
          <Link to="/" className="company-home-logo" style={{ textDecoration: 'none' }}>
            <span className="company-home-logo-text">Sophia</span>
            <span className="company-home-logo-dot">.</span>
          </Link>
          <button
            className="company-home-signout"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>

        <div className="company-home-title-row">
          <div>
            <h1 className="company-home-heading">{company.name}</h1>
            <p className="company-home-sub">Manage your company's open roles.</p>
          </div>
          <button
            className="company-home-create-btn"
            onClick={() => setCreateModalOpen(true)}
          >
            + Create job
          </button>
        </div>

        <JobList
          jobs={jobs}
          loading={jobsLoading}
          error={jobsError}
          onRetry={() => loadJobs(company.id)}
          onEdit={setEditJob}
          onPreview={setPreviewJob}
        />
      </div>

      {createModalOpen && (
        <JobFormModal
          mode="create"
          onClose={() => setCreateModalOpen(false)}
          onSuccess={() => {
            setCreateModalOpen(false)
            loadJobs(company.id)
          }}
          companyId={company.id}
        />
      )}

      {editJob && (
        <JobFormModal
          mode="edit"
          initialJob={editJob}
          onClose={() => setEditJob(null)}
          onSuccess={() => {
            setEditJob(null)
            loadJobs(company.id)
          }}
          companyId={company.id}
        />
      )}

      {previewJob && (
        <JobPreviewModal
          job={previewJob}
          onClose={() => setPreviewJob(null)}
          onEdit={handleEditFromPreview}
        />
      )}
    </div>
  )
}
