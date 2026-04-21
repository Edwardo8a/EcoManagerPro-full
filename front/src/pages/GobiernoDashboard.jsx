// =====================================================
// GobiernoDashboard.jsx - VERSIÓN CON API REAL
// Todos los datos vienen del backend (Supabase)
// =====================================================
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import Header from '../components/sections/Header'
import OnboardingTour, { tourStorageKey } from '../components/OnboardingTour'
import { 
  StackedBarChart,
  ComparisonBarChart,
  MultiLineChart,
  PieDistributionChart,
} from '../components/ChartComponents'

// ✅ IMPORTS DE ICONOS LUCIDE
import {
  Building2,
  Factory,
  MapPin,
  AlertOctagon,
  ClipboardList,
  Thermometer,
  Trophy,
  TrendingUp,
  BarChart3,
  Map,
  Settings,
  Users,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from 'lucide-react'

// ── COMPONENTES AUXILIARES ──

const StatCard = ({ icon, label, value, sublabel, color = 'bg-primary', loading = false }) => (
  <div className="bg-white rounded-xl p-5 shadow-brand-sm border border-gray-100">
    <div className="flex items-start justify-between">
      <div className="flex-shrink-0">{icon}</div>
      <div className={`${color} bg-opacity-10 px-3 py-1 rounded-lg`}>
        {loading ? (
          <div className="w-12 h-8 bg-gray-200 animate-pulse rounded" />
        ) : (
          <span className={`text-2xl font-extrabold ${color.replace('bg-', 'text-')}`}>
            {value}
          </span>
        )}
      </div>
    </div>
    <p className="text-sm text-gray-600 font-semibold mt-3">{label}</p>
    {sublabel && <p className="text-xs text-gray-400 mt-1">{sublabel}</p>}
  </div>
)

// ── COMPONENTE PRINCIPAL ──
export default function GobiernoDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tourRun, setTourRun] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  // Estado para datos reales
  const [resumen, setResumen] = useState({
    totalEmpresas: 0,
    totalSensores: 0,
    empresasCriticas: 0,
    reportesPendientes: 0,
    promedioMunicipal: 0,
  })
  const [topEmpresas, setTopEmpresas] = useState([])
  const [evolucionZonas, setEvolucionZonas] = useState([])
  const [distZonas, setDistZonas] = useState([])
  const [estadoReportes, setEstadoReportes] = useState([])
  const [sensoresPorZona, setSensoresPorZona] = useState([])

  // Cargar datos reales
  const loadData = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      
      // 1. Obtener resumen municipal
      const resumenRes = await fetch('/api/gobierno/resumen', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (resumenRes.ok) {
        const data = await resumenRes.json()
        setResumen(data.resumen)
      }
      
      // 2. Obtener top empresas contaminantes
      const topRes = await fetch('/api/gobierno/top-empresas?limit=5', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (topRes.ok) {
        const data = await topRes.json()
        setTopEmpresas(data.empresas || [])
      }
      
      // 3. Obtener evolución por zonas
      const evolucionRes = await fetch('/api/gobierno/evolucion-por-zona', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (evolucionRes.ok) {
        const data = await evolucionRes.json()
        setEvolucionZonas(data.evolucion || [])
      }
      
      // 4. Obtener distribución de empresas por zona y estado
      const distRes = await fetch('/api/gobierno/distribucion-por-zona', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (distRes.ok) {
        const data = await distRes.json()
        setDistZonas(data.distribucion || [])
      }
      
      // 5. Obtener estado de reportes ciudadanos
      const reportesRes = await fetch('/api/gobierno/estado-reportes', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (reportesRes.ok) {
        const data = await reportesRes.json()
        setEstadoReportes(data.estados || [])
      }
      
      // 6. Obtener sensores por zona
      const sensoresRes = await fetch('/api/gobierno/sensores-por-zona', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (sensoresRes.ok) {
        const data = await sensoresRes.json()
        setSensoresPorZona(data.sensores || [])
      }
      
    } catch (error) {
      console.error('Error cargando datos del gobierno:', error)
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

  // Activar tour automáticamente la primera vez
  useEffect(() => {
    if (!localStorage.getItem(tourStorageKey('gobierno')) && !loading) {
      const t = setTimeout(() => setTourRun(true), 600)
      return () => clearTimeout(t)
    }
  }, [loading])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container-custom py-8 text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-gray-500">Cargando datos municipales...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <OnboardingTour rol="gobierno" run={tourRun} onFinish={() => setTourRun(false)} />
      <Header onRestartTour={() => { setTourRun(false); setTimeout(() => setTourRun(true), 100) }} />

      <main>
        <div className="container-custom py-8">

          {/* Encabezado */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-extrabold text-dark">
                  Panel Gubernamental
                </h1>
              </div>
              <p className="text-gray-500">
                {user?.departamento || 'Secretaría de Medio Ambiente'} · San Juan del Río
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={refreshData}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="text-sm">Actualizar</span>
              </button>
              <button
                onClick={() => navigate('/admin/empresas')}
                className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-brand-sm flex items-center gap-2"
              >
                <Settings className="w-5 h-5" />
                Administrar Empresas
              </button>
            </div>
          </div>

          {/* Tarjetas Resumen */}
          <div id="tour-stat-cards" className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <StatCard 
              icon={<Factory className="w-8 h-8 text-blue-500" />} 
              label="Empresas" 
              value={resumen.totalEmpresas} 
              color="bg-blue-500" 
            />
            <StatCard 
              icon={<MapPin className="w-8 h-8 text-teal-500" />} 
              label="Sensores Activos" 
              value={resumen.totalSensores} 
              color="bg-teal-500" 
            />
            <StatCard 
              icon={<AlertOctagon className="w-8 h-8 text-red-500" />} 
              label="Críticas" 
              value={resumen.empresasCriticas} 
              sublabel="Requieren acción" 
              color="bg-red-500" 
            />
            <StatCard 
              icon={<ClipboardList className="w-8 h-8 text-orange-500" />} 
              label="Reportes" 
              value={resumen.reportesPendientes} 
              sublabel="Pendientes" 
              color="bg-orange-500" 
            />
            <StatCard
              icon={<Thermometer className="w-8 h-8 text-yellow-500" />}
              label="Promedio PM2.5"
              value={resumen.promedioMunicipal}
              sublabel="µg/m³ — Promedio municipal"
              color="bg-yellow-500"
            />
          </div>

          {/* Grid Gráficas Principales */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            
            {/* Top Empresas Contaminantes */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Top 5 Empresas Contaminantes (PM2.5)</h3>
              </div>
              {topEmpresas.length > 0 ? (
                <ComparisonBarChart
                  data={topEmpresas}
                  dataKey="pm25"
                  title=""
                  height={300}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay datos de empresas disponibles</p>
                </div>
              )}
            </div>

            {/* Evolución por Zonas */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Evolución PM2.5 por Zona</h3>
              </div>
              {evolucionZonas.length > 0 ? (
                <MultiLineChart
                  data={evolucionZonas}
                  title=""
                  lines={[
                    { dataKey: 'industrial', name: 'Industrial' },
                    { dataKey: 'centro', name: 'Centro' },
                    { dataKey: 'sur', name: 'Sur' },
                    { dataKey: 'verde', name: 'Verde' },
                  ]}
                  height={300}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay datos de evolución disponibles</p>
                </div>
              )}
            </div>

            {/* Distribución por Zona y Estado Ambiental */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Empresas por Zona y Estado Ambiental</h3>
              </div>
              {distZonas.length > 0 ? (
                <StackedBarChart
                  data={distZonas}
                  title=""
                  height={300}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay datos de distribución disponibles</p>
                </div>
              )}
            </div>

            {/* Estado de Reportes Ciudadanos */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <ClipboardList className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Estado de Reportes Ciudadanos</h3>
              </div>
              {estadoReportes.length > 0 ? (
                <PieDistributionChart
                  data={estadoReportes}
                  title=""
                  height={300}
                />
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No hay reportes registrados</p>
                </div>
              )}
            </div>
          </div>

          {/* Acceso Rápido */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <button
              id="tour-gestion-empresas"
              onClick={() => navigate('/admin/empresas')}
              className="bg-white hover:shadow-brand-md rounded-xl p-6 text-left border-2 border-gray-200 hover:border-primary transition-all group"
            >
              <Factory className="w-12 h-12 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-dark text-lg mb-2">Gestión de Empresas</h3>
              <p className="text-sm text-gray-600">
                Crear, editar, dar de baja empresas contaminantes
              </p>
            </button>

            <button
              id="tour-gestion-usuarios"
              onClick={() => navigate('/admin/usuarios')}
              className="bg-white hover:shadow-brand-md rounded-xl p-6 text-left border-2 border-gray-200 hover:border-primary transition-all group"
            >
              <Users className="w-12 h-12 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-dark text-lg mb-2">Gestión de Usuarios</h3>
              <p className="text-sm text-gray-600">
                Administrar cuentas por rol, zona y estado
              </p>
            </button>

            <button
              onClick={() => navigate('/admin/denuncias')}
              className="bg-white hover:shadow-brand-md rounded-xl p-6 text-left border-2 border-gray-200 hover:border-primary transition-all group"
            >
              <ClipboardList className="w-12 h-12 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-dark text-lg mb-2">Reportes Ciudadanos</h3>
              <p className="text-sm text-gray-600">
                Revisar y dar seguimiento a quejas ambientales
              </p>
            </button>

            <button
              id="tour-mapa-consolidado"
              onClick={() => navigate('/mapa')}
              className="bg-white hover:shadow-brand-md rounded-xl p-6 text-left border-2 border-gray-200 hover:border-primary transition-all group"
            >
              <Map className="w-12 h-12 text-primary mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-dark text-lg mb-2">Mapa Consolidado</h3>
              <p className="text-sm text-gray-600">
                Vista completa de empresas y sensores municipales
              </p>
            </button>
          </div>

        </div>
      </main>
    </div>
  )
}