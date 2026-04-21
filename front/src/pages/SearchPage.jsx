// =====================================================
// SearchPage.jsx - Página de Búsqueda EcoManagerPro
// Búsqueda en tiempo real estilo Google
// =====================================================
import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '../components/sections/Header'
import { searchAPI, getCategories, getZones } from '../services/searchService'

// ── IMPORTS LUCIDE ──
import {
  Search,
  X,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Building2,
  MapPin,
  FileText,
  Cloud,
  TrendingUp,
  Clock,
  AlertCircle,
  Loader2,
  Globe,
  Factory,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

// ── Configuración visual por tipo ──
const TYPE_CONFIG = {
  empresa:      { icon: <Factory className="w-4 h-4" />, label: 'Empresa',     color: 'bg-blue-100 text-blue-700',   border: 'border-blue-200' },
  sensor:       { icon: <MapPin className="w-4 h-4" />, label: 'Sensor',      color: 'bg-teal-100 text-teal-700',   border: 'border-teal-200' },
  reporte:      { icon: <FileText className="w-4 h-4" />, label: 'Reporte',    color: 'bg-orange-100 text-orange-700', border: 'border-orange-200' },
  contaminante: { icon: <Cloud className="w-4 h-4" />, label: 'Contaminante', color: 'bg-purple-100 text-purple-700', border: 'border-purple-200' },
  medicion:     { icon: <TrendingUp className="w-4 h-4" />, label: 'Medición',  color: 'bg-indigo-100 text-indigo-700', border: 'border-indigo-200' },
}

const STATUS_CONFIG = {
  BUENO:    { label: 'Bueno',    color: 'bg-green-100 text-green-700', icon: <CheckCircle2 className="w-3 h-3" /> },
  MODERADO: { label: 'Moderado', color: 'bg-yellow-100 text-yellow-700', icon: <AlertCircle className="w-3 h-3" /> },
  ALTO:     { label: 'Alto',     color: 'bg-red-100 text-red-700', icon: <AlertTriangle className="w-3 h-3" /> },
  CRITICO:  { label: 'Crítico',  color: 'bg-red-200 text-red-900', icon: <AlertTriangle className="w-3 h-3" /> },
}

// ── Highlight de texto ──
function Highlight({ text, query }) {
  if (!query || !query.trim() || !text) return <span>{text}</span>
  const terms = query.trim().split(/\s+/).filter(Boolean)
  const regex = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  const parts = text.split(regex)
  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part)
          ? <mark key={i} className="bg-yellow-200 text-dark font-semibold px-0.5 rounded">{part}</mark>
          : <span key={i}>{part}</span>
      )}
    </span>
  )
}

