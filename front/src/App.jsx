// =====================================================
// App.jsx - VERSIÓN CON REDIRECCIONES INTELIGENTES
// =====================================================
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/authContext'
import ProtectedRoute from './components/ProtectedRoute'
import { PublicRoute } from './components/PublicRoute'
import SessionGuard from './components/SessionGuard'

// ── Páginas Públicas ──
import LandingPage    from './pages/LandingPage'
import LoginPage      from './pages/LoginPage'
import RegisterPage   from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

// ── Páginas Compartidas ──
import DashboardPage  from './pages/DashboardPage'
import SearchPage     from './pages/SearchPage'

// ── Dashboards por Rol ──
import CiudadanoDashboard from './pages/CiudadanoDashboard'
import EmpresaDashboard   from './pages/EmpresaDashboard'
import GobiernoDashboard  from './pages/GobiernoDashboard'

// ── Páginas de Gobierno ──
import AdminEmpresas  from './pages/AdminEmpresas'
import AdminUsuarios  from './pages/AdminUsuarios'
import GobiernoDenuncias from './pages/GobiernoDenuncias'

// ── Denuncia ──
import DenunciaPage   from './pages/DenunciaPage'

// ── Chatbot ──
import ChatbotWidget  from './components/ChatbotWidget'

// ══════════════════════════════════════════════════
// Mapa de roles → dashboard (centralizado)
// ══════════════════════════════════════════════════
const DASHBOARD_MAP = {
  ciudadano: '/dashboard/ciudadano',
  empresa:   '/dashboard/empresa',
  gobierno:  '/dashboard/gobierno',
  admin:     '/dashboard/gobierno',
}

// ══════════════════════════════════════════════════
// Spinner reutilizable
// ══════════════════════════════════════════════════
function FullPageSpinner({ label = 'Cargando...' }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="spinner mx-auto mb-4" />
        <p className="text-gray-500">{label}</p>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════
// Redirección inteligente /dashboard → dashboard del rol
// ══════════════════════════════════════════════════
function SmartDashboardRedirect() {
  const { user, loading } = useAuth()

  if (loading) return <FullPageSpinner label="Cargando sesión..." />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={DASHBOARD_MAP[user.role] || '/dashboard/ciudadano'} replace />
}

// ══════════════════════════════════════════════════
// Rutas
// ══════════════════════════════════════════════
function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <>
      <Routes>

        {/* ── PÚBLICA SIEMPRE (sin protección de sesión) ── */}
        <Route path="/"          element={<LandingPage />} />
        <Route path="/denuncias" element={<DenunciaPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* ── SOLO SI NO ESTÁS AUTENTICADO ── */}
        <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

        {/* ── REDIRECCIÓN INTELIGENTE ── */}
        <Route path="/dashboard" element={<SmartDashboardRedirect />} />

        {/* ── CIUDADANO (con protección de inactividad) ── */}
        <Route element={<ProtectedRoute allowedRoles={['ciudadano']} />}>
          <Route path="/dashboard/ciudadano" element={
            <SessionGuard><CiudadanoDashboard /></SessionGuard>
          } />
          <Route path="/mis-denuncias" element={
            <SessionGuard><DenunciaPage /></SessionGuard>
          } />
        </Route>

        {/* ── EMPRESA (con protección de inactividad) ── */}
        <Route element={<ProtectedRoute allowedRoles={['empresa']} />}>
          <Route path="/dashboard/empresa" element={
            <SessionGuard><EmpresaDashboard /></SessionGuard>
          } />
        </Route>

        {/* ── GOBIERNO + ADMIN (con protección de inactividad) ── */}
        <Route element={<ProtectedRoute allowedRoles={['gobierno', 'admin']} />}>
          <Route path="/dashboard/gobierno" element={
            <SessionGuard><GobiernoDashboard /></SessionGuard>
          } />
          <Route path="/admin/empresas" element={
            <SessionGuard><AdminEmpresas /></SessionGuard>
          } />
          <Route path="/admin/usuarios" element={
            <SessionGuard><AdminUsuarios /></SessionGuard>
          } />
          <Route path="/admin/denuncias" element={
            <SessionGuard><GobiernoDenuncias /></SessionGuard>
          } />
          <Route path="/gobierno/denuncias" element={
            <SessionGuard><GobiernoDenuncias /></SessionGuard>
          } />
        </Route>

        {/* ── COMPARTIDAS (todos los roles autenticados con protección de inactividad) ── */}
        <Route element={<ProtectedRoute allowedRoles={['ciudadano', 'empresa', 'gobierno', 'admin']} />}>
          <Route path="/mapa" element={
            <SessionGuard><DashboardPage /></SessionGuard>
          } />
          <Route path="/search" element={
            <SessionGuard><SearchPage /></SessionGuard>
          } />
        </Route>

        {/* ── 404 ── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

      {isAuthenticated && <ChatbotWidget />}
    </>
  )
}

// ══════════════════════════════════════════════════
// APP WRAPPER
// ══════════════════════════════════════════════════
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  )
}