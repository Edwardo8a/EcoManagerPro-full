import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import Header from '../components/sections/Header'

// =====================================================
// DATOS MOCK - Sensores en San Juan del Río
// =====================================================
const SENSORS_DATA = [
  { id: 1, name: 'Sensor Centro Histórico',      position: [20.3880, -99.9574], pm25: 45, pm10: 70, o3: 40, status: 'MODERADO', type: 'sensor' },
  { id: 2, name: 'Zona Industrial Norte',         position: [20.4050, -99.9500], pm25: 95, pm10: 140, o3: 55, status: 'ALTO',     type: 'empresa' },
  { id: 3, name: 'Sensor Parque El Palmar',       position: [20.3800, -99.9650], pm25: 18, pm10: 30, o3: 25, status: 'BUENO',    type: 'sensor' },
  { id: 4, name: 'Planta Automotriz Querétaro',   position: [20.4100, -99.9450], pm25: 110, pm10: 160, o3: 70, status: 'CRITICO', type: 'empresa' },
  { id: 5, name: 'Sensor Colonia Reforma',        position: [20.3950, -99.9620], pm25: 38, pm10: 55, o3: 35, status: 'BUENO',    type: 'sensor' },
  { id: 6, name: 'Fábrica Textil San Juan',       position: [20.3750, -99.9480], pm25: 72, pm10: 105, o3: 48, status: 'ALTO',    type: 'empresa' },
  { id: 7, name: 'Sensor Boulevard Constituyentes', position: [20.3920, -99.9700], pm25: 55, pm10: 85, o3: 42, status: 'MODERADO', type: 'sensor' },
  { id: 8, name: 'Zona Comercial Sur',            position: [20.3700, -99.9580], pm25: 42, pm10: 65, o3: 38, status: 'MODERADO', type: 'sensor' },
  { id: 9, name: 'Recicladora Industrial',        position: [20.4200, -99.9350], pm25: 88, pm10: 130, o3: 60, status: 'ALTO',    type: 'empresa' },
  { id: 10, name: 'Sensor Zona Residencial',      position: [20.3850, -99.9800], pm25: 20, pm10: 35, o3: 22, status: 'BUENO',    type: 'sensor' },
  { id: 11, name: 'Sensor Mercado Municipal',     position: [20.3890, -99.9530], pm25: 60, pm10: 90, o3: 45, status: 'MODERADO', type: 'sensor' },
  { id: 12, name: 'Planta Cementera',             position: [20.4300, -99.9200], pm25: 125, pm10: 185, o3: 80, status: 'CRITICO', type: 'empresa' },
]

// Datos para heatmap [lat, lng, intensidad]
const HEATMAP_POINTS = SENSORS_DATA.map(s => [
  s.position[0],
  s.position[1],
  s.pm25 / 130  // Normalizar entre 0 y 1
])

// =====================================================
// ESTILOS DE MAPA - Cambia el estilo base aquí
// =====================================================
const TILE_STYLES = {
  light: {
    label: 'Claro (CartoDB)',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap © CartoDB'
  },
  dark: {
    label: 'Oscuro (CartoDB Dark)',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap © CartoDB'
  },
  default: {
    label: 'Estándar (OpenStreetMap)',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap contributors'
  },
  voyager: {
    label: 'Voyager (CartoDB)',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '© OpenStreetMap © CartoDB'
  },
}

// =====================================================
// COLORES POR ESTADO
// =====================================================
const STATUS_CONFIG = {
  BUENO:    { color: '#10b981', bg: 'bg-green-100',  text: 'text-green-700',  label: '🟢 Bueno',    hex: '#10b981' },
  MODERADO: { color: '#f59e0b', bg: 'bg-yellow-100', text: 'text-yellow-700', label: '🟡 Moderado', hex: '#f59e0b' },
  ALTO:     { color: '#ef4444', bg: 'bg-red-100',    text: 'text-red-700',    label: '🔴 Alto',     hex: '#ef4444' },
  CRITICO:  { color: '#7f1d1d', bg: 'bg-red-200',    text: 'text-red-900',    label: '⚫ Crítico',  hex: '#7f1d1d' },
}

