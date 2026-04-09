// =====================================================
// EmpresaDashboard.jsx - CON ICONOS LUCIDE
// Todos los emojis reemplazados por iconos profesionales
// =====================================================
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import Header from '../components/sections/Header'
import Modal from '../components/Modal'
import {
  MultiLineChart,
  MultiPollutantRadar,
  ThresholdAreaChart,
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
  FileDown
} from 'lucide-react'

// ── DATOS MOCK DE LA EMPRESA ──
const EVOLUCION_MENSUAL = [
  { date: '15 Ene', pm25: 95, pm10: 142, o3: 65 },
  { date: '22 Ene', pm25: 105, pm10: 158, o3: 68 },
  { date: '29 Ene', pm25: 112, pm10: 165, o3: 72 },
  { date: '05 Feb', pm25: 110, pm10: 165, o3: 70 },
  { date: '12 Feb', pm25: 108, pm10: 162, o3: 68 },
]

const PERFIL_CONTAMINANTES = [
  { subject: 'PM2.5', actual: 110, limite: 45 },
  { subject: 'PM10', actual: 165, limite: 75 },
  { subject: 'O₃', actual: 70, limite: 95 },
  { subject: 'NO₂', actual: 55, limite: 100 },
  { subject: 'CO', actual: 3, limite: 9 },
  { subject: 'SO₂', actual: 22, limite: 75 },
]

const COMPARATIVA_SECTOR = [
  { name: 'Nuestra Empresa', pm25: 110 },
  { name: 'Promedio Sector', pm25: 78 },
  { name: 'Límite OMS', pm25: 45 },
]

const REPORTES_CIUDADANOS = [
  {
    id: 'REP-001',
    titulo: 'Emisiones nocturnas de humo',
    descripcion: 'Vecinos reportan que la planta aumenta emisiones durante la noche',
    fecha: '2026-02-08',
    estado: 'En Investigación',
    prioridad: 'ALTA',
  },
  {
    id: 'REP-007',
    titulo: 'Camiones sin verificación',
    descripcion: 'Vehículos de la empresa circulan con humo negro visible',
    fecha: '2026-02-04',
    estado: 'Atendido',
    prioridad: 'MEDIA',
  },
]

// ── COMPONENTES AUXILIARES ──

