// =====================================================
// ProtectedRoute.jsx - Rutas Protegidas por Rol
// Bloquea acceso a usuarios no autenticados o sin permiso
// =====================================================
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth()

  // Mostrar spinner mientras carga la sesión
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500 font-semibold">Verificando sesión...</p>
        </div>
      </div>
    )
  }

  // Si no está autenticado, redirigir a login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Si tiene restricción de roles y el usuario no tiene permiso
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // Redirigir a su dashboard correspondiente
    const dashboardMap = {
      ciudadano: '/dashboard/ciudadano',
      empresa: '/dashboard/empresa',
      gobierno: '/dashboard/gobierno',
    }

    return <Navigate to={dashboardMap[user.role] || '/'} replace />
  }

  // Usuario autenticado y con permiso: renderizar ruta
  return <Outlet />
}