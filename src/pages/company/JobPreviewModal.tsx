import { useEffect } from 'react'
import type { Job } from '../../lib/companyJobs'
import { EMPLOYMENT_TYPE_LABELS, formatSalaryRange } from '../../lib/companyJobs'

interface Props {
  job: Job
  onClose: () => void
  onEdit: (job: Job) => void
}

export default function JobPreviewModal({ job, onClose, onEdit }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const salary = formatSalaryRange(job.salary_min, job.salary_max)
  const typeLabel = job.employment_type ? EMPLOYMENT_TYPE_LABELS[job.employment_type] : null

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="modal-panel" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="preview-modal-title" className="modal-title">Job preview</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body">
          <h3 className="preview-job-title">{job.title}</h3>

          <div className="preview-meta">
            {typeLabel && <span className="job-row-badge">{typeLabel}</span>}
            {job.location && <span className="preview-meta-item">📍 {job.location}</span>}
            {salary && <span className="preview-meta-item">{salary}</span>}
          </div>

          {job.description && (
            <div className="preview-section">
              <h4 className="preview-section-title">Description</h4>
              <p className="preview-description">{job.description}</p>
            </div>
          )}

          {job.questions && job.questions.length > 0 && (
            <div className="preview-section">
              <h4 className="preview-section-title">Pre-screening questions</h4>
              <ol className="preview-questions">
                {job.questions.map((q, i) => (
                  <li key={i} className="preview-question-item">
                    <span className="preview-question-text">{q.text}</span>
                    {q.required && (
                      <span className="preview-required-badge">Required</span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="modal-btn-secondary" onClick={onClose}>Close</button>
          <button className="modal-btn-secondary" onClick={() => onEdit(job)}>Edit</button>
          <button className="modal-btn-apply" disabled>Apply now</button>
        </div>
      </div>
    </div>
  )
}