// ✅ MetricCard ACTUALIZADO
const MetricCard = ({ icon, label, value, unit, status, threshold }) => {
  const statusColors = {
    CRITICO: 'bg-red-500',
    ALTO: 'bg-orange-500',
    MODERADO: 'bg-yellow-500',
    BUENO: 'bg-green-500',
  }

  const percentage = threshold ? Math.min((value / threshold) * 100, 150) : 0

  return (
    <div className="bg-white rounded-xl p-5 shadow-brand-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        {/* ✅ Icono como componente */}
        <div className="flex-shrink-0">{icon}</div>
        
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
          status === 'CRITICO' ? 'bg-red-100 text-red-700' :
          status === 'ALTO' ? 'bg-orange-100 text-orange-700' :
          status === 'MODERADO' ? 'bg-yellow-100 text-yellow-700' :
          'bg-green-100 text-green-700'
        }`}>
          {status}
        </span>
      </div>
      
      <div className="text-3xl font-extrabold text-dark mb-1">
        {value} <span className="text-base text-gray-500 font-normal">{unit}</span>
      </div>
      
      <p className="text-sm text-gray-600 mb-3">{label}</p>

      {threshold && (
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

// ✅ ReporteCard ACTUALIZADO
const ReporteCard = ({ reporte }) => {
  const estadoConfig = {
    'En Investigación': { 
      color: 'bg-blue-100 text-blue-700', 
      icon: <Search className="w-3 h-3 inline" /> 
    },
    'Atendido': { 
      color: 'bg-green-100 text-green-700', 
      icon: <CheckCircle2 className="w-3 h-3 inline" /> 
    },
    'Pendiente': { 
      color: 'bg-yellow-100 text-yellow-700', 
      icon: <Clock className="w-3 h-3 inline" /> 
    },
  }

  const cfg = estadoConfig[reporte.estado]

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 hover:border-primary transition-all">
      <div className="flex items-start justify-between mb-2">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${cfg.color} flex items-center gap-1`}>
          {cfg.icon} {reporte.estado}
        </span>
        <span className="text-xs text-gray-400">{reporte.fecha}</span>
      </div>
      
      <h4 className="font-bold text-dark mb-1">{reporte.titulo}</h4>
      <p className="text-sm text-gray-600 mb-3">{reporte.descripcion}</p>
      
      <div className="text-xs text-gray-400">ID: {reporte.id}</div>
    </div>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function EmpresaDashboard() {
  const { user } = useAuth()
  const empresa = user?.empresaData

  const [showReportModal, setShowReportModal] = useState(false)
  const [feedbackModal, setFeedbackModal] = useState({ open: false, message: '' })

  if (!empresa) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Error: No se encontraron datos de la empresa</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-8">

          {/* ✅ Encabezado de Empresa - ACTUALIZADO */}
          <div className="bg-gradient-brand text-white rounded-2xl p-8 mb-8 shadow-brand-lg">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-extrabold mb-2">
                  {empresa.razonSocial}
                </h1>
                <div className="flex flex-wrap gap-3 text-sm text-white/90">
                  <span className="flex items-center gap-1">
                    <Factory className="w-4 h-4" /> {empresa.giro}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {empresa.direccion}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-4 h-4" /> {empresa.telefono}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="w-4 h-4" /> RFC: {empresa.rfc}
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-lg ${
                  empresa.status === 'CRITICO' ? 'bg-red-500' :
                  empresa.status === 'ALTO' ? 'bg-orange-500' :
                  empresa.status === 'MODERADO' ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}>
                  {empresa.status === 'CRITICO' && <AlertOctagon className="w-5 h-5" />}
                  {empresa.status === 'ALTO' && <AlertTriangle className="w-5 h-5" />}
                  {empresa.status === 'MODERADO' && <AlertTriangle className="w-5 h-5" />}
                  {empresa.status === 'BUENO' && <CheckCircle2 className="w-5 h-5" />}
                  {empresa.status}
                </div>
                <p className="text-white/70 text-xs mt-2">
                  Estado ambiental actual
                </p>
              </div>
            </div>
          </div>

          {/* ✅ Tarjetas de Métricas - ACTUALIZADAS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <MetricCard
              icon={<Droplets className="w-8 h-8 text-gray-500" />}
              label="PM2.5 - Partículas Finas"
              value={empresa.pm25}
              unit="µg/m³"
              status={empresa.pm25 > 100 ? 'CRITICO' : empresa.pm25 > 75 ? 'ALTO' : empresa.pm25 > 45 ? 'MODERADO' : 'BUENO'}
              threshold={45}
            />
            <MetricCard
              icon={<Wind className="w-8 h-8 text-gray-500" />}
              label="PM10 - Partículas Gruesas"
              value={empresa.pm10}
              unit="µg/m³"
              status={empresa.pm10 > 150 ? 'CRITICO' : empresa.pm10 > 100 ? 'ALTO' : empresa.pm10 > 75 ? 'MODERADO' : 'BUENO'}
              threshold={75}
            />
            <MetricCard
              icon={<Cloud className="w-8 h-8 text-gray-500" />}
              label="O₃ - Ozono Troposférico"
              value={empresa.o3}
              unit="ppb"
              status={empresa.o3 > 120 ? 'CRITICO' : empresa.o3 > 95 ? 'ALTO' : empresa.o3 > 70 ? 'MODERADO' : 'BUENO'}
              threshold={95}
            />
          </div>

          {/* Grid de Gráficas */}
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            
            {/* ✅ Evolución Temporal */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Evolución de Emisiones (Últimas 5 semanas)</h3>
              </div>
              <MultiLineChart
                data={EVOLUCION_MENSUAL}
                title=""
                lines={[
                  { dataKey: 'pm25', name: 'PM2.5' },
                  { dataKey: 'pm10', name: 'PM10' },
                  { dataKey: 'o3', name: 'O₃' },
                ]}
                height={280}
              />
              <p className="text-xs text-gray-500 mt-3">
                Mediciones semanales de sus sensores asignados
              </p>
            </div>

            {/* ✅ Perfil Multi-Contaminante */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Perfil de Contaminantes vs Límites</h3>
              </div>
              <MultiPollutantRadar
                data={PERFIL_CONTAMINANTES}
                title=""
                height={280}
              />
              <p className="text-xs text-gray-500 mt-3">
                Comparación actual vs límites normativos (NOM/OMS)
              </p>
            </div>

            {/* ✅ Comparativa con Sector */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Comparativa PM2.5 - Sector Automotriz</h3>
              </div>
              <ComparisonBarChart
                data={COMPARATIVA_SECTOR}
                dataKey="pm25"
                title=""
                height={280}
              />
            </div>

            {/* ✅ Acciones Recomendadas */}
            <div className="bg-white rounded-xl p-6 shadow-brand-sm">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-dark">Acciones Recomendadas</h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                  <AlertOctagon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-red-700 text-sm">Urgente: Reducir PM2.5</p>
                    <p className="text-xs text-red-600">
                      Sus niveles superan en 144% el límite OMS. Implementar filtros HEPA.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-orange-50 border-l-4 border-orange-500 rounded">
                  <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-orange-700 text-sm">Importante: Reducir PM10</p>
                    <p className="text-xs text-orange-600">
                      Niveles altos. Revisar sistemas de control de polvo.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
                  <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-blue-700 text-sm">Recomendación: Monitoreo NOx</p>
                    <p className="text-xs text-blue-600">
                      Considerar instalar sensores adicionales de óxidos de nitrógeno.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ✅ Reportes Ciudadanos */}
          <div className="bg-white rounded-xl p-6 shadow-brand-sm mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-extrabold text-dark">
                  Reportes Ciudadanos sobre su Empresa
                </h2>
              </div>
              <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-bold">
                {REPORTES_CIUDADANOS.length} activos
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {REPORTES_CIUDADANOS.map(r => (
                <ReporteCard key={r.id} reporte={r} />
              ))}
            </div>

            {REPORTES_CIUDADANOS.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-3" />
                <p className="text-gray-500">No hay reportes ciudadanos pendientes</p>
              </div>
            )}
          </div>

          {/* ✅ Generar Reporte Regulatorio */}
          <div className="bg-gradient-to-r from-primary to-dark text-white rounded-xl p-8 shadow-brand-lg">
            <div className="flex items-center justify-between">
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

          {/* Modal Generar Reporte — usa componente Modal reutilizable */}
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

          {/* Modal de Feedback — reemplaza alert() nativo */}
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