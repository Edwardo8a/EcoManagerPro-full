// =====================================================
// GobiernoDenuncias.jsx - Gestión de Denuncias para Gobierno
// Permite: Ver todas, filtrar, asignar empresa, cambiar estado
// =====================================================
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/authContext'
import { useNavigate } from 'react-router-dom'
import Header from '../components/sections/Header'
import Modal from '../components/Modal'

// Iconos
import {
  ClipboardList,
  Search,
  Filter,
  X,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MapPin,
  Building2,
  Phone,
  Calendar,
  User,
  RefreshCw,
  Edit,
  Save,
  Trash2,
  FileText,
  Send,
  AlertOctagon,
} from 'lucide-react'

// Configuración de estados
const ESTADOS = [
  { value: 'nueva', label: 'Nueva', color: 'bg-blue-100 text-blue-700', icon: <FileText className="w-3 h-3" /> },
  { value: 'pendiente', label: 'Pendiente', color: 'bg-blue-100 text-blue-700', icon: <Clock className="w-3 h-3" /> },
  { value: 'en_proceso', label: 'En Proceso', color: 'bg-yellow-100 text-yellow-700', icon: <Clock className="w-3 h-3" /> },
  { value: 'atendida', label: 'Atendida', color: 'bg-green-100 text-green-700', icon: <CheckCircle2 className="w-3 h-3" /> },
  { value: 'cerrada', label: 'Cerrada', color: 'bg-gray-100 text-gray-700', icon: <CheckCircle2 className="w-3 h-3" /> },
  { value: 'rechazada', label: 'Rechazada', color: 'bg-red-100 text-red-700', icon: <X className="w-3 h-3" /> },
]

// Configuración de urgencia
const URGENCIAS = [
  { value: 'baja', label: 'Baja', color: 'bg-green-100 text-green-700' },
  { value: 'media', label: 'Media', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'alta', label: 'Alta', color: 'bg-orange-100 text-orange-700' },
  { value: 'critica', label: 'Crítica', color: 'bg-red-100 text-red-700' },
]

// Componente StatCard para estadísticas
const StatCard = ({ icon, label, value, color = 'bg-primary' }) => (
  <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
    <div className="flex items-center justify-between">
      <div className="flex-shrink-0">{icon}</div>
      <div className={`${color} bg-opacity-10 px-3 py-1 rounded-lg`}>
        <span className={`text-xl font-extrabold ${color.replace('bg-', 'text-')}`}>{value}</span>
      </div>
    </div>
    <p className="text-xs text-gray-500 font-semibold mt-2">{label}</p>
  </div>
)

// Tarjeta de denuncia
const DenunciaCard = ({ denuncia, onVerDetalle }) => {
  const estado = ESTADOS.find(e => e.value === denuncia.estado) || ESTADOS[0]
  const urgencia = URGENCIAS.find(u => u.value === denuncia.urgencia) || URGENCIAS[1]
  
  const fecha = denuncia.created_at ? new Date(denuncia.created_at).toLocaleDateString('es-MX') : 'N/A'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all cursor-pointer"
      onClick={() => onVerDetalle(denuncia)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${estado.color} flex items-center gap-1`}>
              {estado.icon} {estado.label}
            </span>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${urgencia.color}`}>
              {urgencia.label}
            </span>
            <span className="text-xs text-gray-400 font-mono">{denuncia.folio || denuncia.idSeguimiento}</span>
          </div>
          
          <h3 className="font-bold text-dark text-base mb-1">{denuncia.tipo}</h3>
          <p className="text-sm text-gray-600 line-clamp-2">{denuncia.descripcion}</p>
          
          <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {denuncia.ubicacion?.substring(0, 30) || 'Sin ubicación'}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {fecha}
            </span>
          </div>
          
          {denuncia.responsable && (
            <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
              <Building2 className="w-3 h-3" /> Empresa: {denuncia.responsable}
            </div>
          )}
        </div>
        
        <button
          onClick={(e) => { e.stopPropagation(); onVerDetalle(denuncia) }}
          className="p-2 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/10"
          title="Ver detalles"
        >
          <Eye className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}

