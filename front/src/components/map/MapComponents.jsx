// =====================================================
// MapComponents.jsx - Componentes reutilizables del mapa
// Compartidos entre DashboardPage y CiudadanoDashboard
// =====================================================
import { Clock } from 'lucide-react'
import L from 'leaflet'

// ─────────────────────────────────────────────────────
// COLORES POR ESTADO AQI
// Nota: colores semánticos AQI (estándar internacional de calidad del aire).
// Excepción documentada al brand — reconocidos globalmente por usuarios.
// Incluye hex Y clases Tailwind bg-green-*/bg-yellow-*/bg-red-* usadas
// en badges y tarjetas de estado.
// ─────────────────────────────────────────────────────
export const STATUS_CONFIG = {
  BUENO:    { color: '#10b981', bg: 'bg-green-100',  text: 'text-green-700',  label: 'Bueno'    },
  MODERADO: { color: '#f59e0b', bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Moderado' },
  ALTO:     { color: '#ef4444', bg: 'bg-red-100',    text: 'text-red-700',    label: 'Alto'     },
  CRITICO:  { color: '#7f1d1d', bg: 'bg-red-200',    text: 'text-red-900',    label: 'Crítico'  },
}

// ─────────────────────────────────────────────────────
// DATOS MOCK — Sensores en San Juan del Río
// Campo `zone` permite filtrar por zona del usuario
// ─────────────────────────────────────────────────────
export const SENSORS_DATA = [
  { id: 1,  name: 'Sensor Centro Histórico',        zone: 'Centro',     position: [20.3880, -99.9574], pm25: 45,  pm10: 70,  o3: 40, status: 'MODERADO', type: 'sensor'  },
  { id: 2,  name: 'Zona Industrial Norte',           zone: 'Industrial', position: [20.4050, -99.9500], pm25: 95,  pm10: 140, o3: 55, status: 'ALTO',     type: 'empresa' },
  { id: 3,  name: 'Sensor Parque El Palmar',         zone: 'Sur',        position: [20.3800, -99.9650], pm25: 18,  pm10: 30,  o3: 25, status: 'BUENO',    type: 'sensor'  },
  { id: 4,  name: 'Planta Automotriz Querétaro',     zone: 'Industrial', position: [20.4100, -99.9450], pm25: 110, pm10: 160, o3: 70, status: 'CRITICO',  type: 'empresa' },
  { id: 5,  name: 'Sensor Colonia Reforma',          zone: 'Centro',     position: [20.3950, -99.9620], pm25: 38,  pm10: 55,  o3: 35, status: 'BUENO',    type: 'sensor'  },
  { id: 6,  name: 'Fábrica Textil San Juan',         zone: 'Sur',        position: [20.3750, -99.9480], pm25: 72,  pm10: 105, o3: 48, status: 'ALTO',     type: 'empresa' },
  { id: 7,  name: 'Sensor Boulevard Constituyentes', zone: 'Centro',     position: [20.3920, -99.9700], pm25: 55,  pm10: 85,  o3: 42, status: 'MODERADO', type: 'sensor'  },
  { id: 8,  name: 'Zona Comercial Sur',              zone: 'Sur',        position: [20.3700, -99.9580], pm25: 42,  pm10: 65,  o3: 38, status: 'MODERADO', type: 'sensor'  },
  { id: 9,  name: 'Recicladora Industrial',          zone: 'Industrial', position: [20.4200, -99.9350], pm25: 88,  pm10: 130, o3: 60, status: 'ALTO',     type: 'empresa' },
  { id: 10, name: 'Sensor Zona Residencial',         zone: 'Centro',     position: [20.3850, -99.9800], pm25: 20,  pm10: 35,  o3: 22, status: 'BUENO',    type: 'sensor'  },
  { id: 11, name: 'Sensor Mercado Municipal',        zone: 'Centro',     position: [20.3890, -99.9530], pm25: 60,  pm10: 90,  o3: 45, status: 'MODERADO', type: 'sensor'  },
  { id: 12, name: 'Planta Cementera',                zone: 'Industrial', position: [20.4300, -99.9200], pm25: 125, pm10: 185, o3: 80, status: 'CRITICO',  type: 'empresa' },
]

// ─────────────────────────────────────────────────────
// MARCADOR SVG PERSONALIZADO
// Pin de gota coloreado por estado AQI.
// Interior diferenciado: sensor (círculos) vs empresa (edificio).
// ─────────────────────────────────────────────────────
export function createCustomIcon(status, type) {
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
    iconSize:    [32, 44],
    iconAnchor:  [16, 44],
    popupAnchor: [0, -46],
  })
}

// ─────────────────────────────────────────────────────
// POP-UP DE SENSOR
// Muestra nombre, estado y métricas PM2.5 / PM10 / O₃
// con barras de progreso coloreadas por nivel AQI.
// ─────────────────────────────────────────────────────
export function SensorPopup({ sensor }) {
  const cfg = STATUS_CONFIG[sensor.status]

  return (
    <div className="min-w-[220px]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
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
          const barColor =
            pct > 80 ? STATUS_CONFIG.CRITICO.color  :
            pct > 60 ? STATUS_CONFIG.ALTO.color      :
            pct > 40 ? STATUS_CONFIG.MODERADO.color  : STATUS_CONFIG.BUENO.color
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
        <Clock className="w-3 h-3" aria-hidden="true" />
        <span>Actualizado hace 5 min</span>
      </div>
    </div>
  )
}
