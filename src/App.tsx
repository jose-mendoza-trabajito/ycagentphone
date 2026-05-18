import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { ROUTES } from './lib/routes'
import LandingPage from './pages/public/LandingPage'
import RegisterPage from './pages/auth/RegisterPage'
import LoginPage from './pages/auth/LoginPage'
import PhonePage from './pages/auth/PhonePage'
import JobsPage from './pages/candidate/JobsPage'
import JobDetailsPage from './pages/candidate/JobDetailsPage'
import ProfilePage from './pages/candidate/ProfilePage'
import CompanyLoginPage from './pages/auth-company/CompanyLoginPage'
import CompanyRegisterPage from './pages/auth-company/CompanyRegisterPage'
import CompanyHomePage from './pages/company/CompanyHomePage'

// ── App with routing ──────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<LandingPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.PHONE} element={<PhonePage />} />
        <Route path={ROUTES.JOBS} element={<JobsPage />} />
        <Route path={ROUTES.JOB_DETAILS} element={<JobDetailsPage />} />
        <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
        <Route path={ROUTES.COMPANY_LOGIN} element={<CompanyLoginPage />} />
        <Route path={ROUTES.COMPANY_REGISTER} element={<CompanyRegisterPage />} />
        <Route path={ROUTES.COMPANY_HOME} element={<CompanyHomePage />} />
        {/* Catch-all → redirect to register */}
        <Route path="*" element={<Navigate to={ROUTES.REGISTER} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
