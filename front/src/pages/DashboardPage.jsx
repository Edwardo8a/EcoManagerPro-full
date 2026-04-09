import { useState, useEffect, useRef } from 'react'
import { Map, Layers, Filter, Tag, MapPin, Factory, X, Wind, Gauge, Cloud, BarChart2, FileText } from 'lucide-react'
// Clock se importa internamente desde MapComponents vía SensorPopup
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import Header from '../components/sections/Header'
import { STATUS_CONFIG, SENSORS_DATA, createCustomIcon, SensorPopup } from '../components/map/MapComponents'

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

  let dominantColor = STATUS_CONFIG.BUENO.color
  if (statusCounts.CRITICO > 0)       dominantColor = STATUS_CONFIG.CRITICO.color
  else if (statusCounts.ALTO > 0)     dominantColor = STATUS_CONFIG.ALTO.color
  else if (statusCounts.MODERADO > 0) dominantColor = STATUS_CONFIG.MODERADO.color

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
          0.0: STATUS_CONFIG.BUENO.color,
          0.4: STATUS_CONFIG.MODERADO.color,
          0.7: STATUS_CONFIG.ALTO.color,
          1.0: STATUS_CONFIG.CRITICO.color,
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

      <main>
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
            <div className="flex items-center gap-2 text-xs bg-light/20 text-dark px-3 py-2 rounded-full border border-light">
              <span className="w-2 h-2 bg-light rounded-full animate-pulse"></span>
              Sistema Activo — {SENSORS_DATA.length} sensores en línea
            </div>
          </div>

          {/* Tarjetas de métricas */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-6">
            {[
              { label: 'Total Sensores', value: stats.total,    color: 'text-primary',               bg: 'bg-primary/10' },
              { label: 'Bueno',          value: stats.bueno,    color: STATUS_CONFIG.BUENO.text,    bg: STATUS_CONFIG.BUENO.bg },
              { label: 'Moderado',       value: stats.moderado, color: STATUS_CONFIG.MODERADO.text, bg: STATUS_CONFIG.MODERADO.bg },
              { label: 'Alto',           value: stats.alto,     color: STATUS_CONFIG.ALTO.text,     bg: STATUS_CONFIG.ALTO.bg },
              { label: 'Crítico',        value: stats.critico,  color: STATUS_CONFIG.CRITICO.text,  bg: STATUS_CONFIG.CRITICO.bg },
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
                  <Map className="w-4 h-4 text-primary" aria-hidden="true" />
                  Estilo del Mapa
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
                  <Layers className="w-4 h-4 text-primary" aria-hidden="true" />
                  Capas del Mapa
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Clusters</span>
                    <button
                      role="switch"
                      aria-checked={showClusters}
                      aria-label="Activar clusters"
                      onClick={() => setShowClusters(!showClusters)}
                      className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${showClusters ? 'bg-primary' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${showClusters ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Heatmap</span>
                    <button
                      role="switch"
                      aria-checked={showHeatmap}
                      aria-label="Activar heatmap"
                      onClick={() => setShowHeatmap(!showHeatmap)}
                      className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${showHeatmap ? 'bg-primary' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${showHeatmap ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Filtros */}
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h3 className="font-bold text-dark mb-3 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-primary" aria-hidden="true" />
                  Filtros
                </h3>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="filter-status" className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                      Nivel de Riesgo
                    </label>
                    <select
                      id="filter-status"
                      value={filterStatus}
                      onChange={e => setFilterStatus(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="TODOS">Todos los niveles</option>
                      <option value="BUENO">Bueno</option>
                      <option value="MODERADO">Moderado</option>
                      <option value="ALTO">Alto</option>
                      <option value="CRITICO">Crítico</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="filter-type" className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                      Tipo de Punto
                    </label>
                    <select
                      id="filter-type"
                      value={filterType}
                      onChange={e => setFilterType(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                    >
                      <option value="TODOS">Todos los tipos</option>
                      <option value="sensor">Sensores</option>
                      <option value="empresa">Empresas</option>
                    </select>
                  </div>

                  <button
                    type="button"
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
                  <Tag className="w-4 h-4 text-primary" aria-hidden="true" />
                  Leyenda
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
                      <MapPin className="w-4 h-4 text-dark/60" aria-hidden="true" />
                      <span className="text-xs text-gray-600">Sensor ambiental</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Factory className="w-4 h-4 text-dark/60" aria-hidden="true" />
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
                <div className="h-[320px] sm:h-[420px] lg:h-[520px]">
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
                      <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                        {selectedSensor.type === 'empresa'
                          ? <><Factory className="w-4 h-4" aria-hidden="true" /> Empresa contaminante</>
                          : <><MapPin className="w-4 h-4" aria-hidden="true" /> Sensor ambiental</>
                        }
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${STATUS_CONFIG[selectedSensor.status].bg} ${STATUS_CONFIG[selectedSensor.status].text}`}>
                        {STATUS_CONFIG[selectedSensor.status].label}
                      </span>
                      <button
                        onClick={() => setSelectedSensor(null)}
                        className="text-gray-400 hover:text-gray-600"
                        aria-label="Cerrar"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Métricas detalladas */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    {[
                      { label: 'PM2.5', value: selectedSensor.pm25, unit: 'µg/m³', limit: 45, icon: <Wind  className="w-6 h-6" aria-label="Partículas PM2.5" /> },
                      { label: 'PM10',  value: selectedSensor.pm10, unit: 'µg/m³', limit: 75, icon: <Gauge className="w-6 h-6" aria-label="Partículas PM10" /> },
                      { label: 'O₃',   value: selectedSensor.o3,   unit: 'ppb',   limit: 95, icon: <Cloud className="w-6 h-6" aria-label="Ozono troposférico" /> },
                    ].map(item => {
                      const pct = Math.min((item.value / item.limit) * 100, 100)
                      const statusColor =
                        pct > 100 ? STATUS_CONFIG.CRITICO.color :
                        pct > 80  ? STATUS_CONFIG.ALTO.color :
                        pct > 60  ? STATUS_CONFIG.MODERADO.color : STATUS_CONFIG.BUENO.color
                      return (
                        <div key={item.label} className="text-center bg-gray-50 rounded-lg p-4">
                          <div className="mb-1 flex justify-center" style={{ color: statusColor }}>{item.icon}</div>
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
                    <button className="flex-1 py-2 px-4 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary-600 transition-colors flex items-center justify-center gap-2">
                      <BarChart2 className="w-4 h-4" aria-hidden="true" />
                      Ver Historial Completo
                    </button>
                    <button className="flex-1 py-2 px-4 border border-primary text-primary rounded-lg text-sm font-semibold hover:bg-primary hover:text-white transition-colors flex items-center justify-center gap-2">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                      Generar Reporte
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