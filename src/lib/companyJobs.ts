import { supabase } from './supabase'

export const COMPANY_ID = '98ebf6a3-b379-4b64-b9ef-6d940476f003'

export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship'

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
}

export const EMPLOYMENT_TYPE_OPTIONS: { value: EmploymentType; label: string }[] = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
]

export interface JobQuestion {
  text: string
  required: boolean
}

export interface Job {
  id: string
  company_id: string
  title: string
  description: string | null
  location: string | null
  employment_type: EmploymentType | null
  salary_min: number | null
  salary_max: number | null
  status: 'open' | 'closed' | 'draft'
  questions: JobQuestion[]
  created_at: string
  updated_at: string
}

export interface JobPayload {
  title: string
  description: string
  location: string | null
  employment_type: EmploymentType | null
  salary_min: number | null
  salary_max: number | null
  questions: JobQuestion[]
}

export async function fetchCompanyJobs(companyId: string): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as Job[]
}

export async function createJob(payload: JobPayload, companyId: string): Promise<void> {
  const { error } = await supabase
    .from('jobs')
    .insert({ ...payload, company_id: companyId })

  if (error) throw error
}

export async function updateJob(id: string, payload: Partial<JobPayload>): Promise<void> {
  const { error } = await supabase
    .from('jobs')
    .update(payload)
    .eq('id', id)

  if (error) throw error
}

export function formatSalaryRange(min: number | null, max: number | null): string {
  if (!min && !max) return ''
  const fmt = (n: number) => '$' + n.toLocaleString('en-US')
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  if (min) return `From ${fmt(min)}`
  return `Up to ${fmt(max!)}`
}

export function truncateDescription(text: string | null, maxLen = 120): string {
  if (!text) return ''
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen).trimEnd() + '…'
}

export function getQuestionCount(questions: JobQuestion[] | null): number {
  return (questions ?? []).length
}

export function normalizeQuestions(rows: JobQuestion[]): JobQuestion[] {
  return rows
    .filter(q => q.text.trim().length > 0)
    .slice(0, 20)
    .map(q => ({ text: q.text.trim(), required: q.required }))
}
