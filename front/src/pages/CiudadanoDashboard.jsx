// =====================================================
// CiudadanoDashboard.jsx - VERSIÓN CON API REAL
// Todos los datos vienen del backend, no hay MOCK data
// =====================================================
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import { useAuth } from '../context/authContext'
import Header from '../components/sections/Header'
import { TimeSeriesChart, PieDistributionChart } from '../components/ChartComponents'
import Modal from '../components/Modal'
import DenunciaForm from '../components/DenunciaForm'
import { createCustomIcon, SensorPopup } from '../components/map/MapComponents'
import OnboardingTour, { tourStorageKey } from '../components/OnboardingTour'
import { sensorService } from '../services/sensorService'

// ✅ IMPORTS DE ICONOS LUCIDE
import {
  ClipboardList,
  Thermometer,
  AlertTriangle,
  Leaf,
  Search,
  CheckCircle2,
  BarChart3,
  Map,
  Hand,
  Megaphone,
  RefreshCw,
  Eye,
  MapPin,
  Calendar,
  Building2,
  Clock,
} from 'lucide-react'

// ── COMPONENTES AUXILIARES ──

const StatCard = ({ icon, label, value, color = 'bg-primary', loading = false, subtext }) => {
  const isNumeric = typeof value === 'number' || !isNaN(value)
  
  return (
    <div className="bg-white rounded-xl p-6 shadow-brand-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex-shrink-0">{icon}</div>
        <div className={`${isNumeric ? 'w-12 h-12' : 'h-12 px-3 min-w-[48px]'} ${color} bg-opacity-10 rounded-lg flex items-center justify-center`}>
          {loading ? (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <span className={`${isNumeric ? 'text-2xl' : 'text-sm'} font-extrabold ${color.replace('bg-', 'text-')} truncate`}>
              {value}
            </span>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-600 font-semibold">{label}</p>
      {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
    </div>
  )
}

const ReporteCard = ({ reporte, onVerDetalle }) => {
  const estadoConfig = {
    'nueva': { color: 'bg-blue-100 text-blue-700', icon: <Search className="w-3 h-3 inline" />, label: 'Nueva' },
    'pendiente': { color: 'bg-blue-100 text-blue-700', icon: <Search className="w-3 h-3 inline" />, label: 'Pendiente' },
    'en_proceso': { color: 'bg-yellow-100 text-yellow-700', icon: <Clock className="w-3 h-3 inline" />, label: 'En Proceso' },
    'atendida': { color: 'bg-green-100 text-green-700', icon: <CheckCircle2 className="w-3 h-3 inline" />, label: 'Atendida' },
    'cerrada': { color: 'bg-gray-100 text-gray-700', icon: <CheckCircle2 className="w-3 h-3 inline" />, label: 'Cerrada' },
  }

  const estadoKey = reporte.estado?.toLowerCase() || 'pendiente'
  const cfg = estadoConfig[estadoKey] || estadoConfig.pendiente

  const fechaFormateada = reporte.created_at 
    ? new Date(reporte.created_at).toLocaleDateString('es-MX')
    : 'Fecha no disponible'

  return (
    <div className="bg-white rounded-xl p-5 shadow-brand-sm border-l-4 border-primary hover:shadow-brand-md transition-all cursor-pointer"
         onClick={() => onVerDetalle && onVerDetalle(reporte)}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${cfg.color} flex items-center gap-1`}>
              {cfg.icon} {cfg.label}
            </span>
            <span className="text-xs font-bold px-2 py-1 rounded-full border bg-orange-100 text-orange-700">
              {reporte.urgencia?.toUpperCase() || 'MEDIA'}
            </span>
          </div>
          <h3 className="font-bold text-dark text-base mb-2">{reporte.tipo}</h3>
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">{reporte.descripcion}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <MapPin className="w-3 h-3" />
          <span className="truncate max-w-[150px]">{reporte.ubicacion || 'Sin ubicación'}</span>
        </div>
        <span>{fechaFormateada}</span>
      </div>

      {reporte.responsable && (
        <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
          <Building2 className="w-3 h-3" />
          <span>Responsable: {reporte.responsable}</span>
        </div>
      )}

      {reporte.notaAdmin && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-semibold mb-1">Respuesta oficial:</p>
          <p className="text-xs text-gray-600">{reporte.notaAdmin}</p>
        </div>
      )}
    </div>
  )
}

// Modal de detalle de denuncia
const DetalleDenunciaModal = ({ denuncia, onClose }) => {
  if (!denuncia) return null

  const estadoConfig = {
    'nueva': { color: 'bg-blue-100 text-blue-700', label: 'Nueva' },
    'pendiente': { color: 'bg-blue-100 text-blue-700', label: 'Pendiente' },
    'en_proceso': { color: 'bg-yellow-100 text-yellow-700', label: 'En Proceso' },
    'atendida': { color: 'bg-green-100 text-green-700', label: 'Atendida' },
    'cerrada': { color: 'bg-gray-100 text-gray-700', label: 'Cerrada' },
  }
  const cfg = estadoConfig[denuncia.estado?.toLowerCase()] || estadoConfig.pendiente

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${cfg.color}`}>
          {cfg.label}
        </span>
        <span className="text-xs text-gray-400">ID: {denuncia.idSeguimiento}</span>
      </div>

      <div>
        <h3 className="text-lg font-bold text-dark">{denuncia.tipo}</h3>
        <p className="text-sm text-gray-600 mt-2">{denuncia.descripcion}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-gray-400 font-semibold">Ubicación</p>
          <p className="text-gray-700 flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" /> {denuncia.ubicacion || 'No especificada'}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-400 font-semibold">Fecha de reporte</p>
          <p className="text-gray-700 flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3" /> 
            {denuncia.created_at ? new Date(denuncia.created_at).toLocaleString('es-MX') : 'No disponible'}
          </p>
        </div>
      </div>

      {denuncia.fecha_incidente && (
        <div>
          <p className="text-xs text-gray-400 font-semibold">Fecha del incidente</p>
          <p className="text-gray-700">{new Date(denuncia.fecha_incidente).toLocaleString('es-MX')}</p>
        </div>
      )}

      {denuncia.responsable && (
        <div>
          <p className="text-xs text-gray-400 font-semibold">Responsable señalado</p>
          <p className="text-gray-700 flex items-center gap-1">
            <Building2 className="w-3 h-3" /> {denuncia.responsable}
          </p>
        </div>
      )}

      {denuncia.coordenadas && (
        <div>
          <p className="text-xs text-gray-400 font-semibold">Coordenadas</p>
          <p className="text-gray-700 text-xs font-mono">
            {denuncia.coordenadas.lat}, {denuncia.coordenadas.lng}
          </p>
        </div>
      )}

      {denuncia.notaAdmin && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-xs text-gray-500 font-semibold mb-1">Nota de la autoridad</p>
          <p className="text-sm text-gray-700">{denuncia.notaAdmin}</p>
        </div>
      )}

      <button
        onClick={onClose}
        className="w-full mt-4 bg-primary hover:bg-primary-600 text-white font-bold py-2 rounded-lg transition-colors"
      >
        Cerrar
      </button>
    </div>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function CiudadanoDashboard() {
  const { user } = useAuth()
  
  const [showNuevoReporte, setShowNuevoReporte] = useState(false)
  const [reportes, setReportes] = useState([])
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState(null)
  const [tourRun, setTourRun] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedDenuncia, setSelectedDenuncia] = useState(null)

  // Cargar datos reales
  const loadData = async () => {
    setLoading(true)
    try {
      // 1. Cargar datos del dashboard (sensores y estadísticas)
      const data = await sensorService.getDashboardData()
      setDashboardData(data)
      
      // 2. Cargar reportes del usuario autenticado
      const token = localStorage.getItem('token')
      const response = await fetch('/api/denuncias/mis-denuncias', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const result = await response.json()
        setReportes(result.denuncias || [])
      } else {
        console.error('Error cargando reportes:', response.status)
        setReportes([])
      }
    } catch (error) {
      console.error('Error cargando datos del dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshData = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  // Cargar datos al montar el componente
  useEffect(() => {
    loadData()
  }, [])

  // Activar tour automáticamente la primera vez
  useEffect(() => {
    if (!localStorage.getItem(tourStorageKey('ciudadano')) && !loading) {
      const t = setTimeout(() => setTourRun(true), 600)
      return () => clearTimeout(t)
    }
  }, [loading])

  const handleReporteCreado = (response) => {
    console.log('✅ Reporte creado exitosamente:', response)
    refreshData()
    setShowNuevoReporte(false)
  }

  // Filtrar sensores de la zona del usuario
  const userZone = user?.zone || 'Centro'
  const sensoresCercanos = dashboardData?.markers?.filter(
    s => s.zona?.nombre === userZone
  ) || []

  // Calcular estadísticas de calidad del aire de la zona
  const promedioPM25 = sensoresCercanos.length > 0
    ? Math.round(sensoresCercanos.reduce((acc, s) => acc + (s.pm25 || 0), 0) / sensoresCercanos.length)
    : 0

  const getCalidadTexto = (pm25) => {
    if (pm25 > 150) return 'Crítica'
    if (pm25 > 90) return 'Alta'
    if (pm25 > 45) return 'Moderada'
    return 'Buena'
  }

  const getCalidadColor = (pm25) => {
    if (pm25 > 150) return 'bg-red-500'
    if (pm25 > 90) return 'bg-orange-500'
    if (pm25 > 45) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  // Preparar datos para la gráfica de distribución de reportes
  const getDistribucionReportes = () => {
    if (reportes.length === 0) {
      return [{ name: 'Sin reportes', value: 1 }]
    }
    
    const estados = {}
    reportes.forEach(r => {
      const estado = r.estado === 'atendida' ? 'Atendida' : 
                     r.estado === 'en_proceso' ? 'En Proceso' : 'Pendiente'
      estados[estado] = (estados[estado] || 0) + 1
    })
    
    return Object.entries(estados).map(([name, value]) => ({ name, value }))
  }

  // Calcular alertas activas
  const alertasActivas = sensoresCercanos.filter(s => s.status === 'ALTO' || s.status === 'CRITICO').length

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container-custom py-8 text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500">Cargando tu dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <OnboardingTour rol="ciudadano" run={tourRun} onFinish={() => setTourRun(false)} />
      <Header onRestartTour={() => { setTourRun(false); setTimeout(() => setTourRun(true), 100) }} />

      <main>
        <div className="container-custom py-8">

          {/* Bienvenida */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-dark mb-1">
                Bienvenido, {user?.name} <Hand className="w-7 h-7 text-primary inline-block align-middle" aria-hidden="true" />
              </h1>
              <p className="text-gray-500">
                Tu zona: <strong className="text-dark">{userZone}</strong>
              </p>
            </div>
            <button
              onClick={refreshData}
              disabled={refreshing}
              className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="text-sm">Actualizar</span>
            </button>
          </div>

          {/* Tarjetas de Métricas */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatCard 
              icon={<ClipboardList className="w-8 h-8 text-primary" />} 
              label="Mis Reportes" 
              value={reportes.length} 
              color="bg-primary" 
              subtext={`${reportes.filter(r => r.estado === 'pendiente').length} pendientes`}
            />
            <StatCard 
              icon={<Thermometer className="w-8 h-8 text-yellow-500" />} 
              label="Calidad del Aire" 
              value={getCalidadTexto(promedioPM25)} 
              color={getCalidadColor(promedioPM25)} 
              subtext={`${promedioPM25} µg/m³ promedio`}
            />
            <StatCard 
              icon={<AlertTriangle className="w-8 h-8 text-red-500" />} 
              label="Alertas Activas" 
              value={alertasActivas} 
              color="bg-red-500" 
              subtext="en tu zona"
            />
            <StatCard 
              icon={<Leaf className="w-8 h-8 text-green-500" />} 
              label="Sensores en Zona" 
              value={sensoresCercanos.length} 
              color="bg-green-500" 
            />
          </div>

          {/* Grid Principal */}
          <div className="grid lg:grid-cols-3 gap-6 mb-6">

            {/* Columna Izquierda - Mapa */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Mini-mapa de sensores de la zona */}
              <div id="tour-mapa" className="bg-white rounded-xl p-6 shadow-brand-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-dark">Sensores Cercanos a Ti</h3>
                  </div>
                  <span className="text-xs text-dark/50">
                    {sensoresCercanos.length} sensores · zona {userZone}
                  </span>
                </div>
                <div className="isolate relative z-0 h-64 rounded-lg overflow-hidden">
                  {sensoresCercanos.length > 0 ? (
                    <MapContainer
                      center={[20.3880, -99.9574]}
                      zoom={13}
                      style={{ height: '100%', width: '100%' }}
                      zoomControl={false}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                        attribution="© OpenStreetMap © CartoDB"
                      />
                      <MarkerClusterGroup chunkedLoading>
                        {sensoresCercanos.map(sensor => (
                          <Marker
                            key={sensor.id}
                            position={sensor.position}
                            icon={createCustomIcon(sensor.status, sensor.type)}
                          >
                            <Popup>
                              <SensorPopup sensor={sensor} />
                            </Popup>
                          </Marker>
                        ))}
                      </MarkerClusterGroup>
                    </MapContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center bg-gray-100 rounded-lg">
                      <p className="text-gray-500">No hay sensores en tu zona</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Columna Derecha - Distribución de reportes */}
            <div>
              <div className="bg-white rounded-xl p-6 shadow-brand-sm">
                <PieDistributionChart
                  data={getDistribucionReportes()}
                  title="Estado de Mis Reportes"
                  height={240}
                />
              </div>
            </div>
          </div>

          {/* Sección: Mis Reportes */}
          <div id="tour-mis-reportes" className="bg-white rounded-xl p-6 shadow-brand-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-extrabold text-dark">
                  Mis Reportes Ambientales
                </h2>
              </div>
              <button
                id="tour-nuevo-reporte"
                onClick={() => setShowNuevoReporte(true)}
                className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-brand-sm flex items-center gap-2"
              >
                <span className="text-lg">+</span>
                Nuevo Reporte
              </button>
            </div>

            {reportes.length > 0 ? (
              <div className="space-y-4">
                {reportes.map(r => (
                  <ReporteCard 
                    key={r.id || r.idSeguimiento} 
                    reporte={r} 
                    onVerDetalle={setSelectedDenuncia}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <ClipboardList className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-dark mb-2">
                  Aún no has creado reportes
                </h3>
                <p className="text-gray-500 mb-6">
                  Reporta situaciones ambientales en tu colonia
                </p>
                <button
                  onClick={() => setShowNuevoReporte(true)}
                  className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-600 transition-colors font-semibold flex items-center gap-2 mx-auto"
                >
                  <span className="text-lg">+</span>
                  Crear Mi Primer Reporte
                </button>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Modal para nueva denuncia */}
      <Modal
        isOpen={showNuevoReporte}
        onClose={() => setShowNuevoReporte(false)}
        title={<span className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-primary" aria-hidden="true" /> Nuevo Reporte Ambiental</span>}
        size="max-w-3xl"
      >
        <DenunciaForm
          onSuccess={handleReporteCreado}
          onCancel={() => setShowNuevoReporte(false)}
        />
      </Modal>

      {/* Modal para ver detalle de denuncia */}
      <Modal
        isOpen={!!selectedDenuncia}
        onClose={() => setSelectedDenuncia(null)}
        title={
          <span className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" aria-hidden="true" />
            Detalle de Denuncia
          </span>
        }
        size="max-w-lg"
      >
        <DetalleDenunciaModal 
          denuncia={selectedDenuncia} 
          onClose={() => setSelectedDenuncia(null)} 
        />
      </Modal>
    </div>
  )
}