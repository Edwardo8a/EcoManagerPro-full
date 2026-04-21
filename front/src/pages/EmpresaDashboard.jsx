// =====================================================
// EmpresaDashboard.jsx - VERSIÓN CON API REAL
// Todos los datos vienen del backend (Supabase)
// =====================================================
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/authContext'
import Header from '../components/sections/Header'
import Modal from '../components/Modal'
import OnboardingTour, { tourStorageKey } from '../components/OnboardingTour'
import {
  MultiLineChart,
  MultiPollutantRadar,
  ComparisonBarChart
} from '../components/ChartComponents'

// ✅ IMPORTS DE ICONOS LUCIDE
import {
  Factory,
  MapPin,
  Phone,
  FileText,
  Wind,
  Cloud,
  Droplets,
  TrendingUp,
  Target,
  BarChart3,
  AlertTriangle,
  AlertOctagon,
  Info,
  Search,
  CheckCircle2,
  Clock,
  ClipboardList,
  FileDown,
  RefreshCw,
  ShieldAlert,
  Gauge,
} from 'lucide-react'

// ── COMPONENTES AUXILIARES ──

const MetricCard = ({ icon, label, value, unit, status, threshold, loading = false }) => {
  const statusColors = {
    CRITICO: 'bg-red-500',
    ALTO: 'bg-orange-500',
    MODERADO: 'bg-yellow-500',
    BUENO: 'bg-green-500',
  }

  const percentage = threshold && value ? Math.min((value / threshold) * 100, 150) : 0

  return (
    <div className="bg-white rounded-xl p-5 shadow-brand-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex-shrink-0">{icon}</div>
        
        {loading ? (
          <div className="w-16 h-8 bg-gray-200 animate-pulse rounded" />
        ) : (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${
            status === 'CRITICO' ? 'bg-red-100 text-red-700' :
            status === 'ALTO' ? 'bg-orange-100 text-orange-700' :
            status === 'MODERADO' ? 'bg-yellow-100 text-yellow-700' :
            'bg-green-100 text-green-700'
          }`}>
            {status}
          </span>
        )}
      </div>
      
      {loading ? (
        <div className="h-10 w-24 bg-gray-200 animate-pulse rounded mb-1" />
      ) : (
        <div className="text-3xl font-extrabold text-dark mb-1">
          {value} <span className="text-base text-gray-500 font-normal">{unit}</span>
        </div>
      )}
      
      <p className="text-sm text-gray-600 mb-3">{label}</p>

      {threshold && !loading && (
        <>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full ${statusColors[status]} transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Límite: {threshold} {unit}
          </p>
        </>
      )}
    </div>
  )
}

const ReporteCard = ({ reporte, loading = false }) => {
  const estadoConfig = {
    'nueva': { color: 'bg-blue-100 text-blue-700', icon: <Search className="w-3 h-3 inline" />, label: 'Nueva' },
    'pendiente': { color: 'bg-blue-100 text-blue-700', icon: <Search className="w-3 h-3 inline" />, label: 'Pendiente' },
    'en_proceso': { color: 'bg-yellow-100 text-yellow-700', icon: <Clock className="w-3 h-3 inline" />, label: 'En Proceso' },
    'atendida': { color: 'bg-green-100 text-green-700', icon: <CheckCircle2 className="w-3 h-3 inline" />, label: 'Atendida' },
    'cerrada': { color: 'bg-gray-100 text-gray-700', icon: <CheckCircle2 className="w-3 h-3 inline" />, label: 'Cerrada' },
  }

  const estadoKey = reporte?.estado?.toLowerCase() || 'pendiente'
  const cfg = estadoConfig[estadoKey] || estadoConfig.pendiente

  if (loading) {
    return (
      <div className="bg-white rounded-lg p-4 border border-gray-200">
        <div className="h-4 w-24 bg-gray-200 animate-pulse rounded mb-2" />
        <div className="h-5 w-3/4 bg-gray-200 animate-pulse rounded mb-2" />
        <div className="h-4 w-full bg-gray-200 animate-pulse rounded" />
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 hover:border-primary transition-all">
      <div className="flex items-start justify-between mb-2">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${cfg.color} flex items-center gap-1`}>
          {cfg.icon} {cfg.label}
        </span>
        <span className="text-xs text-gray-400">{new Date(reporte.created_at).toLocaleDateString()}</span>
      </div>
      
      <h4 className="font-bold text-dark mb-1">{reporte.tipo}</h4>
      <p className="text-sm text-gray-600 mb-3">{reporte.descripcion?.substring(0, 100)}...</p>
      
      <div className="text-xs text-gray-400">ID: {reporte.idSeguimiento || reporte.folio}</div>
    </div>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function EmpresaDashboard() {
  const { user } = useAuth()
  
  const [loading, setLoading] = useState(true)
  const [empresaData, setEmpresaData] = useState(null)
  const [metricas, setMetricas] = useState(null)
  const [reportes, setReportes] = useState([])
  const [evolucionData, setEvolucionData] = useState([])
  const [comparativaData, setComparativaData] = useState([])
  const [showReportModal, setShowReportModal] = useState(false)
  const [feedbackModal, setFeedbackModal] = useState({ open: false, message: '' })
  const [tourRun, setTourRun] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  // Cargar datos reales
  const loadData = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      
      // 1. Obtener datos de la empresa (desde el usuario)
      const empresaId = user?.empresa_id
      if (!empresaId) {
        console.warn('No hay empresa_id asociada al usuario')
        setLoading(false)
        return
      }

      // 2. Obtener métricas de la empresa (sensores y últimas mediciones)
      const metricsResponse = await fetch(`/api/empresas/${empresaId}/metricas`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (metricsResponse.ok) {
        const data = await metricsResponse.json()
        setEmpresaData(data.empresa)
        setMetricas(data.metricas)
        setEvolucionData(data.evolucion || [])
        setComparativaData(data.comparativa || [])
      } else {
        console.error('Error cargando métricas:', metricsResponse.status)
      }

      // 3. Obtener reportes ciudadanos relacionados con la empresa
      const reportesResponse = await fetch(`/api/empresas/${empresaId}/reportes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (reportesResponse.ok) {
        const data = await reportesResponse.json()
        setReportes(data.reportes || [])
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

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (!localStorage.getItem(tourStorageKey('empresa')) && !loading) {
      const t = setTimeout(() => setTourRun(true), 600)
      return () => clearTimeout(t)
    }
  }, [loading])

  // Preparar datos para el gráfico radar (perfil de contaminantes)
  const getRadarData = () => {
    if (!metricas) return []
    return [
      { subject: 'PM2.5', actual: metricas.pm25 || 0, limite: 45 },
      { subject: 'PM10', actual: metricas.pm10 || 0, limite: 75 },
      { subject: 'O₃', actual: metricas.o3 || 0, limite: 95 },
      { subject: 'NO₂', actual: metricas.no2 || 0, limite: 100 },
      { subject: 'CO', actual: metricas.co || 0, limite: 9 },
      { subject: 'SO₂', actual: metricas.so2 || 0, limite: 75 },
    ]
  }

  // Determinar acciones recomendadas basadas en métricas
  const getAccionesRecomendadas = () => {
    const acciones = []
    if (metricas?.pm25 > 90) {
      acciones.push({
        nivel: 'urgente',
        titulo: 'Urgente: Reducir PM2.5',
        mensaje: `Sus niveles de PM2.5 (${metricas.pm25} µg/m³) superan en ${Math.round((metricas.pm25 / 45) * 100)}% el límite OMS. Implementar filtros HEPA.`
      })
    } else if (metricas?.pm25 > 45) {
      acciones.push({
        nivel: 'importante',
        titulo: 'Importante: Monitorear PM2.5',
        mensaje: `Sus niveles de PM2.5 (${metricas.pm25} µg/m³) están por encima del límite recomendado.`
      })
    }

    if (metricas?.pm10 > 100) {
      acciones.push({
        nivel: 'importante',
        titulo: 'Reducir PM10',
        mensaje: 'Niveles altos de partículas gruesas. Revisar sistemas de control de polvo.'
      })
    }

    if (acciones.length === 0) {
      acciones.push({
        nivel: 'normal',
        titulo: 'Mantenimiento preventivo',
        mensaje: 'Sus niveles están dentro de lo permitido. Continúe con las buenas prácticas.'
      })
    }

    return acciones
  }

  const acciones = getAccionesRecomendadas()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container-custom py-8 text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500">Cargando datos de la empresa...</p>
        </div>
      </div>
    )
  }

  if (!empresaData && !loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container-custom py-8 text-center">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 max-w-md mx-auto">
            <ShieldAlert className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-dark mb-2">No hay empresa asociada</h2>
            <p className="text-gray-500">
              Tu cuenta no tiene una empresa asociada. Contacta al administrador.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <OnboardingTour rol="empresa" run={tourRun} onFinish={() => setTourRun(false)} />
      <Header onRestartTour={() => { setTourRun(false); setTimeout(() => setTourRun(true), 100) }} />

      <main>
        <div className="container-custom py-8">

          {/* Encabezado de Empresa */}
          <div className="bg-gradient-brand text-white rounded-2xl p-8 mb-8 shadow-brand-lg">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-extrabold">
                    {empresaData?.nombre || empresaData?.razon_social || 'Mi Empresa'}
                  </h1>
                  <button
                    onClick={refreshData}
                    disabled={refreshing}
                    className="flex items-center gap-2 px-3 py-1 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-3 text-sm text-white/90">
                  <span className="flex items-center gap-1">
                    <Factory className="w-4 h-4" /> {empresaData?.giro || 'No especificado'}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {empresaData?.direccion || 'Sin dirección'}
                  </span>
                  {empresaData?.telefono && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" /> {empresaData.telefono}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <FileText className="w-4 h-4" /> RFC: {empresaData?.rfc || 'N/A'}
                  </span>
                </div>
              </div>
              
              <div id="tour-badge-aqi" className="text-right">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-lg ${
                  metricas?.status === 'CRITICO' ? 'bg-red-500' :
                  metricas?.status === 'ALTO' ? 'bg-orange-500' :
                  metricas?.status === 'MODERADO' ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}>
                  {metricas?.status === 'CRITICO' && <AlertOctagon className="w-5 h-5" />}
                  {metricas?.status === 'ALTO' && <AlertTriangle className="w-5 h-5" />}
                  {metricas?.status === 'MODERADO' && <AlertTriangle className="w-5 h-5" />}
                  {metricas?.status === 'BUENO' && <CheckCircle2 className="w-5 h-5" />}
                  {metricas?.status || 'BUENO'}
                </div>
                <p className="text-white/70 text-xs mt-2">
                  Estado ambiental actual
                </p>
              </div>
            </div>
          </div>

          {/* Tarjetas de Métricas */}
          <div id="tour-metricas" className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <MetricCard
              icon={<Droplets className="w-8 h-8 text-gray-500" />}
              label="PM2.5 - Partículas Finas"
              value={metricas?.pm25 || 0}
              unit="µg/m³"
              status={metricas?.pm25 > 100 ? 'CRITICO' : metricas?.pm25 > 75 ? 'ALTO' : metricas?.pm25 > 45 ? 'MODERADO' : 'BUENO'}
              threshold={45}
              loading={!metricas}
            />
            <MetricCard
              icon={<Wind className="w-8 h-8 text-gray-500" />}
              label="PM10 - Partículas Gruesas"
              value={metricas?.pm10 || 0}
              unit="µg/m³"
              status={metricas?.pm10 > 150 ? 'CRITICO' : metricas?.pm10 > 100 ? 'ALTO' : metricas?.pm10 > 75 ? 'MODERADO' : 'BUENO'}
              threshold={75}
              loading={!metricas}
            />
            <MetricCard
              icon={<Cloud className="w-8 h-8 text-gray-500" />}
              label="O₃ - Ozono Troposférico"
              value={metricas?.o3 || 0}
              unit="ppb"
              status={metricas?.o3 > 120 ? 'CRITICO' : metricas?.o3 > 95 ? 'ALTO' : metricas?.o3 > 70 ? 'MODERADO' : 'BUENO'}
              threshold={95}
              loading={!metricas}
            />
          </div>

          {/* Grid de Gráficas */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            
            {/* Evolución Temporal */}
            <div id="tour-grafico-evolucion" className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Evolución de Emisiones (Últimas semanas)</h3>
              </div>
              {evolucionData.length > 0 ? (
                <MultiLineChart
                  data={evolucionData}
                  title=""
                  lines={[
                    { dataKey: 'pm25', name: 'PM2.5' },
                    { dataKey: 'pm10', name: 'PM10' },
                    { dataKey: 'o3', name: 'O₃' },
                  ]}
                  height={280}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Gauge className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay datos históricos disponibles</p>
                </div>
              )}
              <p className="text-xs text-gray-500 mt-3">
                Mediciones de sensores asignados a su empresa
              </p>
            </div>

            {/* Perfil Multi-Contaminante */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Perfil de Contaminantes vs Límites</h3>
              </div>
              <MultiPollutantRadar
                data={getRadarData()}
                title=""
                height={280}
              />
              <p className="text-xs text-gray-500 mt-3">
                Comparación actual vs límites normativos (NOM/OMS)
              </p>
            </div>

            {/* Comparativa con Sector */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Comparativa PM2.5 - Sector</h3>
              </div>
              {comparativaData.length > 0 ? (
                <ComparisonBarChart
                  data={comparativaData}
                  dataKey="pm25"
                  title=""
                  height={280}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay datos comparativos disponibles</p>
                </div>
              )}
            </div>

            {/* Acciones Recomendadas */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Acciones Recomendadas</h3>
              </div>
              <div className="space-y-3">
                {acciones.map((accion, idx) => (
                  <div key={idx} className={`flex items-start gap-3 p-3 rounded border-l-4 ${
                    accion.nivel === 'urgente' ? 'bg-red-50 border-red-500' :
                    accion.nivel === 'importante' ? 'bg-orange-50 border-orange-500' :
                    'bg-blue-50 border-blue-500'
                  }`}>
                    {accion.nivel === 'urgente' && <AlertOctagon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
                    {accion.nivel === 'importante' && <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />}
                    {accion.nivel === 'normal' && <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />}
                    <div>
                      <p className={`font-bold text-sm ${
                        accion.nivel === 'urgente' ? 'text-red-700' :
                        accion.nivel === 'importante' ? 'text-orange-700' :
                        'text-blue-700'
                      }`}>{accion.titulo}</p>
                      <p className="text-xs text-gray-600">{accion.mensaje}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Reportes Ciudadanos */}
          <div className="bg-white rounded-xl p-6 shadow-brand-sm mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-extrabold text-dark">
                  Reportes Ciudadanos sobre su Empresa
                </h2>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                reportes.length > 0 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
              }`}>
                {reportes.length} {reportes.length === 1 ? 'activo' : 'activos'}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {reportes.map(r => (
                <ReporteCard key={r.id || r.idSeguimiento} reporte={r} />
              ))}
            </div>

            {reportes.length === 0 && !loading && (
              <div className="text-center py-8">
                <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-3" />
                <p className="text-gray-500">No hay reportes ciudadanos pendientes</p>
                <p className="text-xs text-gray-400 mt-1">Mantén tus emisiones bajo control</p>
              </div>
            )}
          </div>

          {/* Generar Reporte Regulatorio */}
          <div className="bg-gradient-to-r from-primary to-dark text-white rounded-xl p-8 shadow-brand-lg">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <FileDown className="w-8 h-8" />
                <div>
                  <h3 className="text-2xl font-bold mb-2">
                    Generar Reporte Regulatorio
                  </h3>
                  <p className="text-white/90">
                    Descarga reportes oficiales de emisiones para presentar ante autoridades
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(true)}
                className="bg-white text-primary hover:bg-white/90 font-bold px-8 py-3 rounded-lg transition-colors shadow-xl flex items-center gap-2"
              >
                <FileDown className="w-5 h-5" />
                Generar Reporte
              </button>
            </div>
          </div>

          {/* Modal Generar Reporte */}
          <Modal
            isOpen={showReportModal}
            onClose={() => setShowReportModal(false)}
            title={
              <span className="flex items-center gap-2">
                <FileDown className="w-5 h-5 text-primary" aria-hidden="true" />
                Generar Reporte Regulatorio
              </span>
            }
            size="max-w-md"
          >
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Periodo
                </label>
                <select className="w-full border border-gray-200 rounded-lg px-4 py-3">
                  <option>Febrero 2026</option>
                  <option>Enero 2026</option>
                  <option>Diciembre 2025</option>
                  <option>Último trimestre</option>
                  <option>Último año</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Formato
                </label>
                <select className="w-full border border-gray-200 rounded-lg px-4 py-3">
                  <option>PDF - Reporte Ejecutivo</option>
                  <option>Excel - Datos Detallados</option>
                  <option>CSV - Base de Datos</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-dark font-bold py-3 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setShowReportModal(false)
                  setFeedbackModal({ open: true, message: 'Reporte generado exitosamente.' })
                }}
                className="flex-1 bg-primary hover:bg-primary-600 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <FileDown className="w-5 h-5" aria-hidden="true" />
                Descargar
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
        </div>
      </main>
    </div>
  )
}