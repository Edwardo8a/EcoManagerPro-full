// =====================================================
// authContext.js - VERSIÓN HÍBRIDA FINAL
// Compatible con authService del compañero + Mock fallback
// =====================================================
import { createContext, useContext, useState, useEffect } from 'react'

// Importar servicio solo si existe (no falla si no está)
let authService
try {
  authService = require('../services/authService').authService
} catch (e) {
  console.warn('authService no encontrado, usando solo modo mock')
}

// ✅ CORRECCIÓN: Agregar "export" aquí
export const AuthContext = createContext(null)

// ══════════════════════════════════════════════════
// CONFIGURACIÓN
// ══════════════════════════════════════════════════

// ⚙️ Cambia esto a 'true' cuando tengas backend real funcionando
const USE_REAL_API = false

// ══════════════════════════════════════════════════
// DATOS MOCK (Solo se usan si USE_REAL_API = false)
// ══════════════════════════════════════════════════
const MOCK_USERS = {
  // Ciudadanos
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

  // Empresas
  'empresa@automotriz.com': {
    password: 'empresa123',
    role: 'empresa',
    name: 'Planta Automotriz Querétaro',
    id: 'EMP-001',
    email: 'empresa@automotriz.com',
    empresaData: {
      razonSocial: 'Planta Automotriz Querétaro SA de CV',
      rfc: 'PAQ890123ABC',
      giro: 'Manufactura Automotriz',
      direccion: 'Zona Industrial Norte #450',
      telefono: '442-123-4567',
      pm25: 110,
      pm10: 165,
      o3: 70,
      status: 'CRITICO',
      sensoresAsignados: ['SEN-002'],
      fechaRegistro: '2024-01-15',
    },
  },
  'textil@empresa.com': {
    password: 'textil123',
    role: 'empresa',
    name: 'Fábrica Textil Querétaro',
    id: 'EMP-004',
    email: 'textil@empresa.com',
    empresaData: {
      razonSocial: 'Textiles del Centro SA',
      rfc: 'TDC780923XYZ',
      giro: 'Manufactura Textil',
      direccion: 'Centro Industrial #220',
      telefono: '442-234-5678',
      pm25: 72,
      pm10: 105,
      o3: 48,
      status: 'ALTO',
      sensoresAsignados: ['SEN-012'],
      fechaRegistro: '2023-08-20',
    },
  },

  // Gobierno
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
// PROVIDER
// ══════════════════════════════════════════════════
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // ── Cargar usuario al montar ──
  useEffect(() => {
    if (USE_REAL_API && authService) {
      // Modo API: verificar token
      const token = localStorage.getItem('token')
      if (token) {
        loadUserFromAPI()
      } else {
        setLoading(false)
      }
    } else {
      // Modo Mock: verificar localStorage
      const storedUser = localStorage.getItem('ecomanager_user')
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser))
        } catch (e) {
          localStorage.removeItem('ecomanager_user')
        }
      }
      setLoading(false)
    }
  }, [])

  // ── Cargar usuario desde API (authService del compañero) ──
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

  // ══════════════════════════════════════════════════
  // LOGIN
  // ══════════════════════════════════════════════════
  const login = async (email, password) => {
    try {
      setError(null)

      if (USE_REAL_API && authService) {
        // ─── MODO API REAL (authService del compañero) ───
        const data = await authService.login({ email, password })
        
        // authService del compañero devuelve: { user, token }
        setUser(data.user)
        return data

      } else {
        // ─── MODO MOCK ───
        const mockUser = MOCK_USERS[email]

        if (!mockUser) {
          throw new Error('Usuario no encontrado')
        }

        if (mockUser.password !== password) {
          throw new Error('Contraseña incorrecta')
        }

        // Crear objeto sin password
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

  // ══════════════════════════════════════════════════
  // REGISTER
  // ══════════════════════════════════════════════════
  const register = async (userData) => {
    try {
      setError(null)

      if (USE_REAL_API && authService) {
        // ─── MODO API REAL (authService del compañero) ───
        const data = await authService.register(userData)
        
        // authService del compañero devuelve: { user, token }
        setUser(data.user)
        return data

      } else {
        // ─── MODO MOCK (solo ciudadanos) ───
        const { name, email, password, zone } = userData

        // Verificar que el email no exista
        if (MOCK_USERS[email]) {
          throw new Error('Este correo ya está registrado')
        }

        // Crear nuevo ciudadano
        const newUser = {
          role: 'ciudadano',
          name,
          email,
          zone,
          id: `CIU-${Date.now()}`,
          avatar: null,
        }

        // Guardar en MOCK_USERS (simular BD)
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

  // ══════════════════════════════════════════════════
  // LOGOUT
  // ══════════════════════════════════════════════════
  const logout = async () => {
    try {
      if (USE_REAL_API && authService) {
        // authService del compañero maneja la limpieza del token
        await authService.logout()
      } else {
        // Modo mock: solo limpiar localStorage
        localStorage.removeItem('ecomanager_user')
      }
    } catch (err) {
      console.error('Error al cerrar sesión:', err)
    } finally {
      setUser(null)
      setError(null)
    }
  }

  // ══════════════════════════════════════════════════
  // HELPERS DE ROLES
  // ══════════════════════════════════════════════════

  /**
   * Verifica si el usuario tiene un rol específico
   * @param {string} role - 'ciudadano' | 'empresa' | 'gobierno'
   * @returns {boolean}
   */
  const hasRole = (role) => {
    return user?.role === role
  }

  /**
   * Verifica si el usuario tiene alguno de los roles proporcionados
   * @param {string[]} roles - Array de roles permitidos
   * @returns {boolean}
   */
  const hasAnyRole = (roles) => {
    return roles.includes(user?.role)
  }

  /**
   * Obtiene el dashboard correspondiente según el rol del usuario
   * @returns {string} Ruta del dashboard
   */
  const getDashboardRoute = () => {
    if (!user) return '/login'

    const dashboardMap = {
      ciudadano: '/dashboard/ciudadano',
      empresa: '/dashboard/empresa',
      gobierno: '/dashboard/gobierno',
    }

    return dashboardMap[user.role] || '/dashboard'
  }

  // ══════════════════════════════════════════════════
  // CONTEXT VALUE
  // ══════════════════════════════════════════════════
  const value = {
    // Estado
    user,
    loading,
    error,
    isAuthenticated: !!user,

    // Métodos principales
    login,
    register,
    logout,

    // Helpers de roles
    hasRole,
    hasAnyRole,
    getDashboardRoute,

    // Información del modo
    isUsingMockData: !USE_REAL_API,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ══════════════════════════════════════════════════
// HOOK
// ══════════════════════════════════════════════════
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }
  return context
}

// ══════════════════════════════════════════════════
// CONSTANTES EXPORTADAS
// ══════════════════════════════════════════════════
export const ROLES = {
  CIUDADANO: 'ciudadano',
  EMPRESA: 'empresa',
  GOBIERNO: 'gobierno',
}

export const ROLE_LABELS = {
  ciudadano: 'Ciudadano',
  empresa: 'Empresa',
  gobierno: 'Gobierno',
}

export const ROLE_COLORS = {
  ciudadano: 'bg-blue-100 text-blue-700',
  empresa: 'bg-purple-100 text-purple-700',
  gobierno: 'bg-green-100 text-green-700',
}

export const ROLE_DESCRIPTIONS = {
  ciudadano: 'Acceso a reportes personales y consulta de datos ambientales públicos',
  empresa: 'Acceso a métricas propias, reportes regulatorios y quejas ciudadanas',
  gobierno: 'Acceso completo: administración de empresas, todos los reportes y métricas consolidadas',
}

// ══════════════════════════════════════════════════
// EXPORTAR USUARIOS MOCK (solo para desarrollo/testing)
// ══════════════════════════════════════════════════
export { MOCK_USERS }