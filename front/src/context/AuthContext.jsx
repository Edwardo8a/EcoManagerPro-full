// =====================================================
// authContext.jsx - VERSIÓN HÍBRIDA FINAL
// Compatible con authService + Mock fallback
// =====================================================
import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/authService'

export const AuthContext = createContext(null)

// ══════════════════════════════════════════════════
// CONFIGURACIÓN
// ══════════════════════════════════════════════════

// ⚙️ Cambia a false para usar datos mock sin backend
export const USE_REAL_API = true

// ══════════════════════════════════════════════════
// DATOS MOCK (Solo se usan si USE_REAL_API = false)
// ══════════════════════════════════════════════════
const MOCK_USERS = {
  'ciudadano@test.com': {
    password: 'ciudadano123',
    role: 'ciudadano',
    name: 'Juan Pérez García',
    id: 'CIU-001',
    email: 'ciudadano@test.com',
    zone: 'Centro',
    avatar: null,
  },
  'maria@gmail.com': {
    password: 'maria123',
    role: 'ciudadano',
    name: 'María López',
    id: 'CIU-002',
    email: 'maria@gmail.com',
    zone: 'Zona Norte',
    avatar: null,
  },
  'empresa@automotriz.com': {
    password: 'empresa123',
    role: 'empresa',
    name: 'Planta Automotriz Querétaro',
    id: 'EMP-001',
    email: 'empresa@automotriz.com',
  },
  'gobierno@sjr.gob.mx': {
    password: 'gobierno123',
    role: 'gobierno',
    name: 'Secretaría de Medio Ambiente',
    id: 'GOB-001',
    email: 'gobierno@sjr.gob.mx',
    departamento: 'Dirección de Calidad del Aire',
    cargo: 'Director General',
  },
  'inspector@sjr.gob.mx': {
    password: 'inspector123',
    role: 'gobierno',
    name: 'Carlos Ramírez (Inspector)',
    id: 'GOB-002',
    email: 'inspector@sjr.gob.mx',
    departamento: 'Inspección y Vigilancia',
    cargo: 'Inspector Ambiental',
  },
}

// ══════════════════════════════════════════════════
// DASHBOARD MAP — sincronizado con App.jsx
// ══════════════════════════════════════════════════
const DASHBOARD_MAP = {
  ciudadano: '/dashboard/ciudadano',
  empresa:   '/dashboard/empresa',
  gobierno:  '/dashboard/gobierno',
  admin:     '/dashboard/gobierno',
}

// ══════════════════════════════════════════════════
// PROVIDER
// ══════════════════════════════════════════════════
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    if (USE_REAL_API) {
      const token = localStorage.getItem('token')
      if (token) {
        loadUserFromAPI()
      } else {
        setLoading(false)
      }
    } else {
      const storedUser = localStorage.getItem('ecomanager_user')
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)) }
        catch { localStorage.removeItem('ecomanager_user') }
      }
      setLoading(false)
    }
  }, [])

  const loadUserFromAPI = async () => {
    try {
      const userData = await authService.getCurrentUser()
      setUser(userData)
    } catch (err) {
      console.error('Error al cargar usuario:', err)
      localStorage.removeItem('token')
      setError(err.message || 'Sesión expirada')
    } finally {
      setLoading(false)
    }
  }

  // ══ LOGIN ══
  const login = async (email, password) => {
    try {
      setError(null)
      if (USE_REAL_API) {
        const data = await authService.login({ email, password })
        setUser(data.user)
        return data
      } else {
        const mockUser = MOCK_USERS[email]
        if (!mockUser)                  throw new Error('Usuario no encontrado')
        if (mockUser.password !== password) throw new Error('Contraseña incorrecta')
        const { password: _, ...userData } = mockUser
        setUser(userData)
        localStorage.setItem('ecomanager_user', JSON.stringify(userData))
        return { user: userData, token: 'mock-token-' + Date.now() }
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión')
      throw err
    }
  }

  // ══ REGISTER ══
  const register = async (userData) => {
    try {
      setError(null)
      if (USE_REAL_API) {
        const data = await authService.register(userData)
        setUser(data.user)
        return data
      } else {
        const { name, email, password, zone } = userData
        if (MOCK_USERS[email]) throw new Error('Este correo ya está registrado')
        const newUser = { role: 'ciudadano', name, email, zone, id: `CIU-${Date.now()}`, avatar: null }
        MOCK_USERS[email] = { ...newUser, password }
        setUser(newUser)
        localStorage.setItem('ecomanager_user', JSON.stringify(newUser))
        return { user: newUser, token: 'mock-token-' + Date.now() }
      }
    } catch (err) {
      setError(err.message || 'Error al registrarse')
      throw err
    }
  }

  // ══ LOGOUT ══
  const logout = async () => {
    try {
      if (USE_REAL_API) {
        await authService.logout()
      } else {
        localStorage.removeItem('ecomanager_user')
      }
    } catch (err) {
      console.error('Error al cerrar sesión:', err)
    } finally {
      setUser(null)
      setError(null)
    }
  }

  // ══ HELPERS DE ROLES ══
  const hasRole     = (role)  => user?.role === role
  const hasAnyRole  = (roles) => roles.includes(user?.role)
  const getDashboardRoute = () => {
    if (!user) return '/login'
    return DASHBOARD_MAP[user.role] || '/dashboard'
  }

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    hasRole,
    hasAnyRole,
    getDashboardRoute,
    isUsingMockData: !USE_REAL_API,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ══════════════════════════════════════════════════
// HOOK
// ══════════════════════════════════════════════════
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}

// ══════════════════════════════════════════════════
// CONSTANTES EXPORTADAS
// ══════════════════════════════════════════════════
export const ROLES = {
  CIUDADANO: 'ciudadano',
  EMPRESA:   'empresa',
  GOBIERNO:  'gobierno',
  ADMIN:     'admin',
}

export const ROLE_LABELS = {
  ciudadano: 'Ciudadano',
  empresa:   'Empresa',
  gobierno:  'Gobierno',
  admin:     'Administrador',
}

export const ROLE_COLORS = {
  ciudadano: 'bg-blue-100 text-blue-700',
  empresa:   'bg-purple-100 text-purple-700',
  gobierno:  'bg-green-100 text-green-700',
  admin:     'bg-red-100 text-red-700',
}

export const ROLE_DESCRIPTIONS = {
  ciudadano: 'Acceso a reportes personales y consulta de datos ambientales públicos',
  empresa:   'Acceso a métricas propias, reportes regulatorios y quejas ciudadanas',
  gobierno:  'Acceso completo: administración de empresas, todos los reportes y métricas consolidadas',
  admin:     'Acceso total al sistema',
}

export { MOCK_USERS }