// Modal de detalle y gestión de denuncia
const DenunciaDetailModal = ({ denuncia, empresas, onClose, onActualizar, loading }) => {
  const [estado, setEstado] = useState(denuncia?.estado || 'pendiente')
  const [nota, setNota] = useState(denuncia?.notaAdmin || '')
  const [empresaId, setEmpresaId] = useState(denuncia?.responsable_id || '')
  const [empresaNombre, setEmpresaNombre] = useState(denuncia?.responsable || '')
  const [saving, setSaving] = useState(false)
  const [searchEmpresa, setSearchEmpresa] = useState(empresaNombre)
  const [showEmpresaDropdown, setShowEmpresaDropdown] = useState(false)

  if (!denuncia) return null

  const estadoActual = ESTADOS.find(e => e.value === estado) || ESTADOS[0]
  const urgencia = URGENCIAS.find(u => u.value === denuncia.urgencia) || URGENCIAS[1]
  
  const fechaRecepcion = denuncia.created_at ? new Date(denuncia.created_at).toLocaleString('es-MX') : 'N/A'
  const fechaIncidente = denuncia.fecha_incidente ? new Date(denuncia.fecha_incidente).toLocaleString('es-MX') : 'No especificada'

  const empresasFiltradas = (empresas || []).filter(emp =>
    emp.nombre?.toLowerCase().includes(searchEmpresa.toLowerCase()) ||
    emp.razon_social?.toLowerCase().includes(searchEmpresa.toLowerCase()) ||
    emp.rfc?.toLowerCase().includes(searchEmpresa.toLowerCase())
  )

  const handleSelectEmpresa = (emp) => {
    setEmpresaId(emp.id)
    setEmpresaNombre(emp.nombre || emp.razon_social)
    setSearchEmpresa(emp.nombre || emp.razon_social)
    setShowEmpresaDropdown(false)
  }

  // 👇 CORREGIDO: Usar folio en lugar de id
  const handleGuardar = async () => {
    setSaving(true)
    try {
      const updates = {}
      if (estado !== denuncia.estado) updates.estado = estado
      if (nota !== denuncia.notaAdmin) updates.nota = nota
      if (empresaId && empresaId !== denuncia.responsable_id) updates.responsable_id = empresaId
      if (empresaNombre && empresaNombre !== denuncia.responsable) updates.responsable = empresaNombre
      
      if (Object.keys(updates).length > 0) {
        // 👇 IMPORTANTE: Usar el FOLIO, no el ID de la tabla
        const folioId = denuncia.folio || denuncia.idSeguimiento
        console.log('Actualizando denuncia con folio:', folioId)
        await onActualizar(folioId, updates)
      }
      onClose()
    } catch (error) {
      console.error('Error al actualizar:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header con estado y urgencia */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${estadoActual.color} flex items-center gap-1`}>
            {estadoActual.icon} {estadoActual.label}
          </span>
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${urgencia.color}`}>
            {urgencia.label}
          </span>
        </div>
        <span className="text-xs text-gray-400 font-mono">{denuncia.folio || denuncia.idSeguimiento}</span>
      </div>

      {/* Tipo y descripción */}
      <div>
        <h3 className="text-xl font-bold text-dark">{denuncia.tipo}</h3>
        <p className="text-gray-600 mt-2">{denuncia.descripcion}</p>
      </div>

      {/* Ubicación */}
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-gray-400 font-semibold">Ubicación</p>
          <p className="text-gray-700 flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" /> {denuncia.ubicacion || 'No especificada'}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400 font-semibold">Fecha de recepción</p>
          <p className="text-gray-700 flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3" /> {fechaRecepcion}
          </p>
        </div>
      </div>

      {/* Fecha del incidente */}
      <div>
        <p className="text-xs text-gray-400 font-semibold">Fecha del incidente</p>
        <p className="text-gray-700">{fechaIncidente}</p>
      </div>

      {/* Contacto */}
      {denuncia.telefono_contacto && (
        <div>
          <p className="text-xs text-gray-400 font-semibold">Teléfono de contacto</p>
          <p className="text-gray-700 flex items-center gap-1">
            <Phone className="w-3 h-3" /> {denuncia.telefono_contacto}
          </p>
        </div>
      )}

      {/* Selector de empresa responsable */}
      <div>
        <p className="text-xs text-gray-400 font-semibold mb-2">Empresa responsable</p>
        <div className="relative">
          <input
            type="text"
            value={searchEmpresa}
            onChange={(e) => {
              setSearchEmpresa(e.target.value)
              setShowEmpresaDropdown(true)
              if (e.target.value === '') {
                setEmpresaId('')
                setEmpresaNombre('')
              }
            }}
            onFocus={() => setShowEmpresaDropdown(true)}
            placeholder="Buscar empresa por nombre o RFC..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
          />
          <Building2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
        
        {showEmpresaDropdown && searchEmpresa.length > 0 && (
          <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
            {empresasFiltradas.length > 0 ? (
              empresasFiltradas.map(emp => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => handleSelectEmpresa(emp)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors border-b border-gray-100 text-sm"
                >
                  <div className="font-medium">{emp.nombre || emp.razon_social}</div>
                  <div className="text-xs text-gray-500">RFC: {emp.rfc || 'N/A'}</div>
                </button>
              ))
            ) : (
              <div className="p-2 text-center text-gray-500 text-sm">No se encontraron empresas</div>
            )}
          </div>
        )}
        
        {empresaNombre && (
          <div className="mt-2 flex items-center gap-2 p-2 bg-primary/5 rounded-lg border border-primary/20">
            <Building2 className="w-4 h-4 text-primary" />
            <span className="text-sm text-gray-700 flex-1">{empresaNombre}</span>
            <button
              onClick={() => {
                setEmpresaId('')
                setEmpresaNombre('')
                setSearchEmpresa('')
              }}
              className="text-gray-400 hover:text-red-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Selector de estado */}
      <div>
        <p className="text-xs text-gray-400 font-semibold mb-2">Cambiar estado</p>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
        >
          {ESTADOS.map(e => (
            <option key={e.value} value={e.value}>{e.label}</option>
          ))}
        </select>
      </div>

      {/* Nota administrativa */}
      <div>
        <p className="text-xs text-gray-400 font-semibold mb-2">Nota oficial (opcional)</p>
        <textarea
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          rows={3}
          placeholder="Agregar una nota sobre el seguimiento de esta denuncia..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none resize-none"
        />
      </div>

      {/* Botones */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onClose}
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-dark font-bold py-2 rounded-lg transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={handleGuardar}
          disabled={saving}
          className="flex-1 bg-primary hover:bg-primary-600 text-white font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {saving ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Guardando...</>
          ) : (
            <><Save className="w-4 h-4" /> Guardar cambios</>
          )}
        </button>
      </div>
    </div>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function GobiernoDenuncias() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [denuncias, setDenuncias] = useState([])
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  // Filtros
  const [filterEstado, setFilterEstado] = useState('todos')
  const [filterUrgencia, setFilterUrgencia] = useState('todos')
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  
  // Modal
  const [selectedDenuncia, setSelectedDenuncia] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Cargar datos
  const loadData = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      
      // Cargar denuncias
      const params = new URLSearchParams()
      if (filterEstado !== 'todos') params.append('estado', filterEstado)
      if (filterUrgencia !== 'todos') params.append('urgencia', filterUrgencia)
      params.append('limit', 100)
      
      const denunciasRes = await fetch(`/api/denuncias?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (denunciasRes.ok) {
        const data = await denunciasRes.json()
        setDenuncias(data.denuncias || [])
      }
      
      // Cargar empresas para asignar
      const empresasRes = await fetch('/api/empresas/publicas?limit=100')
      if (empresasRes.ok) {
        const data = await empresasRes.json()
        setEmpresas(data.empresas || [])
      }
      
    } catch (error) {
      console.error('Error cargando datos:', error)
    } finally {
      setLoading(false)
    }
  }

  // Actualizar denuncia
  const actualizarDenuncia = async (id, updates) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/denuncias/${id}/estado`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          estado: updates.estado,
          nota: updates.nota,
          responsable: updates.responsable,
          responsable_id: updates.responsable_id
        })
      })
      
      if (response.ok) {
        await loadData()
        return true
      }
      return false
    } catch (error) {
      console.error('Error actualizando denuncia:', error)
      return false
    }
  }

  // Filtrar denuncias localmente
  const filteredDenuncias = denuncias.filter(d => {
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase()
      return d.tipo?.toLowerCase().includes(searchLower) ||
             d.descripcion?.toLowerCase().includes(searchLower) ||
             d.ubicacion?.toLowerCase().includes(searchLower) ||
             d.folio?.toLowerCase().includes(searchLower) ||
             d.responsable?.toLowerCase().includes(searchLower)
    }
    return true
  })

  useEffect(() => {
    loadData()
  }, [filterEstado, filterUrgencia])

  const handleVerDetalle = (denuncia) => {
    setSelectedDenuncia(denuncia)
    setModalOpen(true)
  }

  const handleActualizar = async (id, updates) => {
    await actualizarDenuncia(id, updates)
    setModalOpen(false)
  }

  // Estadísticas
  const estadisticas = {
    total: denuncias.length,
    nuevas: denuncias.filter(d => d.estado === 'nueva').length,
    pendientes: denuncias.filter(d => d.estado === 'pendiente').length,
    enProceso: denuncias.filter(d => d.estado === 'en_proceso').length,
    atendidas: denuncias.filter(d => d.estado === 'atendida').length,
    criticas: denuncias.filter(d => d.urgencia === 'critica').length,
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container-custom py-8 text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500">Cargando denuncias...</p>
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-extrabold text-dark mb-1 flex items-center gap-3">
                <ClipboardList className="w-8 h-8 text-primary" />
                Gestión de Denuncias
              </h1>
              <p className="text-gray-500">
                Administra las denuncias ciudadanas, asigna empresas y da seguimiento
              </p>
            </div>
            <button
              onClick={() => { loadData(); setRefreshing(true); setTimeout(() => setRefreshing(false), 1000) }}
              className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>

          {/* Tarjetas de estadísticas */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
            <StatCard icon={<ClipboardList className="w-5 h-5" />} label="Total" value={estadisticas.total} color="bg-primary" />
            <StatCard icon={<FileText className="w-5 h-5" />} label="Nuevas" value={estadisticas.nuevas} color="bg-blue-500" />
            <StatCard icon={<Clock className="w-5 h-5" />} label="Pendientes" value={estadisticas.pendientes} color="bg-yellow-500" />
            <StatCard icon={<AlertTriangle className="w-5 h-5" />} label="En Proceso" value={estadisticas.enProceso} color="bg-orange-500" />
            <StatCard icon={<CheckCircle2 className="w-5 h-5" />} label="Atendidas" value={estadisticas.atendidas} color="bg-green-500" />
            <StatCard icon={<AlertOctagon className="w-5 h-5" />} label="Críticas" value={estadisticas.criticas} color="bg-red-500" />
          </div>

          {/* Barra de búsqueda y filtros */}
          <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por tipo, descripción, ubicación, folio o empresa..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                  showFilters ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filtros
              </button>
            </div>

            {/* Filtros expandibles */}
            {showFilters && (
              <div className="flex gap-3 mt-3 pt-3 border-t border-gray-100">
                <select
                  value={filterEstado}
                  onChange={(e) => setFilterEstado(e.target.value)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
                >
                  <option value="todos">Todos los estados</option>
                  {ESTADOS.map(e => (
                    <option key={e.value} value={e.value}>{e.label}</option>
                  ))}
                </select>
                <select
                  value={filterUrgencia}
                  onChange={(e) => setFilterUrgencia(e.target.value)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
                >
                  <option value="todos">Todas las urgencias</option>
                  {URGENCIAS.map(u => (
                    <option key={u.value} value={u.value}>{u.label}</option>
                  ))}
                </select>
                {(filterEstado !== 'todos' || filterUrgencia !== 'todos' || searchQuery) && (
                  <button
                    onClick={() => {
                      setFilterEstado('todos')
                      setFilterUrgencia('todos')
                      setSearchQuery('')
                    }}
                    className="text-sm text-primary hover:underline"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Lista de denuncias */}
          <div className="space-y-3">
            {filteredDenuncias.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl">
                <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-dark mb-2">No hay denuncias</h3>
                <p className="text-gray-500">
                  {searchQuery || filterEstado !== 'todos' || filterUrgencia !== 'todos'
                    ? 'No se encontraron denuncias con los filtros aplicados'
                    : 'No hay denuncias registradas en el sistema'}
                </p>
              </div>
            ) : (
              filteredDenuncias.map(denuncia => (
                <DenunciaCard
                  key={denuncia.id || denuncia.idSeguimiento}
                  denuncia={denuncia}
                  onVerDetalle={handleVerDetalle}
                />
              ))
            )}
          </div>

        </div>
      </main>

      {/* Modal de detalle */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          <span className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Gestionar Denuncia
          </span>
        }
        size="max-w-2xl"
      >
        <DenunciaDetailModal
          denuncia={selectedDenuncia}
          empresas={empresas}
          onClose={() => setModalOpen(false)}
          onActualizar={handleActualizar}
        />
      </Modal>
    </div>
  )
}