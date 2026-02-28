// =====================================================
// SearchPage.jsx - Página de Búsqueda EcoManagerPro
// Búsqueda simple + avanzada consumiendo searchService
// =====================================================
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '../components/sections/Header'
import { searchAPI, getCategories, getZones } from '../services/searchService'

// ── Configuración visual por tipo ──────────────────
const TYPE_CONFIG = {
  empresa:      { icon: '🏭', label: 'Empresa',     color: 'bg-blue-100 text-blue-700',   border: 'border-blue-200' },
  sensor:       { icon: '📍', label: 'Sensor',      color: 'bg-teal-100 text-teal-700',   border: 'border-teal-200' },
  reporte:      { icon: '📋', label: 'Reporte',     color: 'bg-orange-100 text-orange-700', border: 'border-orange-200' },
  contaminante: { icon: '☁️', label: 'Contaminante', color: 'bg-purple-100 text-purple-700', border: 'border-purple-200' },
  medicion:     { icon: '📊', label: 'Medición',    color: 'bg-indigo-100 text-indigo-700', border: 'border-indigo-200' },
}

const STATUS_CONFIG = {
  BUENO:    { label: '🟢 Bueno',    color: 'bg-green-100 text-green-700' },
  MODERADO: { label: '🟡 Moderado', color: 'bg-yellow-100 text-yellow-700' },
  ALTO:     { label: '🔴 Alto',     color: 'bg-red-100 text-red-700' },
  CRITICO:  { label: '⚫ Crítico',  color: 'bg-red-200 text-red-900' },
}

// ── Highlight de texto ──────────────────────────────
function Highlight({ text, query }) {
  if (!query || !query.trim() || !text) return <span>{text}</span>
  const terms = query.trim().split(/\s+/).filter(Boolean)
  const regex = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  const parts = text.split(regex)
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part)
          ? <mark key={i} className="bg-accent/30 text-dark font-semibold px-0.5 rounded">{part}</mark>
          : <span key={i}>{part}</span>
      )}
    </span>
  )
}

// ── Tarjeta de resultado ────────────────────────────
function ResultCard({ item, query, index }) {
  const typeCfg = TYPE_CONFIG[item.type] || { icon: '📄', label: item.type || 'Item', color: 'bg-gray-100 text-gray-700', border: 'border-gray-200' }
  const statusCfg = STATUS_CONFIG[item.status] || {}

  // Formatear fecha si existe
  const formattedDate = item.date ? new Date(item.date).toLocaleDateString('es-MX') : ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className={`bg-white rounded-xl border-2 ${typeCfg.border || 'border-gray-200'} p-5 hover:shadow-brand-md transition-all duration-300`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${typeCfg.color}`}>
            {typeCfg.icon} {typeCfg.label}
          </span>
          {item.status && statusCfg.color && (
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${statusCfg.color}`}>
              {statusCfg.label}
            </span>
          )}
          {item.zone && <span className="text-xs text-gray-400">{item.zone}</span>}
        </div>
        {formattedDate && (
          <span className="text-xs text-gray-400 whitespace-nowrap">{formattedDate}</span>
        )}
      </div>

      <h3 className="font-bold text-dark text-base mb-2">
        <Highlight text={item.title || ''} query={query} />
      </h3>

      {(item.description || item.snippet) && (
        <p className="text-sm text-gray-600 mb-3 leading-relaxed">
          <Highlight 
            text={item.snippet || (item.description ? item.description.substring(0, 160) + (item.description.length > 160 ? '...' : '') : '')} 
            query={query} 
          />
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {(item.tags || []).slice(0, 4).map(tag => (
            <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
              #{tag}
            </span>
          ))}
        </div>
        <span className="text-xs text-gray-400 font-mono">
          {item.id || ''}
        </span>
      </div>
    </motion.div>
  )
}

// ── Paginación estilo Google ───────────────────
function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null

  const renderPageNumbers = () => {
    const pages = []
    const maxVisible = 7
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      
      const left = Math.max(2, page - 2)
      const right = Math.min(totalPages - 1, page + 2)
      
      if (left > 2) {
        pages.push('...')
      }
      
      for (let i = left; i <= right; i++) {
        pages.push(i)
      }
      
      if (right < totalPages - 1) {
        pages.push('...')
      }
      
      if (totalPages > 1) {
        pages.push(totalPages)
      }
    }
    
    return pages
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold 
          disabled:opacity-40 disabled:cursor-not-allowed
          hover:bg-primary hover:text-white hover:border-primary 
          transition-all duration-200 flex items-center gap-1"
      >
        <span>←</span>
        <span className="hidden sm:inline">Anterior</span>
      </button>

      <div className="flex items-center gap-1">
        {renderPageNumbers().map((p, index) => (
          p === '...' ? (
            <span key={`ellipsis-${index}`} className="px-3 py-2 text-gray-400">
              ⋯
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`min-w-[40px] h-10 rounded-lg text-sm font-bold transition-all duration-200
                ${p === page
                  ? 'bg-primary text-white shadow-brand-sm scale-105'
                  : 'border border-gray-200 text-gray-600 hover:bg-primary/10 hover:text-primary hover:border-primary/30'
                }`}
            >
              {p}
            </button>
          )
        ))}
      </div>

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold 
          disabled:opacity-40 disabled:cursor-not-allowed
          hover:bg-primary hover:text-white hover:border-primary 
          transition-all duration-200 flex items-center gap-1"
      >
        <span className="hidden sm:inline">Siguiente</span>
        <span>→</span>
      </button>
    </div>
  )
}

