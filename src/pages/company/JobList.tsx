import type { Job } from '../../lib/companyJobs'
import {
  EMPLOYMENT_TYPE_LABELS,
  formatSalaryRange,
  truncateDescription,
  getQuestionCount,
} from '../../lib/companyJobs'

interface Props {
  jobs: Job[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onEdit: (job: Job) => void
  onPreview: (job: Job) => void
}

export default function JobList({ jobs, loading, error, onRetry, onEdit, onPreview }: Props) {
  if (loading) {
    return <p className="job-list-status">Loading jobs…</p>
  }

  if (error) {
    return (
      <div className="job-list-error">
        <p className="job-list-error-text">{error}</p>
        <button onClick={onRetry} className="job-list-retry-btn">Retry</button>
      </div>
    )
  }

  if (jobs.length === 0) {
    return (
      <div className="job-list-empty">
        <p>No jobs yet. Create your first opening.</p>
      </div>
    )
  }

  return (
    <ul className="job-list">
      {jobs.map(job => {
        const salary = formatSalaryRange(job.salary_min, job.salary_max)
        const questionCount = getQuestionCount(job.questions)
        const typeLabel = job.employment_type ? EMPLOYMENT_TYPE_LABELS[job.employment_type] : null

        return (
          <li key={job.id} className="job-row" onClick={() => onPreview(job)}>
            <div className="job-row-body">
              <span className="job-row-title">{job.title}</span>
              <div className="job-row-meta">
                {typeLabel && <span className="job-row-badge">{typeLabel}</span>}
                {job.location && (
                  <span className="job-row-meta-item">📍 {job.location}</span>
                )}
                {salary && <span className="job-row-meta-item">{salary}</span>}
                {questionCount > 0 && (
                  <span className="job-row-meta-item">
                    {questionCount} pre-screening question{questionCount !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
              {job.description && (
                <p className="job-row-desc">{truncateDescription(job.description)}</p>
              )}
            </div>
            <button
              className="job-row-edit-btn"
              onClick={e => {
                e.stopPropagation()
                onEdit(job)
              }}
            >
              Edit
            </button>
          </li>
        )
      })}
    </ul>
  )
}
