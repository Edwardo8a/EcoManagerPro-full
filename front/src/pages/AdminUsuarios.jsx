// =====================================================
// AdminUsuarios.jsx - Panel CRUD de Usuarios
// Solo para rol: gobierno — Crear, Editar, Activar/Desactivar, Eliminar
// =====================================================
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Header from '../components/sections/Header'
import Modal from '../components/Modal'

// ── IMPORTS LUCIDE ──
import {
  Users,
  UserPlus,
  Search,
  Pencil,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  User,
  Factory,
  Landmark,
  UserCheck,
  UserX,
} from 'lucide-react'

// ── DATOS MOCK ──
const USUARIOS_MOCK = [
  {
    id: 'USR-001',
    nombre: 'María González López',
    email: 'maria.gonzalez@gmail.com',
    rol: 'ciudadano',
    zona: 'Centro',
    rfc: '',
    activo: true,
    fechaRegistro: '2025-01-10',
  },
  {
    id: 'USR-002',
    nombre: 'Carlos Reyes Martínez',
    email: 'carlos.reyes@hotmail.com',
    rol: 'ciudadano',
    zona: 'Norte',
    rfc: '',
    activo: true,
    fechaRegistro: '2025-02-14',
  },
  {
    id: 'USR-003',
    nombre: 'Planta Automotriz Querétaro SA',
    email: 'contacto@automotriz.com',
    rol: 'empresa',
    zona: '',
    rfc: 'PAQ890123ABC',
    activo: true,
    fechaRegistro: '2024-01-15',
  },
  {
    id: 'USR-004',
    nombre: 'Cementera San Juan SA',
    email: 'admin@cementera.com',
    rol: 'empresa',
    zona: '',
    rfc: 'CSJ780923XYZ',
    activo: false,
    fechaRegistro: '2023-11-20',
  },
  {
    id: 'USR-005',
    nombre: 'Ing. Roberto Vásquez',
    email: 'gobierno@sjr.gob.mx',
    rol: 'gobierno',
    zona: '',
    rfc: '',
    activo: true,
    fechaRegistro: '2023-06-01',
  },
  {
    id: 'USR-006',
    nombre: 'Ana Lucía Pérez Torres',
    email: 'ana.perez@outlook.com',
    rol: 'ciudadano',
    zona: 'Sur',
    rfc: '',
    activo: false,
    fechaRegistro: '2025-03-22',
  },
]

// RFC mexicano: 3–4 letras (incluye Ñ y &) + 6 dígitos + 3 alfanuméricos
const RFC_REGEX = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/i

// Configuración de rol: badge y icono
const ROL_CONFIG = {
  ciudadano: {
    label: 'Ciudadano',
    badge: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: <User className="w-3 h-3" aria-hidden="true" />,
  },
  empresa: {
    label: 'Empresa',
    badge: 'bg-purple-100 text-purple-700 border-purple-200',
    icon: <Factory className="w-3 h-3" aria-hidden="true" />,
  },
  gobierno: {
    label: 'Gobierno',
    badge: 'bg-green-100 text-green-700 border-green-200',
    icon: <Landmark className="w-3 h-3" aria-hidden="true" />,
  },
}

// ── COMPONENTES AUXILIARES ──

