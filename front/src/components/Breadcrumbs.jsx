// =====================================================
// Breadcrumbs.jsx - Componente de Migas de Pan
// =====================================================
import { Link } from 'react-router-dom'
import useBreadcrumbs from 'use-react-router-breadcrumbs'
import { ChevronRight, Home } from 'lucide-react'

// Configuración de rutas con nombres personalizados
const routes = [
  { path: '/', breadcrumb: 'Inicio' },
  { path: '/dashboard', breadcrumb: 'Dashboard' },
  { path: '/dashboard/ciudadano', breadcrumb: 'Ciudadano' },
  { path: '/dashboard/empresa', breadcrumb: 'Empresa' },
  { path: '/dashboard/gobierno', breadcrumb: 'Gobierno' },
  { path: '/admin', breadcrumb: 'Administración' },
  { path: '/admin/empresas', breadcrumb: 'Empresas' },
  { path: '/admin/denuncias', breadcrumb: 'Denuncias' },
  { path: '/admin/usuarios', breadcrumb: 'Usuarios' },
  { path: '/search', breadcrumb: 'Búsqueda' },
  { path: '/mapa', breadcrumb: 'Mapa' },
  { path: '/mis-denuncias', breadcrumb: 'Mis Denuncias' },
  { path: '/login', breadcrumb: 'Iniciar Sesión' },
  { path: '/register', breadcrumb: 'Registrarse' },
]

export default function Breadcrumbs() {
  const breadcrumbs = useBreadcrumbs(routes)

  // No mostrar breadcrumbs en la página de inicio o login
  if (breadcrumbs.length <= 1 || breadcrumbs[breadcrumbs.length - 1].match.pathname === '/login') {
    return null
  }

  return (
    <nav className="flex items-center space-x-2 text-sm" aria-label="Breadcrumb">
      {breadcrumbs.map(({ match, breadcrumb }, index) => {
        const isLast = index === breadcrumbs.length - 1
        const isFirst = index === 0

        return (
          <div key={match.pathname} className="flex items-center">
            {/* Separador (excepto primero) */}
            {!isFirst && (
              <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
            )}

            {/* Link o texto */}
            {isLast ? (
              // Último elemento (página actual) - no es link
              <span className="font-semibold text-gray-900 flex items-center gap-1">
                {isFirst && <Home className="w-4 h-4" />}
                {breadcrumb}
              </span>
            ) : (
              // Elementos anteriores - son links
              <Link
                to={match.pathname}
                className="text-gray-500 hover:text-primary transition-colors flex items-center gap-1"
              >
                {isFirst && <Home className="w-4 h-4" />}
                {breadcrumb}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}