// ── COMPONENTE PRINCIPAL ────────────────────────────
export default function SearchPage() {
  // ── Estado del formulario
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [zone, setZone] = useState('')
  const [tags, setTags] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sort, setSort] = useState('relevance')
  const [page, setPage] = useState(1)
  const [showAdvanced, setShowAdvanced] = useState(false)

  // ── Estado de resultados
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState(null)

  // ── Datos para selectores
  const [categories, setCategories] = useState([])
  const [zones, setZones] = useState([])
  const [loadingOptions, setLoadingOptions] = useState(true)

  // Cargar categorías y zonas al montar el componente
  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoadingOptions(true)
        const [cats, zns] = await Promise.all([
          getCategories().catch(() => []),
          getZones().catch(() => [])
        ])
        setCategories(cats)
        setZones(zns)
      } catch (err) {
        console.error('Error loading options:', err)
      } finally {
        setLoadingOptions(false)
      }
    }
    loadOptions()
  }, [])

  // ── Ejecutar búsqueda
  const executeSearch = useCallback(async (params) => {
    setLoading(true)
    setError(null)
    try {
      const response = await searchAPI({ ...params, limit: 8 })
      setResults(response)
      setSearched(true)
    } catch (err) {
      setError(err.message || 'Error al buscar')
      console.error('Search error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Manejador de submit
  const handleSearch = (e) => {
    e?.preventDefault()
    setPage(1)
    executeSearch({ 
      q: query, 
      type, 
      category, 
      status, 
      zone, 
      tags: tags || undefined, 
      dateFrom: dateFrom || undefined, 
      dateTo: dateTo || undefined, 
      sort 
    })
  }

  // ── Re-buscar cuando cambia la página
  useEffect(() => {
    if (searched) {
      executeSearch({ 
        q: query, 
        type, 
        category, 
        status, 
        zone, 
        tags: tags || undefined, 
        dateFrom: dateFrom || undefined, 
        dateTo: dateTo || undefined, 
        sort 
      })
    }
  }, [page])

  // ── Limpiar todos los filtros
  const clearAll = () => {
    setQuery('')
    setType('')
    setCategory('')
    setStatus('')
    setZone('')
    setTags('')
    setDateFrom('')
    setDateTo('')
    setSort('relevance')
    setPage(1)
    setResults(null)
    setSearched(false)
  }

  // ── Contar filtros activos
  const activeFilters = [type, category, status, zone, tags, dateFrom, dateTo]
    .filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="pt-20">
        <div className="container-custom py-8 max-w-5xl">

          {/* ENCABEZADO */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-extrabold text-dark mb-1">
              🔍 Buscador Ambiental
            </h1>
            <p className="text-gray-500 text-sm">
              Busca empresas, sensores, reportes ciudadanos y contaminantes del municipio
            </p>
          </motion.div>

          {/* FORMULARIO */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="bg-white rounded-2xl shadow-brand-sm border border-gray-100 overflow-hidden">

              {/* Búsqueda Simple */}
              <div className="flex items-center gap-3 p-4">
                <span className="text-2xl ml-1">🔍</span>
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Buscar empresas, sensores, contaminantes, reportes..."
                  className="flex-1 text-base outline-none placeholder:text-gray-400 bg-transparent"
                  autoFocus
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')}
                    className="text-gray-400 hover:text-gray-600 text-xl font-bold px-1">
                    ✕
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className={`text-xs font-semibold px-3 py-2 rounded-lg transition-all ${
                    showAdvanced || activeFilters > 0
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  Filtros {activeFilters > 0 && (
                    <span className="ml-1 bg-primary text-white text-xs w-5 h-5 rounded-full inline-flex items-center justify-center">
                      {activeFilters}
                    </span>
                  )}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-primary hover:bg-primary-600 text-white font-bold px-6 py-2.5 rounded-xl transition-colors shadow-brand-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Buscando...' : 'Buscar'}
                </button>
              </div>

              {/* Búsqueda Avanzada */}
              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-2 border-t border-gray-100">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-4">
                        Búsqueda Avanzada
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">

                        {/* Tipo */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Tipo</label>
                          <select value={type} onChange={e => setType(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none bg-white">
                            <option value="">Todos los tipos</option>
                            <option value="empresa">🏭 Empresa</option>
                            <option value="sensor">📍 Sensor</option>
                            <option value="contaminante">☁️ Contaminante</option>
                            <option value="medicion">📊 Medición</option>
                          </select>
                        </div>

                        {/* Categoría */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Categoría</label>
                          <select value={category} onChange={e => setCategory(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none bg-white">
                            <option value="">Todas las categorías</option>
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>

                        {/* Nivel de riesgo */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Nivel de Riesgo</label>
                          <select value={status} onChange={e => setStatus(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none bg-white">
                            <option value="">Todos los niveles</option>
                            <option value="BUENO">🟢 Bueno</option>
                            <option value="MODERADO">🟡 Moderado</option>
                            <option value="ALTO">🔴 Alto</option>
                            <option value="CRITICO">⚫ Crítico</option>
                          </select>
                        </div>

                        {/* Zona */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Zona</label>
                          <select value={zone} onChange={e => setZone(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none bg-white">
                            <option value="">Todas las zonas</option>
                            {zones.map(z => <option key={z} value={z}>{z}</option>)}
                          </select>
                        </div>

                        {/* Tags */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Tags <span className="text-gray-400 font-normal">(separados por coma)</span>
                          </label>
                          <input type="text" value={tags} onChange={e => setTags(e.target.value)}
                            placeholder="pm25, industrial, urgente..."
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                        </div>

                        {/* Ordenamiento */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Ordenar por</label>
                          <select value={sort} onChange={e => setSort(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none bg-white">
                            <option value="relevance">⭐ Relevancia</option>
                            <option value="newest">🕒 Más recientes</option>
                            <option value="oldest">📅 Más antiguos</option>
                            <option value="status_desc">🔴 Mayor riesgo</option>
                            <option value="status_asc">🟢 Menor riesgo</option>
                            <option value="highest">📈 Mayor valor</option>
                            <option value="lowest">📉 Menor valor</option>
                          </select>
                        </div>

                        {/* Fecha desde */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Fecha desde</label>
                          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                        </div>

                        {/* Fecha hasta */}
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Fecha hasta</label>
                          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                        </div>

                        {/* Botón limpiar */}
                        <div className="flex items-end">
                          <button type="button" onClick={clearAll}
                            className="w-full py-2 px-4 border border-gray-300 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-100 transition-colors">
                            🗑️ Limpiar todo
                          </button>
                        </div>

                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-4 text-sm">
              ⚠️ {error}
            </div>
          )}

          {/* Cargando */}
          {loading && (
            <div className="text-center py-16">
              <div className="spinner mx-auto mb-4" />
              <p className="text-gray-500 font-semibold">Buscando...</p>
            </div>
          )}

          {/* Resultados */}
          {!loading && results && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

              {/* Barra de info */}
              <div className="flex items-center justify-between mb-4 text-sm">
                <div>
                  {results.total > 0 ? (
                    <span className="text-gray-600">
                      <strong className="text-dark">{results.total}</strong> resultado{results.total !== 1 ? 's' : ''}
                      {results.query && <> para <strong className="text-primary">"{results.query}"</strong></>}
                      {results.took && <span className="text-gray-400 ml-2">({results.took}ms)</span>}
                    </span>
                  ) : (
                    <span className="text-gray-500">
                      No se encontraron resultados
                    </span>
                  )}
                </div>
                {results.total > 0 && (
                  <span className="text-gray-400 text-xs">
                    Página {results.page} de {results.totalPages || 1}
                  </span>
                )}
              </div>

              {/* Sin resultados */}
              {results.total === 0 && (
                <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold text-dark mb-2">Sin resultados</h3>
                  <p className="text-gray-500 mb-4">
                    Intenta con otras palabras clave o ajusta los filtros
                  </p>
                  <button onClick={clearAll}
                    className="text-primary font-semibold hover:underline text-sm">
                    Limpiar búsqueda
                  </button>
                </div>
              )}

              {/* Lista de resultados */}
              {results.items && results.items.length > 0 && (
                <div className="space-y-3">
                  {results.items.map((item, i) => (
                    <ResultCard key={item.id || i} item={item} query={results.query} index={i} />
                  ))}
                </div>
              )}

              {/* Paginación */}
              {results.totalPages > 1 && (
                <Pagination
                  page={results.page}
                  totalPages={results.totalPages}
                  onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                />
              )}

            </motion.div>
          )}

          {/* Estado inicial */}
          {!loading && !searched && !results && (
            <div className="text-center py-16">
              <div className="text-7xl mb-6">🌿</div>
              <h3 className="text-2xl font-bold text-dark mb-3">
                Explora los datos ambientales
              </h3>
              <p className="text-gray-500 max-w-md mx-auto mb-6">
                Busca empresas contaminantes, sensores, reportes ciudadanos o información sobre contaminantes atmosféricos
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {['planta automotriz', 'pm25', 'zona industrial', 'sensor'].map(s => (
                  <button key={s} onClick={() => { setQuery(s); setTimeout(handleSearch, 0) }}
                    className="text-sm bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-full hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}