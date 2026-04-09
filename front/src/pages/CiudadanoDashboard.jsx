// =====================================================
// CiudadanoDashboard.jsx - CON ICONOS LUCIDE
// Todos los emojis reemplazados por iconos profesionales
// =====================================================
import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import { useAuth } from '../context/AuthContext'
import Header from '../components/sections/Header'
import { TimeSeriesChart, PieDistributionChart } from '../components/ChartComponents'
import Modal from '../components/Modal'
import DenunciaForm from '../components/DenunciaForm'
import { createCustomIcon, SensorPopup, SENSORS_DATA } from '../components/map/MapComponents'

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
} from 'lucide-react'

// ── DATOS MOCK ──
const MIS_REPORTES = [
  {
    id: 'REP-C001',
    titulo: 'Humo negro en colonia',
    descripcion: 'Se observa columna de humo negro proveniente de zona industrial.',
    fecha: '2026-02-10',
    estado: 'En Revisión',
    prioridad: 'ALTA',
    zona: 'Centro',
    respuesta: null,
  },
  {
    id: 'REP-C002',
    titulo: 'Polvo por construcción',
    descripcion: 'Exceso de polvo generado por obra cercana a mi domicilio.',
    fecha: '2026-02-05',
    estado: 'Resuelto',
    prioridad: 'MEDIA',
    zona: 'Centro',
    respuesta: 'Inspección realizada. Obra multada por incumplimiento de medidas.',
  },
  {
    id: 'REP-C003',
    titulo: 'Olor a químicos cerca de escuela',
    descripcion: 'Niños reportan mareos por olores fuertes durante el recreo.',
    fecha: '2026-01-28',
    estado: 'En Atención',
    prioridad: 'URGENTE',
    zona: 'Centro',
    respuesta: 'Inspector asignado. Investigación en curso.',
  },
]

const CALIDAD_AIRE_ZONA = [
  { date: '01 Feb', pm25: 32 },
  { date: '02 Feb', pm25: 38 },
  { date: '03 Feb', pm25: 45 },
  { date: '04 Feb', pm25: 42 },
  { date: '05 Feb', pm25: 50 },
  { date: '06 Feb', pm25: 48 },
  { date: '07 Feb', pm25: 40 },
]

const DISTRIBUCION_REPORTES = [
  { name: 'En Revisión', value: 1 },
  { name: 'En Atención', value: 1 },
  { name: 'Resuelto', value: 1 },
]

// ── COMPONENTES AUXILIARES ──

// ✅ StatCard ACTUALIZADO para recibir componentes React como icon
const StatCard = ({ icon, label, value, color = 'bg-primary' }) => {
  const isNumeric = typeof value === 'number' || !isNaN(value)
  
  return (
    <div className="bg-white rounded-xl p-6 shadow-brand-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        {/* ✅ Icono como componente React */}
        <div className="flex-shrink-0">{icon}</div>
        
        <div className={`${isNumeric ? 'w-12 h-12' : 'h-12 px-3 min-w-[48px]'} ${color} bg-opacity-10 rounded-lg flex items-center justify-center`}>
          <span className={`${isNumeric ? 'text-2xl' : 'text-sm'} font-extrabold ${color.replace('bg-', 'text-')} truncate`}>
            {value}
          </span>
        </div>
      </div>
      <p className="text-sm text-gray-600 font-semibold">{label}</p>
    </div>
  )
}

