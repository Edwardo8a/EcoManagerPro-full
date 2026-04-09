// =====================================================
// DenunciaForm.jsx - Formulario de Denuncia
// Extraído de DenunciaPage para usar en Modal
// =====================================================
import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  MapPin,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'
import { denunciaService } from '../services/denunciaService'

// Tipos de denuncia
const TIPOS_DENUNCIA = [
  'Contaminación del agua',
  'Contaminación del aire',
  'Residuos y basura',
  'Deforestación',
  'Contaminación sonora',
  'Descarga de aguas residuales',
  'Otro',
]

// Niveles de urgencia — sin emojis, con punto de color semántico
const URGENCIAS = [
  { value: 'baja',    label: 'Baja',    dotColor: 'bg-green-500',  color: 'bg-green-100 text-green-700' },
  { value: 'media',   label: 'Media',   dotColor: 'bg-yellow-500', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'alta',    label: 'Alta',    dotColor: 'bg-orange-500', color: 'bg-orange-100 text-orange-700' },
  { value: 'critica', label: 'Crítica', dotColor: 'bg-red-500',    color: 'bg-red-100 text-red-700' },
]

export default function DenunciaForm({ onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false)
  const [geoLoading, setGeoLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [step, setStep] = useState('form') // 'form' | 'success'
  const [successData, setSuccessData] = useState(null)

  // Estado del formulario
  const [formData, setFormData] = useState({
    tipo: '',
    descripcion: '',
    ubicacion: '',
    fechaHora: '',
    responsable: '',
    urgencia: 'media',
    contacto: '',
    coordenadas: null,
    _captchaA: Math.floor(Math.random() * 10) + 1,
    _captchaB: Math.floor(Math.random() * 10) + 1,
    _captcha: '',
    _hp: '',
  })

  // Obtener ubicación actual — sin alert(), usa setError
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización')
      return
    }

    setGeoLoading(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          coordenadas: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        }))
        setGeoLoading(false)
      },
      () => {
        setError('No se pudo obtener tu ubicación. Puedes ingresarla manualmente.')
        setGeoLoading(false)
      }
    )
  }

  // Manejar cambios
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: null }))
    }
    if (error) setError(null)
  }

  // Refrescar captcha
  const refreshCaptcha = () => {
    setFormData(prev => ({
      ...prev,
      _captchaA: Math.floor(Math.random() * 10) + 1,
      _captchaB: Math.floor(Math.random() * 10) + 1,
      _captcha: ''
    }))
  }

  // Enviar formulario
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setFieldErrors({})

    try {
      const response = await denunciaService.crearDenuncia(formData)
      setSuccessData(response)
      setStep('success')

      // Notificar éxito al componente padre después de 3 segundos
      setTimeout(() => {
        if (onSuccess) onSuccess(response)
      }, 3000)
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors)
      } else {
        setError(err.error || err.message || 'Error al enviar la denuncia')
      }
    } finally {
      setLoading(false)
      refreshCaptcha()
    }
  }

  // Vista de éxito
  if (step === 'success' && successData) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-600" aria-hidden="true" />
        </div>

        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          ¡Denuncia registrada!
        </h3>

        <p className="text-gray-600 mb-6">
          {successData.mensaje}
        </p>

        <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-6">
          <p className="text-sm text-gray-600 mb-2">Tu número de seguimiento es:</p>
          <p className="text-3xl font-mono font-bold text-primary mb-2">
            {successData.idSeguimiento}
          </p>
          <p className="text-xs text-gray-500">
            Guárdalo para dar seguimiento a tu denuncia
          </p>
        </div>

        <button
          onClick={() => onSuccess && onSuccess(successData)}
          className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors"
        >
          Cerrar
        </button>
      </motion.div>
    )
  }

  // Formulario
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot */}
      <input
        type="text"
        name="_hp"
        value={formData._hp}
        onChange={handleChange}
        className="hidden"
        tabIndex="-1"
        autoComplete="off"
      />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Tipo */}
      <div>
        <label htmlFor="df-tipo" className="block text-sm font-semibold text-gray-700 mb-1">
          Tipo de daño ambiental <span className="text-red-500">*</span>
        </label>
        <select
          id="df-tipo"
          name="tipo"
          value={formData.tipo}
          onChange={handleChange}
          required
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 ${
            fieldErrors.tipo ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="">Selecciona un tipo</option>
          {TIPOS_DENUNCIA.map(tipo => (
            <option key={tipo} value={tipo}>{tipo}</option>
          ))}
        </select>
        {fieldErrors.tipo && <p className="mt-1 text-xs text-red-600">{fieldErrors.tipo}</p>}
      </div>

      {/* Descripción */}
      <div>
        <label htmlFor="df-descripcion" className="block text-sm font-semibold text-gray-700 mb-1">
          Descripción <span className="text-red-500">*</span>
        </label>
        <textarea
          id="df-descripcion"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          required
          rows="3"
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 ${
            fieldErrors.descripcion ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Describe el problema con el mayor detalle posible..."
        />
        {fieldErrors.descripcion && <p className="mt-1 text-xs text-red-600">{fieldErrors.descripcion}</p>}
      </div>

      {/* Ubicación */}
      <div>
        <label htmlFor="df-ubicacion" className="block text-sm font-semibold text-gray-700 mb-1">
          Ubicación <span className="text-red-500">*</span>
        </label>
        <div className="flex gap-2">
          <input
            id="df-ubicacion"
            type="text"
            name="ubicacion"
            value={formData.ubicacion}
            onChange={handleChange}
            required
            className={`flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 ${
              fieldErrors.ubicacion ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ej: Colonia Centro, Calle 5 de Mayo #123"
          />
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={geoLoading}
            className="px-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center"
            title="Usar mi ubicación actual"
            aria-label="Obtener ubicación actual"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {fieldErrors.ubicacion && <p className="mt-1 text-xs text-red-600">{fieldErrors.ubicacion}</p>}
        {formData.coordenadas && (
          <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
            <MapPin className="w-3 h-3" aria-hidden="true" />
            {formData.coordenadas.lat.toFixed(6)}, {formData.coordenadas.lng.toFixed(6)}
          </p>
        )}
      </div>

      {/* Fecha y hora */}
      <div>
        <label htmlFor="df-fechaHora" className="block text-sm font-semibold text-gray-700 mb-1">
          Fecha y hora del incidente
        </label>
        <input
          id="df-fechaHora"
          type="datetime-local"
          name="fechaHora"
          value={formData.fechaHora}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Responsable */}
      <div>
        <label htmlFor="df-responsable" className="block text-sm font-semibold text-gray-700 mb-1">
          ¿Conoces al responsable? (opcional)
        </label>
        <input
          id="df-responsable"
          type="text"
          name="responsable"
          value={formData.responsable}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          placeholder="Nombre de empresa, persona, etc."
        />
      </div>

      {/* Urgencia */}
      <div>
        <p className="block text-sm font-semibold text-gray-700 mb-1">
          Nivel de urgencia
        </p>
        <div className="grid grid-cols-2 gap-2">
          {URGENCIAS.map(u => (
            <label
              key={u.value}
              className={`flex items-center justify-center gap-2 p-2 rounded-lg border-2 cursor-pointer transition-all ${
                formData.urgencia === u.value
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-primary/30'
              }`}
            >
              <input
                type="radio"
                name="urgencia"
                value={u.value}
                checked={formData.urgencia === u.value}
                onChange={handleChange}
                className="hidden"
              />
              {/* Punto de color semántico */}
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${u.dotColor}`} aria-hidden="true" />
              <span className={`text-xs font-semibold ${u.color.split(' ')[1]}`}>
                {u.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Contacto */}
      <div>
        <label htmlFor="df-contacto" className="block text-sm font-semibold text-gray-700 mb-1">
          Teléfono de contacto (opcional)
        </label>
        <input
          id="df-contacto"
          type="tel"
          name="contacto"
          value={formData.contacto}
          onChange={handleChange}
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 ${
            fieldErrors.contacto ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="10 dígitos"
        />
        {fieldErrors.contacto && <p className="mt-1 text-xs text-red-600">{fieldErrors.contacto}</p>}
      </div>

      {/* Captcha */}
      <div className="bg-gray-50 p-3 rounded-lg">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Verificación humana <span className="text-red-500">*</span>
        </label>
        <div className="flex items-center gap-2">
          <span className="text-base font-bold bg-white px-3 py-2 rounded-lg border border-gray-300">
            {formData._captchaA} + {formData._captchaB} =
          </span>
          <input
            type="number"
            name="_captcha"
            value={formData._captcha}
            onChange={handleChange}
            required
            aria-label="Resultado de la suma"
            className={`w-20 border rounded-lg px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary/30 ${
              fieldErrors.captcha ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={refreshCaptcha}
            className="p-2 text-gray-500 hover:text-primary transition-colors"
            title="Nuevos números"
            aria-label="Generar nuevos números"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {fieldErrors.captcha && <p className="mt-2 text-xs text-red-600">{fieldErrors.captcha}</p>}
      </div>

      {/* Botones */}
      <div className="flex gap-3 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 border border-gray-300 text-gray-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-sm"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-primary text-white py-2.5 px-4 rounded-lg font-semibold hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Enviando...
            </>
          ) : (
            'Enviar denuncia'
          )}
        </button>
      </div>
    </form>
  )
}
