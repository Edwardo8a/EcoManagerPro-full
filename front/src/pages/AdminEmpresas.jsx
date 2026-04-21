// =====================================================
// AdminEmpresas.jsx - Panel CRUD de Empresas
// Solo para rol: gobierno - Crear, Editar, Dar de Baja
// VERSIÓN CON API REAL - COMPLETA
// =====================================================
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Header from '../components/sections/Header'
import Modal from '../components/Modal'
import { adminEmpresasAPI } from '../services/adminService'

// ✅ IMPORTS DE ICONOS LUCIDE
import {
  Factory,
  Plus,
  Search,
  Pencil,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  Eye,
} from 'lucide-react'

// RFC mexicano: 3–4 letras (incluye Ñ y &) + 6 dígitos + 3 alfanuméricos
const RFC_REGEX = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/i

// ── COMPONENTES ──
const EmpresaRow = ({ empresa, onEdit, onToggleStatus, onView }) => {
  const statusConfig = {
    CRITICO: 'bg-red-100 text-red-700 border-red-200',
    ALTO: 'bg-orange-100 text-orange-700 border-orange-200',
    MODERADO: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    BUENO: 'bg-green-100 text-green-700 border-green-200',
  }

  // Determinar estado AQI basado en PM2.5 si no viene directamente
  const getStatusFromPm25 = (pm25) => {
    if (!pm25 && pm25 !== 0) return 'BUENO'
    if (pm25 > 150) return 'CRITICO'
    if (pm25 > 90) return 'ALTO'
    if (pm25 > 45) return 'MODERADO'
    return 'BUENO'
  }

  const displayStatus = empresa.status || getStatusFromPm25(empresa.pm25)

  return (
    <motion.tr
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <td className="px-4 py-3">
        <span className="text-xs text-gray-400 font-mono">{empresa.id?.slice(0, 8)}...</span>
      </td>
      <td className="px-4 py-3">
        <p className="font-semibold text-dark">{empresa.nombre || empresa.razon_social}</p>
        <p className="text-xs text-gray-500">{empresa.giro || 'Sin giro'} · {empresa.rfc || 'Sin RFC'}</p>
      </td>
      <td className="px-4 py-3">
        <p className="text-sm text-gray-600">{empresa.direccion || 'Sin dirección'}</p>
        <p className="text-xs text-gray-400">{empresa.email || 'Sin email'}</p>
      </td>
      <td className="px-4 py-3 text-center">
        <span className={`text-xs font-bold px-2 py-1 rounded-full border ${statusConfig[displayStatus] || statusConfig.BUENO}`}>
          {displayStatus}
        </span>
      </td>
      <td className="px-4 py-3 text-center">
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${empresa.estatus === 'activa' ? 'text-green-700' : 'text-red-600'}`}>
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${empresa.estatus === 'activa' ? 'bg-green-500' : 'bg-red-500'}`} aria-hidden="true" />
          {empresa.estatus === 'activa' ? 'Activa' : 'Inactiva'}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          <button
            onClick={() => onView(empresa)}
            aria-label={`Ver detalle de ${empresa.nombre || empresa.razon_social}`}
            className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 px-3 py-1 rounded font-semibold transition-colors"
          >
            Ver
          </button>
          <button
            onClick={() => onEdit(empresa)}
            aria-label={`Editar ${empresa.nombre || empresa.razon_social}`}
            className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-1 rounded font-semibold transition-colors"
          >
            Editar
          </button>
          <button
            onClick={() => onToggleStatus(empresa)}
            aria-label={`${empresa.estatus === 'activa' ? 'Dar de baja' : 'Activar'} ${empresa.nombre || empresa.razon_social}`}
            className={`text-xs px-3 py-1 rounded font-semibold transition-colors ${
              empresa.estatus === 'activa'
                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            {empresa.estatus === 'activa' ? 'Baja' : 'Activar'}
          </button>
        </div>
      </td>
    </motion.tr>
  )
}

// EmpresaForm — solo el contenido del formulario
const EmpresaForm = ({ empresa, onClose, onSave, isLoading }) => {
  const [form, setForm] = useState(
    empresa || {
      nombre: '',
      razon_social: '',
      rfc: '',
      giro: '',
      direccion: '',
      telefono: '',
      email: '',
      estatus: 'activa',
    }
  )
  const [rfcError, setRfcError] = useState('')

  const validateRFC = (value) => {
    if (!value) return 'El RFC es requerido'
    if (!RFC_REGEX.test(value)) return 'Formato inválido (ej: ABC123456XY1)'
    return ''
  }

  const handleRfcChange = (e) => {
    const value = e.target.value.toUpperCase()
    setForm({ ...form, rfc: value })
    setRfcError(validateRFC(value))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const error = validateRFC(form.rfc)
    if (error) {
      setRfcError(error)
      return
    }
    onSave(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Nombre / Razón Social *
          </label>
          <input
            type="text"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            required
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
            placeholder="Empresa SA de CV"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            RFC *
          </label>
          <input
            type="text"
            value={form.rfc}
            onChange={handleRfcChange}
            required
            maxLength={13}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none ${
              rfcError ? 'border-red-400 bg-red-50' : 'border-gray-200'
            }`}
            placeholder="ABC123456XY1"
          />
          {rfcError && (
            <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              {rfcError}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            3–4 letras + 6 dígitos + 3 alfanuméricos (12–13 chars)
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Razón Social (completa)
          </label>
          <input
            type="text"
            value={form.razon_social}
            onChange={(e) => setForm({ ...form, razon_social: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
            placeholder="Razón social completa"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Giro Industrial
          </label>
          <select
            value={form.giro}
            onChange={(e) => setForm({ ...form, giro: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
          >
            <option value="">Selecciona...</option>
            <option>Automotriz</option>
            <option>Construcción</option>
            <option>Reciclaje</option>
            <option>Textil</option>
            <option>Química</option>
            <option>Metalurgia</option>
            <option>Alimentos</option>
            <option>Plásticos</option>
            <option>Madera</option>
            <option>Otro</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Teléfono
          </label>
          <input
            type="tel"
            value={form.telefono}
            onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
            placeholder="442-123-4567"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Email de Contacto
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
            placeholder="contacto@empresa.com"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Dirección *
          </label>
          <textarea
            value={form.direccion}
            onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            required
            rows={2}
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none resize-none"
            placeholder="Calle, número, colonia, zona"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-dark font-bold py-3 rounded-lg transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Guardando...
            </>
          ) : (
            empresa ? 'Guardar Cambios' : 'Crear Empresa'
          )}
        </button>
      </div>
    </form>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function AdminEmpresas() {
  const { user } = useAuth()
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingEmpresa, setEditingEmpresa] = useState(null)
  const [formLoading, setFormLoading] = useState(false)

  // Filtros
  const [filter, setFilter] = useState('todas')       // todas | activas | inactivas
  const [filterAQI, setFilterAQI] = useState('todos') // todos | BUENO | MODERADO | ALTO | CRITICO
  const [filterGiro, setFilterGiro] = useState('')    // '' = todos los giros
  const [searchQuery, setSearchQuery] = useState('')

  // Modales de confirmación, feedback y detalle
  const [confirmModal, setConfirmModal] = useState({ open: false, message: '', action: null })
  const [feedbackModal, setFeedbackModal] = useState({ open: false, message: '' })
  const [viewingEmpresa, setViewingEmpresa] = useState(null)

  // Cargar empresas al montar
  useEffect(() => {
    cargarEmpresas()
  }, [])

  const cargarEmpresas = async () => {
    setLoading(true)
    try {
      const response = await adminEmpresasAPI.getAll({
        search: searchQuery || undefined,
        estatus: filter === 'activas' ? 'activa' : filter === 'inactivas' ? 'suspendida' : undefined,
        giro: filterGiro || undefined,
        limit: 100
      })
      setEmpresas(response.empresas || [])
    } catch (error) {
      console.error('Error cargando empresas:', error)
      setFeedbackModal({ open: true, message: error.message || 'Error al cargar empresas' })
    } finally {
      setLoading(false)
    }
  }

  // Recargar cuando cambian los filtros
  useEffect(() => {
    cargarEmpresas()
  }, [filter, filterGiro, searchQuery])

  // Obtener giros únicos para el filtro
  const girosDisponibles = [...new Set(empresas.map(e => e.giro).filter(Boolean))].sort()

  const handleCreate = () => {
    setEditingEmpresa(null)
    setShowModal(true)
  }

  const handleEdit = (empresa) => {
    setEditingEmpresa(empresa)
    setShowModal(true)
  }

  const handleSave = async (formData) => {
    setFormLoading(true)
    try {
      if (editingEmpresa) {
        await adminEmpresasAPI.update(editingEmpresa.id, formData)
        setFeedbackModal({ open: true, message: 'Empresa actualizada exitosamente.' })
      } else {
        await adminEmpresasAPI.create(formData)
        setFeedbackModal({ open: true, message: 'Empresa creada exitosamente.' })
      }
      setShowModal(false)
      cargarEmpresas() // Recargar lista
    } catch (error) {
      setFeedbackModal({ open: true, message: error.message || 'Error al guardar empresa' })
    } finally {
      setFormLoading(false)
    }
  }

  const handleToggleStatus = (empresa) => {
    const isActive = empresa.estatus === 'activa'
    const action = isActive ? 'dar de baja' : 'reactivar'
    
    setConfirmModal({
      open: true,
      message: `¿Confirmar ${action} a "${empresa.nombre || empresa.razon_social}"?`,
      action: async () => {
        try {
          if (isActive) {
            await adminEmpresasAPI.delete(empresa.id, false)
          } else {
            await adminEmpresasAPI.update(empresa.id, { estatus: 'activa' })
          }
          setFeedbackModal({ open: true, message: `Empresa ${isActive ? 'dada de baja' : 'reactivada'} correctamente.` })
          cargarEmpresas()
        } catch (error) {
          setFeedbackModal({ open: true, message: error.message || 'Error al cambiar estado' })
        }
      },
    })
  }

  // Filtrar empresas por AQI (simulado por PM2.5)
  const getStatusFromPm25 = (pm25) => {
    if (!pm25 && pm25 !== 0) return 'BUENO'
    if (pm25 > 150) return 'CRITICO'
    if (pm25 > 90) return 'ALTO'
    if (pm25 > 45) return 'MODERADO'
    return 'BUENO'
  }

  const filteredEmpresas = empresas.filter(e => {
    if (filterAQI === 'todos') return true
    const status = e.status || getStatusFromPm25(e.pm25)
    return status === filterAQI
  })

  // Mostrar loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container-custom py-8 text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500">Cargando empresas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-8">

          {/* Encabezado */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-dark mb-1 flex items-center gap-3">
                <Factory className="w-8 h-8 text-primary" aria-hidden="true" />
                Administración de Empresas
              </h1>
              <p className="text-gray-500">
                Gestión completa de empresas contaminantes del municipio
              </p>
            </div>

            <button
              onClick={handleCreate}
              className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-brand-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Nueva Empresa
            </button>
          </div>

          {/* Barra de Filtros */}
          <div className="bg-white rounded-xl p-6 shadow-brand-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">

              {/* Búsqueda */}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <Search className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  Buscar
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Razón social, RFC, giro..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
                />
              </div>

              {/* Estado activa/inactiva */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Estado
                </label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
                >
                  <option value="todas">Todas</option>
                  <option value="activas">Activas</option>
                  <option value="inactivas">Inactivas</option>
                </select>
              </div>

              {/* Filtro AQI */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                  <SlidersHorizontal className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  Calidad Aire
                </label>
                <select
                  value={filterAQI}
                  onChange={(e) => setFilterAQI(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
                >
                  <option value="todos">Todos</option>
                  <option value="BUENO">Bueno</option>
                  <option value="MODERADO">Moderado</option>
                  <option value="ALTO">Alto</option>
                  <option value="CRITICO">Crítico</option>
                </select>
              </div>

              {/* Filtro Giro */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Giro
                </label>
                <select
                  value={filterGiro}
                  onChange={(e) => setFilterGiro(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none bg-white"
                >
                  <option value="">Todos</option>
                  {girosDisponibles.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Contador */}
              <div className="flex items-end">
                <div className="text-center w-full">
                  <div className="text-3xl font-extrabold text-primary">
                    {filteredEmpresas.length}
                  </div>
                  <p className="text-xs text-gray-500 font-semibold">
                    Empresas encontradas
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de Empresas */}
          <div className="bg-white rounded-xl shadow-brand-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Empresa</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Ubicación</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Estado Ambiental</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Activa</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {filteredEmpresas.map(empresa => (
                      <EmpresaRow
                        key={empresa.id}
                        empresa={empresa}
                        onEdit={handleEdit}
                        onToggleStatus={handleToggleStatus}
                        onView={setViewingEmpresa}
                      />
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>

              {filteredEmpresas.length === 0 && (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" aria-hidden="true" />
                  <p className="text-gray-500">No se encontraron empresas</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Modal Crear/Editar */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={
          <span className="flex items-center gap-2">
            {editingEmpresa
              ? <><Pencil className="w-5 h-5 text-primary" aria-hidden="true" /> Editar Empresa</>
              : <><Plus className="w-5 h-5 text-primary" aria-hidden="true" /> Nueva Empresa</>
            }
          </span>
        }
        size="max-w-2xl"
      >
        <EmpresaForm
          empresa={editingEmpresa}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
          isLoading={formLoading}
        />
      </Modal>

      {/* Modal de Confirmación */}
      <Modal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ ...confirmModal, open: false })}
        title={
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" aria-hidden="true" />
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
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-lg transition-colors"
          >
            Confirmar
          </button>
        </div>
      </Modal>

      {/* Modal de Feedback */}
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

      {/* Modal de Detalle de Empresa */}
      <Modal
        isOpen={!!viewingEmpresa}
        onClose={() => setViewingEmpresa(null)}
        title={
          <span className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" aria-hidden="true" />
            Detalle de Empresa
          </span>
        }
        size="max-w-2xl"
      >
        {viewingEmpresa && (() => {
          const getStatusColor = (status, pm25) => {
            const finalStatus = status || getStatusFromPm25(pm25)
            const config = {
              CRITICO: 'bg-red-100 text-red-700 border-red-200',
              ALTO: 'bg-orange-100 text-orange-700 border-orange-200',
              MODERADO: 'bg-yellow-100 text-yellow-700 border-yellow-200',
              BUENO: 'bg-green-100 text-green-700 border-green-200',
            }
            return config[finalStatus] || config.BUENO
          }

          const statusColor = getStatusColor(viewingEmpresa.status, viewingEmpresa.pm25)
          const isActive = viewingEmpresa.estatus === 'activa'

          return (
            <div className="space-y-6">
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusColor}`}>
                  AQI: {viewingEmpresa.status || getStatusFromPm25(viewingEmpresa.pm25)}
                </span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {isActive ? 'Activa' : 'Inactiva'}
                </span>
                <span className="text-xs text-gray-400 font-mono ml-auto">{viewingEmpresa.id?.slice(0, 8)}...</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Nombre / Razón Social</p>
                  <p className="text-sm font-bold text-dark">{viewingEmpresa.nombre || viewingEmpresa.razon_social}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">RFC</p>
                  <p className="text-sm font-mono text-dark">{viewingEmpresa.rfc || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Giro Industrial</p>
                  <p className="text-sm text-dark">{viewingEmpresa.giro || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Teléfono</p>
                  <p className="text-sm text-dark">{viewingEmpresa.telefono || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Email de Contacto</p>
                  <p className="text-sm text-dark">{viewingEmpresa.email || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Fecha de Registro</p>
                  <p className="text-sm text-dark">{viewingEmpresa.created_at ? new Date(viewingEmpresa.created_at).toLocaleDateString() : '—'}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Dirección</p>
                  <p className="text-sm text-dark">{viewingEmpresa.direccion || '—'}</p>
                </div>
              </div>

              {viewingEmpresa.pm25 !== undefined && (
                <div className="bg-gray-50 rounded-xl p-4 grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase mb-2">Estado Ambiental (AQI)</p>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusColor}`}>
                      {viewingEmpresa.status || getStatusFromPm25(viewingEmpresa.pm25)}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase mb-1">PM2.5</p>
                    <p className="text-2xl font-extrabold text-dark">
                      {viewingEmpresa.pm25 || 0}
                      <span className="text-sm font-normal text-gray-400 ml-1">µg/m³</span>
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={() => setViewingEmpresa(null)}
                className="w-full bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-lg transition-colors"
              >
                Cerrar
              </button>
            </div>
          )
        })()}
      </Modal>
    </div>
  )
}