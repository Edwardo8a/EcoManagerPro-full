// =====================================================
// App.jsx - VERSIÓN CON REDIRECCIONES INTELIGENTES
// Redirige automáticamente según el rol del usuario
// =====================================================
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// ── Páginas Públicas ──
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// ── Páginas Compartidas ──
import DashboardPage from './pages/DashboardPage'
import SearchPage from './pages/SearchPage'

// ── Dashboards por Rol ──
import CiudadanoDashboard from './pages/CiudadanoDashboard'
import EmpresaDashboard from './pages/EmpresaDashboard'
import GobiernoDashboard from './pages/GobiernoDashboard'

// ── Páginas de Gobierno ──
import AdminEmpresas from './pages/AdminEmpresas'
import AdminUsuarios from './pages/AdminUsuarios'

// ── Página de Denuncias ──
import DenunciaPage from './pages/DenunciaPage'

// ── Chatbot ──
import ChatbotWidget from './components/ChatbotWidget'

// ══════════════════════════════════════════════════
// Componente de Redirección Inteligente
// Redirige "/dashboard" al dashboard correcto según rol
// ══════════════════════════════════════════════════
function SmartDashboardRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Redirigir según rol
  const dashboardMap = {
    ciudadano: '/dashboard/ciudadano',
    empresa: '/dashboard/empresa',
    gobierno: '/dashboard/gobierno',
  }

  return <Navigate to={dashboardMap[user.role] || '/dashboard/ciudadano'} replace />
}

// ══════════════════════════════════════════════════
// COMPONENTE PRINCIPAL
// ══════════════════════════════════════════════════
function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <>
    <Routes>
      
      {/* ══════════════════════════════════════════ */}
      {/* RUTAS PÚBLICAS                             */}
      {/* ══════════════════════════════════════════ */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/denuncias" element={<DenunciaPage />} />

      {/* ══════════════════════════════════════════ */}
      {/* REDIRECCIÓN INTELIGENTE                    */}
      {/* /dashboard redirige al dashboard correcto  */}
      {/* ══════════════════════════════════════════ */}
      <Route path="/dashboard" element={<SmartDashboardRedirect />} />

      {/* ══════════════════════════════════════════ */}
      {/* RUTAS PROTEGIDAS - CIUDADANO               */}
      {/* ══════════════════════════════════════════ */}
      <Route element={<ProtectedRoute allowedRoles={['ciudadano']} />}>
        <Route path="/dashboard/ciudadano" element={<CiudadanoDashboard />} />
        <Route path="/mis-denuncias" element={<DenunciaPage />} />
      </Route>

      {/* ══════════════════════════════════════════ */}
      {/* RUTAS PROTEGIDAS - EMPRESA                 */}
      {/* ══════════════════════════════════════════ */}
      <Route element={<ProtectedRoute allowedRoles={['empresa']} />}>
        <Route path="/dashboard/empresa" element={<EmpresaDashboard />} />
      </Route>

      {/* ══════════════════════════════════════════ */}
      {/* RUTAS PROTEGIDAS - GOBIERNO                */}
      {/* ══════════════════════════════════════════ */}
      <Route element={<ProtectedRoute allowedRoles={['gobierno']} />}>
        <Route path="/dashboard/gobierno" element={<GobiernoDashboard />} />
        <Route path="/admin/empresas" element={<AdminEmpresas />} />
        <Route path="/admin/usuarios" element={<AdminUsuarios />} />
        <Route path="/admin/denuncias" element={<DenunciaPage />} />
      </Route>

      {/* ══════════════════════════════════════════ */}
      {/* RUTAS COMPARTIDAS                          */}
      {/* ══════════════════════════════════════════ */}
      <Route element={<ProtectedRoute allowedRoles={['ciudadano', 'empresa', 'gobierno']} />}>
        <Route path="/mapa" element={<DashboardPage />} />
        <Route path="/search" element={<SearchPage />} />
      </Route>

      {/* ══════════════════════════════════════════ */}
      {/* CATCH-ALL (404)                            */}
      {/* ══════════════════════════════════════════ */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>

    {/* Chatbot flotante — visible en todas las rutas autenticadas */}
    {isAuthenticated && <ChatbotWidget />}
    </>
  )
}

// ══════════════════════════════════════════════════
// APP WRAPPER
// ══════════════════════════════════════════════════
function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  )
}

export default App