const ReporteCard = ({ reporte }) => {
  const estadoConfig = {
    'En Revisión': { 
      color: 'bg-blue-100 text-blue-700', 
      icon: <Search className="w-3 h-3 inline" />  // ✅ Icono Search
    },
    'En Atención': { 
      color: 'bg-yellow-100 text-yellow-700', 
      icon: <AlertTriangle className="w-3 h-3 inline" />  // ✅ Icono AlertTriangle
    },
    'Resuelto': { 
      color: 'bg-green-100 text-green-700', 
      icon: <CheckCircle2 className="w-3 h-3 inline" />  // ✅ Icono CheckCircle2
    },
  }

  const prioridadConfig = {
    URGENTE: 'bg-red-100 text-red-700 border-red-200',
    ALTA: 'bg-orange-100 text-orange-700 border-orange-200',
    MEDIA: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    BAJA: 'bg-gray-100 text-gray-700 border-gray-200',
  }

  const cfg = estadoConfig[reporte.estado]

  return (
    <div className="bg-white rounded-xl p-5 shadow-brand-sm border-l-4 border-primary hover:shadow-brand-md transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${cfg.color} flex items-center gap-1`}>
              {cfg.icon} {reporte.estado}
            </span>
            <span className={`text-xs font-bold px-2 py-1 rounded-full border ${prioridadConfig[reporte.prioridad]}`}>
              {reporte.prioridad}
            </span>
          </div>
          <h3 className="font-bold text-dark text-base mb-2">{reporte.titulo}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{reporte.descripcion}</p>
        </div>
      </div>

      {reporte.respuesta && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-semibold mb-1">Respuesta oficial:</p>
          <p className="text-sm text-gray-700">{reporte.respuesta}</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
        <span>ID: {reporte.id}</span>
        <span>{reporte.fecha}</span>
      </div>
    </div>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function CiudadanoDashboard() {
  const { user } = useAuth()
  
  const [showNuevoReporte, setShowNuevoReporte] = useState(false)
  const [reportes, setReportes] = useState(MIS_REPORTES)

  const handleReporteCreado = (response) => {
    console.log('✅ Reporte creado exitosamente:', response)
    
    const nuevoReporte = {
      id: response.idSeguimiento,
      titulo: response.tipo || 'Nuevo Reporte',
      descripcion: response.descripcion || '',
      fecha: new Date().toISOString().split('T')[0],
      estado: 'En Revisión',
      prioridad: 'ALTA',
      zona: user?.zone || 'Centro',
      respuesta: null,
    }
    
    setReportes(prev => [nuevoReporte, ...prev])
    setShowNuevoReporte(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-8">

          {/* Bienvenida */}
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-dark mb-1">
              Bienvenido, {user?.name} <Hand className="w-7 h-7 text-primary inline-block align-middle" aria-hidden="true" />
            </h1>
            <p className="text-gray-500">
              Tu zona: <strong className="text-dark">{user?.zone}</strong>
            </p>
          </div>

          {/* ✅ Tarjetas de Métricas CON ICONOS LUCIDE */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatCard 
              icon={<ClipboardList className="w-8 h-8 text-primary" />} 
              label="Mis Reportes" 
              value={reportes.length} 
              color="bg-primary" 
            />
            <StatCard 
              icon={<Thermometer className="w-8 h-8 text-yellow-500" />} 
              label="Calidad del Aire" 
              value="Moderada" 
              color="bg-yellow-500" 
            />
            <StatCard 
              icon={<AlertTriangle className="w-8 h-8 text-red-500" />} 
              label="Alertas Activas" 
              value={1} 
              color="bg-red-500" 
            />
            <StatCard 
              icon={<Leaf className="w-8 h-8 text-green-500" />} 
              label="Días con Aire Bueno" 
              value={12} 
              color="bg-green-500" 
            />
          </div>

          {/* Grid Principal */}
          <div className="grid lg:grid-cols-3 gap-6 mb-6">

            {/* Columna Izquierda - Gráficas */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Gráfica PM2.5 de la zona */}
              <div className="bg-white rounded-xl p-6 shadow-brand-sm">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <h3 className="font-bold text-dark">Calidad del Aire en tu Zona (Últimos 7 días)</h3>
                </div>
                <TimeSeriesChart
                  data={CALIDAD_AIRE_ZONA}
                  dataKey="pm25"
                  title=""
                  height={250}
                />
                <p className="text-xs text-gray-500 mt-3">
                  Promedio de sensores cercanos a {user?.zone}. Límite OMS: 45 µg/m³
                </p>
              </div>

              {/* Mini-mapa de sensores de la zona */}
              <div className="bg-white rounded-xl p-6 shadow-brand-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-dark">Sensores Cercanos a Ti</h3>
                  </div>
                  <span className="text-xs text-dark/50">
                    {SENSORS_DATA.filter(s => s.zone === (user?.zone || 'Centro')).length} sensores · zona {user?.zone}
                  </span>
                </div>
                {/* isolate + z-0 + relative crean un stacking context que confina los z-indexes internos de Leaflet */}
                <div className="isolate relative z-0 h-64 rounded-lg overflow-hidden">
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
                      {SENSORS_DATA
                        .filter(s => s.zone === (user?.zone || 'Centro'))
                        .map(sensor => (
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
                </div>
              </div>
            </div>

            {/* Columna Derecha - Distribución */}
            <div>
              <div className="bg-white rounded-xl p-6 shadow-brand-sm">
                <PieDistributionChart
                  data={DISTRIBUCION_REPORTES}
                  title="Estado de Mis Reportes"
                  height={240}
                />
              </div>
            </div>
          </div>

          {/* Sección: Mis Reportes */}
          <div className="bg-white rounded-xl p-6 shadow-brand-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-extrabold text-dark">
                  Mis Reportes Ambientales
                </h2>
              </div>
              <button
                onClick={() => setShowNuevoReporte(true)}
                className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-3 rounded-lg transition-colors shadow-brand-sm flex items-center gap-2"
              >
                <span className="text-lg">+</span>
                Nuevo Reporte
              </button>
            </div>

            <div className="space-y-4">
              {reportes.map(r => (
                <ReporteCard key={r.id} reporte={r} />
              ))}
            </div>

            {reportes.length === 0 && (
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

      {/* MODAL */}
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
    </div>
  )
}