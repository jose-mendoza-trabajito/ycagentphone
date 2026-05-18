import { useEffect, useState } from 'react'
import type { Job, JobQuestion, JobPayload, EmploymentType } from '../../lib/companyJobs'
import {
  EMPLOYMENT_TYPE_OPTIONS,
  normalizeQuestions,
  createJob,
  updateJob,
} from '../../lib/companyJobs'

interface Props {
  mode: 'create' | 'edit'
  initialJob?: Job
  onClose: () => void
  onSuccess: () => void
  companyId: string
}

interface FormState {
  title: string
  description: string
  location: string
  employment_type: EmploymentType | ''
  salary_min: string
  salary_max: string
  questions: JobQuestion[]
}

function emptyForm(): FormState {
  return {
    title: '',
    description: '',
    location: '',
    employment_type: '',
    salary_min: '',
    salary_max: '',
    questions: [],
  }
}

function jobToForm(job: Job): FormState {
  return {
    title: job.title,
    description: job.description ?? '',
    location: job.location ?? '',
    employment_type: job.employment_type ?? '',
    salary_min: job.salary_min != null ? String(job.salary_min) : '',
    salary_max: job.salary_max != null ? String(job.salary_max) : '',
    questions: job.questions ?? [],
  }
}

export default function JobFormModal({ mode, initialJob, onClose, onSuccess, companyId }: Props) {
  const [form, setForm] = useState<FormState>(
    initialJob ? jobToForm(initialJob) : emptyForm()
  )
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState<string | null>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!form.title.trim()) next.title = 'Title is required.'
    if (!form.description.trim()) next.description = 'Description is required.'
    if (!form.employment_type) next.employment_type = 'Employment type is required.'
    const min = form.salary_min ? parseFloat(form.salary_min) : null
    const max = form.salary_max ? parseFloat(form.salary_max) : null
    if (min !== null && max !== null && min > max) {
      next.salary = 'Minimum salary must be ≤ maximum salary.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    setServerError(null)

    const min = form.salary_min ? parseFloat(form.salary_min) : null
    const max = form.salary_max ? parseFloat(form.salary_max) : null

    const payload: JobPayload = {
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim() || null,
      employment_type: (form.employment_type as EmploymentType) || null,
      salary_min: min,
      salary_max: max,
      questions: normalizeQuestions(form.questions),
    }

    try {
      if (mode === 'create') {
        await createJob(payload, companyId)
      } else {
        await updateJob(initialJob!.id, payload)
      }
      onSuccess()
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const addQuestion = () => {
    setForm(f => ({
      ...f,
      questions: [...f.questions, { text: '', required: false }],
    }))
  }

  const updateQuestion = (
    index: number,
    field: keyof JobQuestion,
    value: string | boolean
  ) => {
    setForm(f => ({
      ...f,
      questions: f.questions.map((q, i) =>
        i === index ? { ...q, [field]: value } : q
      ),
    }))
  }

  const removeQuestion = (index: number) => {
    setForm(f => ({
      ...f,
      questions: f.questions.filter((_, i) => i !== index),
    }))
  }

  const modalTitle = mode === 'create' ? 'Create job' : 'Edit job'
  const submitLabel = mode === 'create' ? 'Create' : 'Update'

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
    >
      <div className="modal-panel modal-panel-form" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="form-modal-title" className="modal-title">{modalTitle}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'contents' }}>
          <div className="modal-body modal-form">
            {serverError && (
              <div className="form-server-error">{serverError}</div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="job-title">Title *</label>
              <input
                id="job-title"
                className={`form-input${errors.title ? ' form-input-error' : ''}`}
                type="text"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Senior Engineer"
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="job-description">Description *</label>
              <textarea
                id="job-description"
                className={`form-textarea${errors.description ? ' form-input-error' : ''}`}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Describe the role, responsibilities, and requirements…"
                rows={5}
              />
              {errors.description && (
                <span className="form-error">{errors.description}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-field form-field-half">
                <label className="form-label" htmlFor="job-location">Location</label>
                <input
                  id="job-location"
                  className="form-input"
                  type="text"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  placeholder="e.g. New York, NY"
                />
              </div>

              <div className="form-field form-field-half">
                <label className="form-label" htmlFor="job-type">Employment type *</label>
                <select
                  id="job-type"
                  className={`form-select${errors.employment_type ? ' form-input-error' : ''}`}
                  value={form.employment_type}
                  onChange={e =>
                    setForm(f => ({
                      ...f,
                      employment_type: e.target.value as EmploymentType | '',
                    }))
                  }
                >
                  <option value="">Select type…</option>
                  {EMPLOYMENT_TYPE_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {errors.employment_type && (
                  <span className="form-error">{errors.employment_type}</span>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-field form-field-half">
                <label className="form-label" htmlFor="job-salary-min">
                  Salary min (USD)
                </label>
                <input
                  id="job-salary-min"
                  className="form-input"
                  type="number"
                  min={0}
                  value={form.salary_min}
                  onChange={e => setForm(f => ({ ...f, salary_min: e.target.value }))}
                  placeholder="e.g. 80000"
                />
              </div>

              <div className="form-field form-field-half">
                <label className="form-label" htmlFor="job-salary-max">
                  Salary max (USD)
                </label>
                <input
                  id="job-salary-max"
                  className="form-input"
                  type="number"
                  min={0}
                  value={form.salary_max}
                  onChange={e => setForm(f => ({ ...f, salary_max: e.target.value }))}
                  placeholder="e.g. 120000"
                />
              </div>
            </div>
            {errors.salary && (
              <span className="form-error" style={{ marginTop: '-8px' }}>
                {errors.salary}
              </span>
            )}

            <div className="form-field">
              <div className="form-questions-header">
                <span className="form-label">Pre-screening questions</span>
                <button
                  type="button"
                  className="form-add-question-btn"
                  onClick={addQuestion}
                >
                  + Add question
                </button>
              </div>
              {form.questions.length === 0 && (
                <p className="form-questions-empty">No questions yet.</p>
              )}
              {form.questions.map((q, i) => (
                <div key={i} className="form-question-row">
                  <input
                    className="form-input form-question-input"
                    type="text"
                    value={q.text}
                    onChange={e => updateQuestion(i, 'text', e.target.value)}
                    placeholder={`Question ${i + 1}`}
                  />
                  <label className="form-question-required">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={e => updateQuestion(i, 'required', e.target.checked)}
                    />
                    Required
                  </label>
                  <button
                    type="button"
                    className="form-question-remove"
                    onClick={() => removeQuestion(i)}
                    aria-label="Remove question"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="modal-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="modal-btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