// =====================================================
// CREAR MARCADORES PERSONALIZADOS SVG
// =====================================================
function createCustomIcon(status, type) {
  const color = STATUS_CONFIG[status]?.color || '#6b7280'
  const isCompany = type === 'empresa'

  const inner = isCompany
    ? `<rect x="11" y="10" width="10" height="12" rx="1" fill="white"/>
       <rect x="13" y="12" width="2" height="3" rx="0.5" fill="${color}"/>
       <rect x="17" y="12" width="2" height="3" rx="0.5" fill="${color}"/>
       <rect x="13" y="16" width="6" height="4" rx="0.5" fill="${color}"/>`
    : `<circle cx="16" cy="16" r="6" fill="white"/>
       <circle cx="16" cy="16" r="3.5" fill="${color}"/>
       <circle cx="16" cy="16" r="1.5" fill="white"/>`

  const svg = `
    <svg width="32" height="44" viewBox="0 0 32 44" xmlns="http://www.w3.org/2000/svg">
      <filter id="s">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.25"/>
      </filter>
      <path d="M16 2C8.268 2 2 8.268 2 16c0 10 14 26 14 26S30 26 30 16C30 8.268 23.732 2 16 2z"
            fill="${color}" filter="url(#s)"/>
      <path d="M16 4C9.373 4 4 9.373 4 16c0 9 12 23 12 23S28 25 28 16C28 9.373 22.627 4 16 4z"
            fill="${color}" opacity="0.85"/>
      ${inner}
    </svg>`

  return L.divIcon({
    className: '',
    html: svg,
    iconSize: [32, 44],
    iconAnchor: [16, 44],
    popupAnchor: [0, -46],
  })
}

