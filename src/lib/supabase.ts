import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? 'https://ndncuebdfsocwdqudyve.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kbmN1ZWJkZnNvY3dkcXVkeXZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5ODczNzksImV4cCI6MjA5NDU2MzM3OX0.zoSrGS5OouDduxcyzwjDul9slRZ9f_HM6QBi-eXDpzs'

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  console.warn(
    '[Sophia] Supabase credentials not found. ' +
    'Create a .env.local file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
