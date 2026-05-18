export const ROUTES = {
  HOME: '/',
  REGISTER: '/register',
  LOGIN: '/login',          // Phase 2
  PHONE: '/phone',
  VERIFY_PHONE: '/verify',  // Phase 2 — OTP
  JOBS: '/jobs',
  JOB_DETAILS: '/jobs/:id',
  PROFILE: '/profile',
  COMPANY_LOGIN: '/company/login',
  COMPANY_REGISTER: '/company/register',
  COMPANY_HOME: '/company/home',
} as const