// =====================================================
// CREAR ICONO DE CLUSTER PERSONALIZADO
// =====================================================
function createClusterIcon(cluster) {
  const count = cluster.getChildCount()
  const children = cluster.getAllChildMarkers()

  // Determinar color dominante del cluster
  const statusCounts = { CRITICO: 0, ALTO: 0, MODERADO: 0, BUENO: 0 }
  children.forEach(m => {
    const s = m.options.status
    if (s && statusCounts[s] !== undefined) statusCounts[s]++
  })

  let dominantColor = '#009985'
  if (statusCounts.CRITICO > 0)     dominantColor = '#7f1d1d'
  else if (statusCounts.ALTO > 0)   dominantColor = '#ef4444'
  else if (statusCounts.MODERADO > 0) dominantColor = '#f59e0b'
  else dominantColor = '#10b981'

  const size = count < 5 ? 40 : count < 10 ? 50 : 60

  return L.divIcon({
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${dominantColor};
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 12px rgba(0,0,0,0.25);
        font-family: Montserrat, sans-serif;
        font-weight: 800;
        font-size: ${count < 10 ? '15' : '13'}px;
        color: white;
        position: relative;
      ">
        ${count}
        <div style="
          position: absolute;
          width: ${size + 12}px;
          height: ${size + 12}px;
          border-radius: 50%;
          background: ${dominantColor};
          opacity: 0.2;
          top: -6px;
          left: -6px;
        "></div>
      </div>`,
    className: '',
    iconSize: L.point(size, size),
    iconAnchor: L.point(size / 2, size / 2),
  })
}

// =====================================================
// COMPONENTE HEATMAP (vanilla Leaflet.heat)
// =====================================================
function HeatmapLayer({ points, visible }) {
  const map = useMap()
  const heatRef = useRef(null)

  useEffect(() => {
    if (!visible) {
      if (heatRef.current) {
        heatRef.current.remove()
        heatRef.current = null
      }
      return
    }

    import('leaflet.heat').then(() => {
      if (heatRef.current) heatRef.current.remove()

      heatRef.current = L.heatLayer(points, {
        radius: 35,
        blur: 25,
        maxZoom: 17,
        max: 1.0,
        gradient: {
          0.0: '#10b981',  // verde - bueno
          0.4: '#f59e0b',  // amarillo - moderado
          0.7: '#ef4444',  // rojo - alto
          1.0: '#7f1d1d',  // rojo oscuro - crítico
        },
      }).addTo(map)
    })

    return () => {
      if (heatRef.current) {
        heatRef.current.remove()
        heatRef.current = null
      }
    }
  }, [map, points, visible])

  return null
}

// =====================================================
// POPUP PERSONALIZADO
// =====================================================
function SensorPopup({ sensor }) {
  const cfg = STATUS_CONFIG[sensor.status]
  return (
    <div className="min-w-[220px] font-sans">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
        <h3 className="font-bold text-dark text-sm leading-tight pr-2">
          {sensor.name}
        </h3>
        <span className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${cfg.bg} ${cfg.text}`}>
          {sensor.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'PM2.5', value: sensor.pm25, unit: 'µg/m³', limit: 45 },
          { label: 'PM10',  value: sensor.pm10, unit: 'µg/m³', limit: 75 },
          { label: 'O₃',   value: sensor.o3,   unit: 'ppb',   limit: 95 },
        ].map(item => {
          const pct = Math.min((item.value / item.limit) * 100, 100)
          const barColor = pct > 100 ? '#7f1d1d' : pct > 80 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#10b981'
          return (
            <div key={item.label} className="text-center">
              <div className="text-lg font-extrabold" style={{ color: barColor }}>
                {item.value}
              </div>
              <div className="text-xs text-gray-500">{item.label}</div>
              <div className="text-xs text-gray-400">{item.unit}</div>
              <div className="mt-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="text-xs text-gray-400 flex items-center gap-1">
        <span>🕒</span>
        <span>Actualizado hace 5 min</span>
      </div>
    </div>
  )
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================
export default function DashboardPage() {
  const [tileStyle, setTileStyle]         = useState('light')
  const [showHeatmap, setShowHeatmap]     = useState(false)
  const [showClusters, setShowClusters]   = useState(true)
  const [filterStatus, setFilterStatus]   = useState('TODOS')
  const [filterType, setFilterType]       = useState('TODOS')
  const [selectedSensor, setSelectedSensor] = useState(null)

  // Filtrar sensores
  const filteredSensors = SENSORS_DATA.filter(s => {
    const statusOk = filterStatus === 'TODOS' || s.status === filterStatus
    const typeOk   = filterType === 'TODOS'   || s.type === filterType
    return statusOk && typeOk
  })

  // Estadísticas
  const stats = {
    total:    SENSORS_DATA.length,
    bueno:    SENSORS_DATA.filter(s => s.status === 'BUENO').length,
    moderado: SENSORS_DATA.filter(s => s.status === 'MODERADO').length,
    alto:     SENSORS_DATA.filter(s => s.status === 'ALTO').length,
    critico:  SENSORS_DATA.filter(s => s.status === 'CRITICO').length,
    avgPm25:  Math.round(SENSORS_DATA.reduce((a, s) => a + s.pm25, 0) / SENSORS_DATA.length),
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-20">
        <div className="container-custom py-6">

          {/* Encabezado */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-dark">
                Dashboard Ambiental
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                San Juan del Río, Querétaro — Actualización en tiempo real
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs bg-green-50 text-green-700 px-3 py-2 rounded-full border border-green-200">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Sistema Activo — {SENSORS_DATA.length} sensores en línea
            </div>
          </div>

          {/* Tarjetas de métricas */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            {[
              { label: 'Total Sensores', value: stats.total,    color: 'text-primary',    bg: 'bg-primary/10' },
              { label: 'Bueno',          value: stats.bueno,    color: 'text-green-600',  bg: 'bg-green-50' },
              { label: 'Moderado',       value: stats.moderado, color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { label: 'Alto',           value: stats.alto,     color: 'text-red-600',    bg: 'bg-red-50' },
              { label: 'Crítico',        value: stats.critico,  color: 'text-red-900',    bg: 'bg-red-100' },
            ].map(card => (
              <div key={card.label} className={`${card.bg} rounded-lg p-4 text-center border border-white shadow-sm`}>
                <div className={`text-3xl font-extrabold ${card.color}`}>{card.value}</div>
                <div className="text-xs text-gray-600 mt-1 font-semibold">{card.label}</div>
              </div>
            ))}
          </div>

          {/* Layout principal */}
          <div className="grid lg:grid-cols-4 gap-6">

            {/* Panel de control izquierdo */}
            <div className="lg:col-span-1 space-y-4">

              {/* Estilo del mapa */}
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h3 className="font-bold text-dark mb-3 flex items-center gap-2">
                  🗺️ Estilo del Mapa
                </h3>
                <div className="space-y-2">
                  {Object.entries(TILE_STYLES).map(([key, val]) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="tileStyle"
                        value={key}
                        checked={tileStyle === key}
                        onChange={() => setTileStyle(key)}
                        className="accent-primary"
                      />
                      <span className={`text-sm transition-colors ${tileStyle === key ? 'text-primary font-semibold' : 'text-gray-600 group-hover:text-primary'}`}>
                        {val.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Capas */}
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h3 className="font-bold text-dark mb-3 flex items-center gap-2">
                  🔲 Capas del Mapa
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-medium text-gray-700">Clusters</span>
                    <div
                      onClick={() => setShowClusters(!showClusters)}
                      className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative ${showClusters ? 'bg-primary' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${showClusters ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-medium text-gray-700">Heatmap</span>
                    <div
                      onClick={() => setShowHeatmap(!showHeatmap)}
                      className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative ${showHeatmap ? 'bg-primary' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${showHeatmap ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
                  </label>
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h3 className="font-bold text-dark mb-3 flex items-center gap-2">
                  🔍 Filtros
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                      Nivel de Riesgo
                    </label>
                    <select
                      value={filterStatus}
                      onChange={e => setFilterStatus(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="TODOS">Todos los niveles</option>
                      <option value="BUENO">🟢 Bueno</option>
                      <option value="MODERADO">🟡 Moderado</option>
                      <option value="ALTO">🔴 Alto</option>
                      <option value="CRITICO">⚫ Crítico</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                      Tipo de Punto
                    </label>
                    <select
                      value={filterType}
                      onChange={e => setFilterType(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="TODOS">Todos los tipos</option>
                      <option value="sensor">📍 Sensores</option>
                      <option value="empresa">🏭 Empresas</option>
                    </select>
                  </div>

                  <button
                    onClick={() => { setFilterStatus('TODOS'); setFilterType('TODOS') }}
                    className="w-full text-xs text-primary hover:text-dark font-semibold py-1 transition-colors"
                  >
                    Limpiar filtros
                  </button>
                </div>
              </div>

              {/* Leyenda */}
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h3 className="font-bold text-dark mb-3 flex items-center gap-2">
                  🏷️ Leyenda
                </h3>
                <div className="space-y-2">
                  {Object.entries(STATUS_CONFIG).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: val.color }} />
                      <span className="text-xs text-gray-600">{val.label}</span>
                    </div>
                  ))}
                  <div className="pt-2 mt-2 border-t border-gray-100 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📍</span>
                      <span className="text-xs text-gray-600">Sensor ambiental</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base">🏭</span>
                      <span className="text-xs text-gray-600">Empresa contaminante</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mapa + Panel de detalles */}
            <div className="lg:col-span-3 space-y-4">

              {/* MAPA PRINCIPAL */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div style={{ height: '520px' }}>
                  <MapContainer
                    center={[20.3880, -99.9574]}
                    zoom={12}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={true}
                  >
                    {/* Tile Layer */}
                    <TileLayer
                      url={TILE_STYLES[tileStyle].url}
                      attribution={TILE_STYLES[tileStyle].attribution}
                    />

                    {/* Heatmap Layer */}
                    <HeatmapLayer points={HEATMAP_POINTS} visible={showHeatmap} />

                    {/* Markers con o sin cluster */}
                    {showClusters ? (
                      <MarkerClusterGroup
                        chunkedLoading
                        iconCreateFunction={createClusterIcon}
                        maxClusterRadius={60}
                        spiderfyOnMaxZoom={true}
                        showCoverageOnHover={false}
                        zoomToBoundsOnClick={true}
                        animate={true}
                      >
                        {filteredSensors.map(sensor => (
                          <Marker
                            key={sensor.id}
                            position={sensor.position}
                            icon={createCustomIcon(sensor.status, sensor.type)}
                            status={sensor.status}
                            eventHandlers={{
                              click: () => setSelectedSensor(sensor)
                            }}
                          >
                            <Popup>
                              <SensorPopup sensor={sensor} />
                            </Popup>
                          </Marker>
                        ))}
                      </MarkerClusterGroup>
                    ) : (
                      filteredSensors.map(sensor => (
                        <Marker
                          key={sensor.id}
                          position={sensor.position}
                          icon={createCustomIcon(sensor.status, sensor.type)}
                          eventHandlers={{
                            click: () => setSelectedSensor(sensor)
                          }}
                        >
                          <Popup>
                            <SensorPopup sensor={sensor} />
                          </Popup>
                        </Marker>
                      ))
                    )}
                  </MapContainer>
                </div>

                {/* Barra de estado del mapa */}
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>
                    Mostrando <strong>{filteredSensors.length}</strong> de <strong>{SENSORS_DATA.length}</strong> puntos
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                    Datos simulados — Sprint 3 conectará con API real
                  </span>
                </div>
              </div>

              {/* Panel de detalles del sensor seleccionado */}
              {selectedSensor && (
                <div className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-dark">
                        {selectedSensor.name}
                      </h3>
                      <p className="text-sm text-gray-500 capitalize mt-0.5">
                        {selectedSensor.type === 'empresa' ? '🏭 Empresa contaminante' : '📍 Sensor ambiental'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${STATUS_CONFIG[selectedSensor.status].bg} ${STATUS_CONFIG[selectedSensor.status].text}`}>
                        {STATUS_CONFIG[selectedSensor.status].label}
                      </span>
                      <button
                        onClick={() => setSelectedSensor(null)}
                        className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Métricas detalladas */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    {[
                      { label: 'PM2.5', value: selectedSensor.pm25, unit: 'µg/m³', limit: 45,  icon: '🌫️' },
                      { label: 'PM10',  value: selectedSensor.pm10, unit: 'µg/m³', limit: 75,  icon: '💨' },
                      { label: 'O₃',   value: selectedSensor.o3,   unit: 'ppb',   limit: 95,  icon: '☁️' },
                    ].map(item => {
                      const pct = Math.min((item.value / item.limit) * 100, 100)
                      const statusColor =
                        pct > 130 ? '#7f1d1d' :
                        pct > 100 ? '#ef4444' :
                        pct > 70  ? '#f59e0b' : '#10b981'
                      return (
                        <div key={item.label} className="text-center bg-gray-50 rounded-lg p-4">
                          <div className="text-2xl mb-1">{item.icon}</div>
                          <div className="text-2xl font-extrabold" style={{ color: statusColor }}>
                            {item.value}
                          </div>
                          <div className="text-xs text-gray-500">{item.unit}</div>
                          <div className="text-xs font-semibold text-gray-600 mt-1">{item.label}</div>
                          <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${Math.min(pct, 100)}%`, background: statusColor }}
                            />
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            Límite: {item.limit} {item.unit}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex gap-3">
                    <button className="flex-1 py-2 px-4 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-600 transition-colors">
                      📊 Ver Historial Completo
                    </button>
                    <button className="flex-1 py-2 px-4 border border-primary text-primary rounded-lg text-sm font-semibold hover:bg-primary hover:text-white transition-colors">
                      📄 Generar Reporte
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  )
}