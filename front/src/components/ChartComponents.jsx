// =====================================================
// ChartComponents.jsx - Gráficas Profesionales Reutilizables
// Librería: Recharts - Componentes configurados con marca EcoManagerPro
// =====================================================
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

// ── COLORES DE MARCA ──
const COLORS = {
  primary: '#009985',
  dark: '#005357',
  light: '#8CEA79',
  accent: '#00DD7B',
  danger: '#ef4444',
  warning: '#f59e0b',
  success: '#10b981',
  gray: '#6b7280',
}

const STATUS_COLORS = {
  BUENO: COLORS.success,
  MODERADO: COLORS.warning,
  ALTO: COLORS.danger,
  CRITICO: '#7f1d1d',
}

// ── TOOLTIP PERSONALIZADO ──
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-bold text-dark mb-1">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ background: entry.color }}
          />
          <span className="text-gray-600">
            {entry.name}: <strong className="text-dark">{entry.value}</strong>
            {entry.unit && <span className="text-gray-400 text-xs ml-1">{entry.unit}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

// ══════════════════════════════════════════════════
// 1. GRÁFICA DE LÍNEAS - Evolución Temporal
// ══════════════════════════════════════════════════
export function TimeSeriesChart({ data, dataKey, title, color = COLORS.primary, height = 300 }) {
  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={3}
            dot={{ fill: color, r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// 2. GRÁFICA DE ÁREA - Con Umbrales de Riesgo
// ══════════════════════════════════════════════════
export function ThresholdAreaChart({ data, title, height = 300 }) {
  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="colorPM25" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
              <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip content={<CustomTooltip />} />
          
          {/* Línea de umbral (ejemplo: 45 µg/m³ para PM2.5) */}
          <Line
            type="monotone"
            dataKey={() => 45}
            stroke={COLORS.warning}
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name="Límite OMS"
          />
          
          <Area
            type="monotone"
            dataKey="pm25"
            stroke={COLORS.primary}
            strokeWidth={2}
            fill="url(#colorPM25)"
            name="PM2.5"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// 3. GRÁFICA DE BARRAS - Comparativas
// ══════════════════════════════════════════════════
export function ComparisonBarChart({ data, dataKey, title, color = COLORS.primary, height = 300 }) {
  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6b7280' }} angle={-15} textAnchor="end" height={60} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// 4. GRÁFICA DE PASTEL - Distribución por Categorías
// ══════════════════════════════════════════════════
export function PieDistributionChart({ data, title, height = 300 }) {
  const CHART_COLORS = [COLORS.primary, COLORS.accent, COLORS.warning, COLORS.danger, COLORS.gray]

  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// 5. GRÁFICA RADAR - Perfil Multi-Contaminante
// ══════════════════════════════════════════════════
export function MultiPollutantRadar({ data, title, height = 350 }) {
  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6b7280' }} />
          <PolarRadiusAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <Radar
            name="Actual"
            dataKey="actual"
            stroke={COLORS.primary}
            fill={COLORS.primary}
            fillOpacity={0.3}
          />
          <Radar
            name="Límite"
            dataKey="limite"
            stroke={COLORS.danger}
            fill={COLORS.danger}
            fillOpacity={0.1}
          />
          <Legend />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// 6. MÚLTIPLES LÍNEAS - Comparar Varios Contaminantes
// ══════════════════════════════════════════════════
export function MultiLineChart({ data, title, lines = [], height = 300 }) {
  const lineColors = [COLORS.primary, COLORS.accent, COLORS.warning, COLORS.danger]

  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {lines.map((line, i) => (
            <Line
              key={line.dataKey}
              type="monotone"
              dataKey={line.dataKey}
              name={line.name}
              stroke={lineColors[i % lineColors.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// 7. BARRAS APILADAS - Distribución por Zona y Estado
// ══════════════════════════════════════════════════
export function StackedBarChart({ data, title, height = 300 }) {
  return (
    <div>
      {title && <h3 className="font-bold text-dark mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="zona" tick={{ fontSize: 11, fill: '#6b7280' }} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="BUENO" stackId="a" fill={STATUS_COLORS.BUENO} />
          <Bar dataKey="MODERADO" stackId="a" fill={STATUS_COLORS.MODERADO} />
          <Bar dataKey="ALTO" stackId="a" fill={STATUS_COLORS.ALTO} />
          <Bar dataKey="CRITICO" stackId="a" fill={STATUS_COLORS.CRITICO} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ══════════════════════════════════════════════════
// EXPORTAR TODOS LOS COMPONENTES
// ══════════════════════════════════════════════════
export {
  COLORS,
  STATUS_COLORS,
}