// ── Tarjeta de resultado ──
function ResultCard({ item, query, index }) {
  const typeCfg = TYPE_CONFIG[item.type] || { icon: <Globe className="w-4 h-4" />, label: item.type || 'Item', color: 'bg-gray-100 text-gray-700', border: 'border-gray-200' }
  const statusCfg = STATUS_CONFIG[item.status]

  const formattedDate = item.date ? new Date(item.date).toLocaleDateString('es-MX') : ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      className={`bg-white rounded-xl border ${typeCfg.border} p-4 hover:shadow-md transition-all duration-200 cursor-pointer group`}
    >
      <div className="flex items-start gap-3">
        {/* Icono de tipo */}
        <div className={`w-10 h-10 rounded-lg ${typeCfg.color} flex items-center justify-center flex-shrink-0`}>
          {typeCfg.icon}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${typeCfg.color}`}>
              {typeCfg.label}
            </span>
            {item.status && statusCfg && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusCfg.color} flex items-center gap-1`}>
                {statusCfg.icon} {statusCfg.label}
              </span>
            )}
            {item.zone && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {item.zone}
              </span>
            )}
            {formattedDate && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formattedDate}
              </span>
            )}
          </div>

          <h3 className="font-bold text-dark text-base mb-1">
            <Highlight text={item.title || ''} query={query} />
          </h3>

          {(item.description || item.snippet) && (
            <p className="text-sm text-gray-600 line-clamp-2">
              <Highlight 
                text={item.snippet || (item.description ? item.description.substring(0, 160) + (item.description.length > 160 ? '...' : '') : '')} 
                query={query} 
              />
            </p>
          )}

          <div className="flex flex-wrap gap-1 mt-2">
            {(item.tags || []).slice(0, 3).map(tag => (
              <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ── Skeleton loader para resultados ──
function ResultSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-gray-200" />
        <div className="flex-1">
          <div className="flex gap-2 mb-2">
            <div className="w-16 h-5 bg-gray-200 rounded-full" />
            <div className="w-20 h-5 bg-gray-200 rounded-full" />
          </div>
          <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-full mb-1" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    </div>
  )
}

// ── Sugerencia de búsqueda ──
function SearchSuggestion({ suggestion, query, onSelect, index, isSelected }) {
  return (
    <button
      onClick={() => onSelect(suggestion)}
      className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
        isSelected ? 'bg-gray-50' : ''
      }`}
    >
      <Search className="w-4 h-4 text-gray-400" />
      <span className="text-sm text-gray-700">
        <Highlight text={suggestion} query={query} />
      </span>
    </button>
  )
}

// ── COMPONENTE PRINCIPAL ──
export default function SearchPage() {
  // ── Estado del formulario
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  
  const [type, setType] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [zone, setZone] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  // ── Estado de resultados
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState(null)

  // ── Datos para selectores
  const [categories, setCategories] = useState([])
  const [zones, setZones] = useState([])
  const [loadingOptions, setLoadingOptions] = useState(true)

  // Refs
  const inputRef = useRef(null)
  const searchTimeoutRef = useRef(null)
  const suggestionsRef = useRef(null)

  // Debounce para búsqueda en tiempo real
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query !== debouncedQuery) {
        setDebouncedQuery(query)
        if (query.length >= 2) {
          executeSearch()
        } else if (query.length === 0) {
          setResults(null)
          setSearched(false)
        }
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  // Cargar categorías y zonas al montar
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

  // Generar sugerencias basadas en búsquedas populares
  useEffect(() => {
    if (query.length >= 2) {
      const popularSearches = [
        'contaminación del agua',
        'contaminación del aire',
        'residuos y basura',
        'deforestación',
        'contaminación sonora',
        'PM2.5',
        'PM10',
        'ozono',
        'zona industrial',
        'planta automotriz',
        'cementera',
        'recicladora'
      ]
      const filtered = popularSearches.filter(s => 
        s.toLowerCase().includes(query.toLowerCase())
      )
      setSuggestions(filtered.slice(0, 5))
      setShowSuggestions(query.length >= 2)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
    setSelectedSuggestionIndex(-1)
  }, [query])

  // Ejecutar búsqueda
  const executeSearch = async () => {
    if (debouncedQuery.length < 2 && !type && !category && !status && !zone) {
      return
    }
    
    setSearching(true)
    setError(null)
    setShowSuggestions(false)
    
    try {
      const response = await searchAPI({ 
        q: debouncedQuery || undefined, 
        type: type || undefined, 
        category: category || undefined, 
        status: status || undefined, 
        zone: zone || undefined, 
        limit: 12
      })
      setResults(response)
      setSearched(true)
    } catch (err) {
      setError(err.message || 'Error al buscar')
      console.error('Search error:', err)
    } finally {
      setSearching(false)
    }
  }

  // Aplicar filtros
  const applyFilters = () => {
    setShowSuggestions(false)
    executeSearch()
  }

  // Limpiar todos los filtros
  const clearAll = () => {
    setQuery('')
    setDebouncedQuery('')
    setType('')
    setCategory('')
    setStatus('')
    setZone('')
    setResults(null)
    setSearched(false)
    setError(null)
    inputRef.current?.focus()
  }

  // Seleccionar sugerencia
  const handleSelectSuggestion = (suggestion) => {
    setQuery(suggestion)
    setDebouncedQuery(suggestion)
    setShowSuggestions(false)
    setTimeout(() => executeSearch(), 50)
  }

  // Manejar teclas en el input
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedSuggestionIndex(prev => 
        prev < suggestions.length - 1 ? prev + 1 : prev
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
        handleSelectSuggestion(suggestions[selectedSuggestionIndex])
      } else {
        setShowSuggestions(false)
        executeSearch()
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
    }
  }

  // Contar filtros activos
  const activeFilters = [type, category, status, zone].filter(Boolean).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-6 max-w-5xl">

          {/* Barra de búsqueda principal (estilo Google) */}
          <div className="mb-6">
            <div className="relative">
              <div className="flex items-center bg-white rounded-2xl shadow-md border border-gray-200 focus-within:shadow-lg focus-within:border-primary transition-all">
                <div className="pl-5 pr-2 text-gray-400">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => query.length >= 2 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Buscar empresas, sensores, contaminantes, reportes..."
                  className="flex-1 py-4 text-base outline-none bg-transparent placeholder:text-gray-400"
                  autoFocus
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="p-2 mr-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className={`p-2 mr-2 rounded-full transition-colors ${
                    showAdvanced || activeFilters > 0
                      ? 'text-primary bg-primary/10'
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <SlidersHorizontal className="w-5 h-5" />
                </button>
              </div>

              {/* Sugerencias (autocomplete) */}
              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-20"
                  >
                    {suggestions.map((suggestion, idx) => (
                      <SearchSuggestion
                        key={suggestion}
                        suggestion={suggestion}
                        query={query}
                        onSelect={handleSelectSuggestion}
                        index={idx}
                        isSelected={idx === selectedSuggestionIndex}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Filtros activos */}
            {activeFilters > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {type && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-primary/10 text-primary rounded-full">
                    Tipo: {type}
                    <button onClick={() => setType('')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {category && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-primary/10 text-primary rounded-full">
                    Categoría: {category}
                    <button onClick={() => setCategory('')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {status && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-primary/10 text-primary rounded-full">
                    Estado: {status}
                    <button onClick={() => setStatus('')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {zone && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs bg-primary/10 text-primary rounded-full">
                    Zona: {zone}
                    <button onClick={() => setZone('')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                <button
                  onClick={clearAll}
                  className="text-xs text-gray-500 hover:text-primary px-2"
                >
                  Limpiar todos
                </button>
              </div>
            )}
          </div>

          {/* Panel de filtros avanzados (colapsable) */}
          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden mb-6"
              >
                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Filter className="w-4 h-4 text-primary" />
                    <h3 className="font-semibold text-dark">Filtros avanzados</h3>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Tipo</label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none"
                      >
                        <option value="">Todos</option>
                        <option value="empresa">Empresa</option>
                        <option value="sensor">Sensor</option>
                        <option value="contaminante">Contaminante</option>
                        <option value="reporte">Reporte</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Categoría</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none"
                      >
                        <option value="">Todas</option>
                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Estado</label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none"
                      >
                        <option value="">Todos</option>
                        <option value="BUENO">Bueno</option>
                        <option value="MODERADO">Moderado</option>
                        <option value="ALTO">Alto</option>
                        <option value="CRITICO">Crítico</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Zona</label>
                      <select
                        value={zone}
                        onChange={(e) => setZone(e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none"
                      >
                        <option value="">Todas</option>
                        {zones.map(z => <option key={z} value={z}>{z}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end mt-4 gap-2">
                    <button
                      onClick={clearAll}
                      className="px-4 py-2 text-sm text-gray-500 hover:text-primary transition-colors"
                    >
                      Limpiar
                    </button>
                    <button
                      onClick={applyFilters}
                      className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
                    >
                      Aplicar filtros
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Resultados */}
          <div className="min-h-[400px]">
            {/* Loading */}
            {searching && (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <ResultSkeleton key={i} />)}
              </div>
            )}

            {/* Error */}
            {error && !searching && (
              <div className="text-center py-12">
                <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-dark mb-2">Error al buscar</h3>
                <p className="text-gray-500">{error}</p>
                <button
                  onClick={executeSearch}
                  className="mt-4 px-4 py-2 bg-primary text-white rounded-lg"
                >
                  Reintentar
                </button>
              </div>
            )}

            {/* Resultados */}
            {!searching && results && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {/* Barra de info */}
                <div className="flex items-center justify-between mb-4 text-sm">
                  <div>
                    {results.total > 0 ? (
                      <span className="text-gray-500">
                        <strong className="text-dark">{results.total}</strong> resultados
                        {results.query && <> para <strong className="text-primary">"{results.query}"</strong></>}
                        {results.took && <span className="text-gray-400 ml-2">({results.took} ms)</span>}
                      </span>
                    ) : (
                      <span className="text-gray-500">
                        No se encontraron resultados para <strong className="text-primary">"{results.query}"</strong>
                      </span>
                    )}
                  </div>
                </div>

                {/* Lista de resultados */}
                {results.items && results.items.length > 0 ? (
                  <div className="space-y-3">
                    {results.items.map((item, i) => (
                      <ResultCard key={item.id || i} item={item} query={results.query} index={i} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-200">
                    <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-dark mb-2">Sin resultados</h3>
                    <p className="text-gray-500 mb-4">
                      No encontramos resultados para tu búsqueda
                    </p>
                    <button
                      onClick={clearAll}
                      className="text-primary font-semibold hover:underline"
                    >
                      Limpiar búsqueda
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Estado inicial (sin búsqueda) */}
            {!searching && !searched && !results && (
              <div className="text-center py-16">
                <Search className="w-20 h-20 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-dark mb-3">
                  Busca en EcoManagerPro
                </h3>
                <p className="text-gray-500 max-w-md mx-auto mb-8">
                  Encuentra empresas contaminantes, sensores, reportes ciudadanos o información sobre contaminantes atmosféricos
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
                  {['contaminación del agua', 'PM2.5', 'zona industrial', 'sensor', 'planta automotriz', 'cementera', 'residuos', 'aire'].map(s => (
                    <button
                      key={s}
                      onClick={() => { setQuery(s); setDebouncedQuery(s); setTimeout(executeSearch, 50) }}
                      className="text-sm bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-full hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  )
}