const UsuarioRow = ({ usuario, onView, onEdit, onToggleStatus, onDelete }) => {
  const rol = ROL_CONFIG[usuario.rol]

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <td className="px-4 py-3">
        <p className="font-semibold text-dark text-sm">{usuario.nombre}</p>
        <p className="text-xs text-gray-400">{usuario.email}</p>
      </td>

      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full border ${rol.badge}`}>
          {rol.icon} {rol.label}
        </span>
      </td>

      <td className="px-4 py-3">
        {usuario.rfc
          ? <span className="font-mono text-xs text-gray-700">{usuario.rfc}</span>
          : <span className="text-gray-300 text-sm">—</span>
        }
      </td>

      <td className="px-4 py-3 text-sm text-gray-600">
        {usuario.zona || <span className="text-gray-300">—</span>}
      </td>

      <td className="px-4 py-3 text-center">
        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${
          usuario.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {usuario.activo
            ? <><UserCheck className="w-3 h-3" aria-hidden="true" /> Activo</>
            : <><UserX className="w-3 h-3" aria-hidden="true" /> Inactivo</>
          }
        </span>
      </td>

      <td className="px-4 py-3">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => onView(usuario)}
            aria-label={`Ver detalle de ${usuario.nombre}`}
            className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded font-semibold transition-colors"
          >
            Ver
          </button>
          <button
            onClick={() => onEdit(usuario)}
            aria-label={`Editar ${usuario.nombre}`}
            className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1 rounded font-semibold transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onToggleStatus(usuario)}
            aria-label={`${usuario.activo ? 'Desactivar' : 'Activar'} ${usuario.nombre}`}
            className={`text-xs px-3 py-1 rounded font-semibold transition-colors ${
              usuario.activo
                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            {usuario.activo ? 'Desactivar' : 'Activar'}
          </button>
          <button
            onClick={() => onDelete(usuario)}
            aria-label={`Eliminar ${usuario.nombre}`}
            className="text-xs bg-red-100 text-red-700 hover:bg-red-200 px-3 py-1 rounded font-semibold transition-colors"
          >
            Eliminar
          </button>
        </div>
      </td>
    </motion.tr>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function AdminUsuarios() {
  useAuth() // Verifica sesión activa; el ProtectedRoute ya garantiza rol gobierno

  const [usuarios, setUsuarios] = useState(USUARIOS_MOCK)

  // Modales
  const [showFormModal, setShowFormModal] = useState(false)
  const [editingUsuario, setEditingUsuario] = useState(null)
  const [viewingUsuario, setViewingUsuario] = useState(null)
  const [confirmModal, setConfirmModal] = useState({ open: false, danger: false, message: '', action: null })
  const [feedbackModal, setFeedbackModal] = useState({ open: false, message: '' })

  // Filtros
  const [filterRol, setFilterRol] = useState('todos')
  const [filterStatus, setFilterStatus] = useState('todos')
  const [searchQuery, setSearchQuery] = useState('')

  // Estado del formulario
  const FORM_EMPTY = { nombre: '', email: '', password: '', rol: 'ciudadano', zona: '', rfc: '' }
  const [form, setForm] = useState(FORM_EMPTY)
  const [formErrors, setFormErrors] = useState({})

  // ── Handlers ──

  const handleCreate = () => {
    setEditingUsuario(null)
    setForm(FORM_EMPTY)
    setFormErrors({})
    setShowFormModal(true)
  }

  const handleEdit = (usuario) => {
    setEditingUsuario(usuario)
    setForm({
      nombre: usuario.nombre,
      email: usuario.email,
      password: '',
      rol: usuario.rol,
      zona: usuario.zona || '',
      rfc: usuario.rfc || '',
    })
    setFormErrors({})
    setShowFormModal(true)
  }

  const validateForm = () => {
    const errors = {}

    if (!form.nombre.trim()) {
      errors.nombre = 'El nombre es requerido'
    }

    if (!form.email.trim()) {
      errors.email = 'El email es requerido'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Formato de email inválido'
    } else {
      const duplicate = usuarios.find(
        u => u.email.toLowerCase() === form.email.toLowerCase() && u.id !== editingUsuario?.id
      )
      if (duplicate) errors.email = 'Este email ya está registrado'
    }

    if (!editingUsuario && !form.password) {
      errors.password = 'La contraseña es requerida'
    }

    if (form.rol === 'empresa') {
      if (!form.rfc) {
        errors.rfc = 'El RFC es requerido para empresas'
      } else if (!RFC_REGEX.test(form.rfc)) {
        errors.rfc = 'Formato inválido (ej: ABC123456XY1)'
      }
    }

    return errors
  }

  const handleSave = (e) => {
    e.preventDefault()
    const errors = validateForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    if (editingUsuario) {
      setUsuarios(prev => prev.map(u =>
        u.id === editingUsuario.id
          ? { ...u, nombre: form.nombre, email: form.email, rol: form.rol, zona: form.zona, rfc: form.rfc }
          : u
      ))
      setFeedbackModal({ open: true, message: `Usuario "${form.nombre}" actualizado exitosamente.` })
    } else {
      const nuevo = {
        id: `USR-${String(usuarios.length + 1).padStart(3, '0')}`,
        nombre: form.nombre,
        email: form.email,
        rol: form.rol,
        zona: form.rol === 'ciudadano' ? form.zona : '',
        rfc: form.rol === 'empresa' ? form.rfc.toUpperCase() : '',
        activo: true,
        fechaRegistro: new Date().toISOString().split('T')[0],
      }
      setUsuarios(prev => [nuevo, ...prev])
      setFeedbackModal({ open: true, message: `Usuario "${form.nombre}" creado exitosamente.` })
    }
    setShowFormModal(false)
  }

  const handleToggleStatus = (usuario) => {
    const accion = usuario.activo ? 'desactivar' : 'activar'
    setConfirmModal({
      open: true,
      danger: false,
      message: `¿Confirmar ${accion} al usuario "${usuario.nombre}"?`,
      action: () => {
        setUsuarios(prev => prev.map(u =>
          u.id === usuario.id ? { ...u, activo: !u.activo } : u
        ))
        setFeedbackModal({
          open: true,
          message: `Usuario ${usuario.activo ? 'desactivado' : 'activado'} correctamente.`,
        })
      },
    })
  }

  const handleDelete = (usuario) => {
    setConfirmModal({
      open: true,
      danger: true,
      message: `¿Eliminar permanentemente a "${usuario.nombre}"? Esta acción no se puede deshacer.`,
      action: () => {
        setUsuarios(prev => prev.filter(u => u.id !== usuario.id))
        setFeedbackModal({ open: true, message: `Usuario "${usuario.nombre}" eliminado del sistema.` })
      },
    })
  }

  // ── Pipeline de filtros ──
  const filteredUsuarios = usuarios
    .filter(u => filterRol === 'todos' || u.rol === filterRol)
    .filter(u => {
      if (filterStatus === 'activos') return u.activo
      if (filterStatus === 'inactivos') return !u.activo
      return true
    })
    .filter(u =>
      u.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    )

  // ── Render ──
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-8">

          {/* Encabezado */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-dark mb-1 flex items-center gap-3">
                <Users className="w-8 h-8 text-primary" aria-hidden="true" />
                Administración de Usuarios
              </h1>
              <p className="text-gray-500">
                Gestión de cuentas del sistema — ciudadanos, empresas y gobierno
              </p>
            </div>
            <button
              onClick={handleCreate}
              className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-brand-sm flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              Nuevo Usuario
            </button>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-xl p-6 shadow-brand-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">

              {/* Búsqueda */}
              <div className="md:col-span-2">
                <label htmlFor="search-usuarios" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <Search className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  Buscar
                </label>
                <input
                  id="search-usuarios"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nombre o email..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
                />
              </div>

              {/* Filtro Rol */}
              <div>
                <label htmlFor="filter-rol" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <SlidersHorizontal className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  Rol
                </label>
                <select
                  id="filter-rol"
                  value={filterRol}
                  onChange={(e) => setFilterRol(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
                >
                  <option value="todos">Todos</option>
                  <option value="ciudadano">Ciudadano</option>
                  <option value="empresa">Empresa</option>
                  <option value="gobierno">Gobierno</option>
                </select>
              </div>

              {/* Filtro Estatus */}
              <div>
                <label htmlFor="filter-status" className="block text-sm font-semibold text-gray-700 mb-2">
                  Estatus
                </label>
                <select
                  id="filter-status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
                >
                  <option value="todos">Todos</option>
                  <option value="activos">Activos</option>
                  <option value="inactivos">Inactivos</option>
                </select>
              </div>

              {/* Contador */}
              <div className="flex items-end">
                <div className="text-center w-full">
                  <div className="text-3xl font-extrabold text-primary">{filteredUsuarios.length}</div>
                  <p className="text-xs text-gray-500 font-semibold">Usuarios encontrados</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="bg-white rounded-xl shadow-brand-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Nombre / Email</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Rol</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">RFC</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Zona</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estatus</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredUsuarios.map(usuario => (
                      <UsuarioRow
                        key={usuario.id}
                        usuario={usuario}
                        onView={setViewingUsuario}
                        onEdit={handleEdit}
                        onToggleStatus={handleToggleStatus}
                        onDelete={handleDelete}
                      />
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>

              {filteredUsuarios.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
                  <p className="text-gray-500">No se encontraron usuarios</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* ── Modal Crear / Editar ── */}
      <Modal
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={
          <span className="flex items-center gap-2">
            {editingUsuario
              ? <><Pencil className="w-5 h-5 text-primary" aria-hidden="true" /> Editar Usuario</>
              : <><UserPlus className="w-5 h-5 text-primary" aria-hidden="true" /> Nuevo Usuario</>
            }
          </span>
        }
        size="max-w-2xl"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">

            {/* Nombre */}
            <div className="md:col-span-2">
              <label htmlFor="f-nombre" className="block text-sm font-semibold text-gray-700 mb-2">
                Nombre Completo *
              </label>
              <input
                id="f-nombre"
                type="text"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none ${
                  formErrors.nombre ? 'border-red-400 bg-red-50' : 'border-gray-200'
                }`}
                placeholder="Juan García López"
              />
              {formErrors.nombre && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {formErrors.nombre}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="f-email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email *
              </label>
              <input
                id="f-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none ${
                  formErrors.email ? 'border-red-400 bg-red-50' : 'border-gray-200'
                }`}
                placeholder="usuario@email.com"
              />
              {formErrors.email && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {formErrors.email}
                </p>
              )}
            </div>

            {/* Contraseña — solo al crear */}
            {!editingUsuario && (
              <div>
                <label htmlFor="f-password" className="block text-sm font-semibold text-gray-700 mb-2">
                  Contraseña *
                </label>
                <input
                  id="f-password"
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none ${
                    formErrors.password ? 'border-red-400 bg-red-50' : 'border-gray-200'
                  }`}
                  placeholder="Mínimo 8 caracteres"
                />
                {formErrors.password && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {formErrors.password}
                  </p>
                )}
              </div>
            )}

            {/* Rol */}
            <div>
              <label htmlFor="f-rol" className="block text-sm font-semibold text-gray-700 mb-2">
                Rol *
              </label>
              <select
                id="f-rol"
                value={form.rol}
                onChange={(e) => setForm({ ...form, rol: e.target.value, rfc: '', zona: '' })}
                className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
              >
                <option value="ciudadano">Ciudadano</option>
                <option value="empresa">Empresa</option>
                <option value="gobierno">Gobierno</option>
              </select>
            </div>

            {/* RFC — solo para empresa */}
            {form.rol === 'empresa' && (
              <div>
                <label htmlFor="f-rfc" className="block text-sm font-semibold text-gray-700 mb-2">
                  RFC *
                </label>
                <input
                  id="f-rfc"
                  type="text"
                  value={form.rfc}
                  onChange={(e) => setForm({ ...form, rfc: e.target.value.toUpperCase() })}
                  maxLength={13}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none font-mono ${
                    formErrors.rfc ? 'border-red-400 bg-red-50' : 'border-gray-200'
                  }`}
                  placeholder="ABC123456XY1"
                />
                {formErrors.rfc && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" /> {formErrors.rfc}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  3–4 letras + 6 dígitos + 3 alfanuméricos (12–13 caracteres)
                </p>
              </div>
            )}

            {/* Zona — solo para ciudadano */}
            {form.rol === 'ciudadano' && (
              <div>
                <label htmlFor="f-zona" className="block text-sm font-semibold text-gray-700 mb-2">
                  Zona
                </label>
                <select
                  id="f-zona"
                  value={form.zona}
                  onChange={(e) => setForm({ ...form, zona: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
                >
                  <option value="">Sin especificar</option>
                  <option>Centro</option>
                  <option>Norte</option>
                  <option>Sur</option>
                  <option>Oriente</option>
                  <option>Poniente</option>
                </select>
              </div>
            )}

          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowFormModal(false)}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-dark font-bold py-3 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-lg transition-colors"
            >
              {editingUsuario ? 'Guardar Cambios' : 'Crear Usuario'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── Modal Detalle ── */}
      <Modal
        isOpen={!!viewingUsuario}
        onClose={() => setViewingUsuario(null)}
        title={
          <span className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" aria-hidden="true" />
            Detalle de Usuario
          </span>
        }
        size="max-w-lg"
      >
        {viewingUsuario && (() => {
          const rol = ROL_CONFIG[viewingUsuario.rol]
          return (
            <div className="space-y-5">

              {/* Badges */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border ${rol.badge}`}>
                  {rol.icon} {rol.label}
                </span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  viewingUsuario.activo ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {viewingUsuario.activo ? 'Activo' : 'Inactivo'}
                </span>
                <span className="text-xs text-gray-400 font-mono ml-auto">{viewingUsuario.id}</span>
              </div>

              {/* Campos */}
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Nombre Completo</p>
                  <p className="text-sm font-bold text-dark">{viewingUsuario.nombre}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Email</p>
                  <p className="text-sm text-dark">{viewingUsuario.email}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Fecha de Registro</p>
                  <p className="text-sm text-dark">{viewingUsuario.fechaRegistro}</p>
                </div>
                {viewingUsuario.rfc && (
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase mb-1">RFC</p>
                    <p className="text-sm font-mono text-dark">{viewingUsuario.rfc}</p>
                  </div>
                )}
                {viewingUsuario.zona && (
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Zona</p>
                    <p className="text-sm text-dark">{viewingUsuario.zona}</p>
                  </div>
                )}
              </div>

              <button
                onClick={() => setViewingUsuario(null)}
                className="w-full bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-lg transition-colors"
              >
                Cerrar
              </button>
            </div>
          )
        })()}
      </Modal>

      {/* ── Modal Confirmación ── */}
      <Modal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ ...confirmModal, open: false })}
        title={
          <span className="flex items-center gap-2">
            <AlertTriangle
              className={`w-5 h-5 ${confirmModal.danger ? 'text-red-500' : 'text-orange-500'}`}
              aria-hidden="true"
            />
            Confirmar Acción
          </span>
        }
        size="max-w-sm"
      >
        <p className="text-gray-600 mb-6">{confirmModal.message}</p>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmModal({ ...confirmModal, open: false })}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-dark font-bold py-3 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              confirmModal.action?.()
              setConfirmModal({ ...confirmModal, open: false })
            }}
            className={`flex-1 text-white font-bold py-3 rounded-lg transition-colors ${
              confirmModal.danger
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-orange-500 hover:bg-orange-600'
            }`}
          >
            Confirmar
          </button>
        </div>
      </Modal>

      {/* ── Modal Feedback ── */}
      <Modal
        isOpen={feedbackModal.open}
        onClose={() => setFeedbackModal({ ...feedbackModal, open: false })}
        title={
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" aria-hidden="true" />
            Operación Exitosa
          </span>
        }
        size="max-w-sm"
      >
        <p className="text-gray-600 mb-6">{feedbackModal.message}</p>
        <button
          onClick={() => setFeedbackModal({ ...feedbackModal, open: false })}
          className="w-full bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-lg transition-colors"
        >
          Aceptar
        </button>
      </Modal>
    </div>
  )
}
