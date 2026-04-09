// =====================================================
// GobiernoDashboard.jsx - CON ICONOS LUCIDE
// Todos los emojis reemplazados por iconos profesionales
// =====================================================
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/sections/Header'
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
  Settings
} from 'lucide-react'

// ── DATOS MOCK CONSOLIDADOS MUNICIPALES ──
const RESUMEN = {
  totalEmpresas: 20,
  totalSensores: 15,
  empresasCriticas: 4,
  reportesPendientes: 12,
  promedioMunicipal: 51.7,
}

const TOP_EMPRESAS = [
  { name: 'Fundidora Metales', pm25: 118 },
  { name: 'Cementera SJ', pm25: 125 },
  { name: 'Planta Automotriz', pm25: 110 },
  { name: 'Ladrillera', pm25: 90 },
  { name: 'Recicladora', pm25: 88 },
]

const EVOLUCION_ZONAS = [
  { date: '01 Feb', centro: 45, industrial: 92, verde: 18, sur: 40 },
  { date: '03 Feb', centro: 48, industrial: 95, verde: 16, sur: 42 },
  { date: '05 Feb', centro: 52, industrial: 88, verde: 20, sur: 45 },
  { date: '07 Feb', centro: 50, industrial: 90, verde: 18, sur: 43 },
  { date: '09 Feb', centro: 47, industrial: 92, verde: 19, sur: 41 },
]

const DIST_ZONAS = [
  { zona: 'Zona Ind. Norte', BUENO: 2, MODERADO: 3, ALTO: 4, CRITICO: 2 },
  { zona: 'Centro', BUENO: 5, MODERADO: 3, ALTO: 1, CRITICO: 0 },
  { zona: 'Zona Sur', BUENO: 1, MODERADO: 2, ALTO: 1, CRITICO: 1 },
  { zona: 'Oriente', BUENO: 0, MODERADO: 1, ALTO: 2, CRITICO: 1 },
]

const ESTADO_REPORTES = [
  { name: 'Pendiente', value: 5 },
  { name: 'En Atención', value: 4 },
  { name: 'Resuelto', value: 3 },
]

// ✅ StatCard ACTUALIZADO
const StatCard = ({ icon, label, value, sublabel, color = 'bg-primary' }) => (
  <div className="bg-white rounded-xl p-5 shadow-brand-sm border border-gray-100">
    <div className="flex items-start justify-between">
      {/* ✅ Icono como componente */}
      <div className="flex-shrink-0">{icon}</div>
      <div className={`${color} bg-opacity-10 px-3 py-1 rounded-lg`}>
        <span className={`text-2xl font-extrabold ${color.replace('bg-', 'text-')}`}>
          {value}
        </span>
      </div>
    </div>
    <p className="text-sm text-gray-600 font-semibold mt-3">{label}</p>
    {sublabel && <p className="text-xs text-gray-400 mt-1">{sublabel}</p>}
  </div>
)

export default function GobiernoDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-8">

          {/* ✅ Encabezado */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Building2 className="w-8 h-8 text-primary" />
                  <h1 className="text-3xl font-extrabold text-dark">
                    Panel Gubernamental
                  </h1>
                </div>
                <p className="text-gray-500">
                  {user?.departamento} · San Juan del Río
                </p>
              </div>
              
              <button
                onClick={() => navigate('/admin/empresas')}
                className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-brand-sm flex items-center gap-2"
              >
                <Settings className="w-5 h-5" />
                Administrar Empresas
              </button>
            </div>
          </div>

          {/* ✅ Tarjetas Resumen */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <StatCard 
              icon={<Factory className="w-8 h-8 text-blue-500" />} 
              label="Empresas" 
              value={RESUMEN.totalEmpresas} 
              color="bg-blue-500" 
            />
            <StatCard 
              icon={<MapPin className="w-8 h-8 text-teal-500" />} 
              label="Sensores Activos" 
              value={RESUMEN.totalSensores} 
              color="bg-teal-500" 
            />
            <StatCard 
              icon={<AlertOctagon className="w-8 h-8 text-red-500" />} 
              label="Críticas" 
              value={RESUMEN.empresasCriticas} 
              sublabel="Requieren acción" 
              color="bg-red-500" 
            />
            <StatCard 
              icon={<ClipboardList className="w-8 h-8 text-orange-500" />} 
              label="Reportes" 
              value={RESUMEN.reportesPendientes} 
              sublabel="Pendientes" 
              color="bg-orange-500" 
            />
            <StatCard 
              icon={<Thermometer className="w-8 h-8 text-yellow-500" />} 
              label={`${RESUMEN.promedioMunicipal} µg/m³`} 
              sublabel="Promedio PM2.5" 
              color="bg-yellow-500" 
            />
          </div>

          {/* Grid Gráficas Principales */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            
            {/* ✅ Top Empresas */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Top 5 Empresas Contaminantes (PM2.5)</h3>
              </div>
              <ComparisonBarChart
                data={TOP_EMPRESAS}
                dataKey="pm25"
                title=""
                height={300}
              />
            </div>

            {/* ✅ Evolución por Zonas */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Evolución PM2.5 por Zona</h3>
              </div>
              <MultiLineChart
                data={EVOLUCION_ZONAS}
                title=""
                lines={[
                  { dataKey: 'industrial', name: 'Industrial' },
                  { dataKey: 'centro', name: 'Centro' },
                  { dataKey: 'sur', name: 'Sur' },
                  { dataKey: 'verde', name: 'Verde' },
                ]}
                height={300}
              />
            </div>

            {/* ✅ Distribución por Zona */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Empresas por Zona y Estado</h3>
              </div>
              <StackedBarChart
                data={DIST_ZONAS}
                title=""
                height={300}
              />
            </div>

            {/* ✅ Estado Reportes */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <ClipboardList className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Estado de Reportes Ciudadanos</h3>
              </div>
              <PieDistributionChart
                data={ESTADO_REPORTES}
                title=""
                height={300}
              />
            </div>
          </div>

          {/* ✅ Acceso Rápido */}
          <div className="grid md:grid-cols-3 gap-6">
            <button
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