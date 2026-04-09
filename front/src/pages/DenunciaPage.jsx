// src/pages/DenunciaPage.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone,
  ClipboardList,
  Search,
  MapPin,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Lock,
  X,
  FileText,
} from 'lucide-react';
import Header from '../components/sections/Header';
import Footer from '../components/sections/Footer';
import { denunciaService } from '../services/denunciaService';

// Tipos de denuncia permitidos
const TIPOS_DENUNCIA = [
  'Contaminación del agua',
  'Contaminación del aire',
  'Residuos y basura',
  'Deforestación',
  'Contaminación sonora',
  'Descarga de aguas residuales',
  'Otro',
];

// Niveles de urgencia — sin emojis, con punto de color semántico
const URGENCIAS = [
  { value: 'baja',    label: 'Baja',    dotColor: 'bg-green-500',  color: 'bg-green-100 text-green-700' },
  { value: 'media',   label: 'Media',   dotColor: 'bg-yellow-500', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'alta',    label: 'Alta',    dotColor: 'bg-orange-500', color: 'bg-orange-100 text-orange-700' },
  { value: 'critica', label: 'Crítica', dotColor: 'bg-red-500',    color: 'bg-red-100 text-red-700' },
];

export default function DenunciaPage() {
  const [step, setStep] = useState(1); // 1: formulario, 2: confirmación, 3: seguimiento
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [successData, setSuccessData] = useState(null);
  const [seguimientoId, setSeguimientoId] = useState('');
  const [denunciaEncontrada, setDenunciaEncontrada] = useState(null);
  const [buscandoDenuncia, setBuscandoDenuncia] = useState(false);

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
    _captchaA: 0,
    _captchaB: 0,
    _captcha: '',
    _hp: '', // honeypot (debe quedar vacío)
  });

  // Generar captcha al montar el componente
  useEffect(() => {
    const { a, b } = denunciaService.generateCaptcha();
    setFormData(prev => ({ ...prev, _captchaA: a, _captchaB: b }));
  }, []);

  // Obtener ubicación actual
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Tu navegador no soporta geolocalización');
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          coordenadas: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        }));
        setGeoLoading(false);
      },
      () => {
        setError('No se pudo obtener tu ubicación. Puedes ingresarla manualmente.');
        setGeoLoading(false);
      }
    );
  };

  // Manejar cambios en el formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: null }));
    }
    if (error) setError(null);
  };

  // Refrescar captcha
  const refreshCaptcha = () => {
    const { a, b } = denunciaService.generateCaptcha();
    setFormData(prev => ({ ...prev, _captchaA: a, _captchaB: b, _captcha: '' }));
  };

  // Enviar formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    try {
      const response = await denunciaService.crearDenuncia(formData);
      setSuccessData(response);
      setStep(2);
    } catch (err) {
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      } else {
        setError(err.error || err.message || 'Error al enviar la denuncia');
      }
    } finally {
      setLoading(false);
      refreshCaptcha();
    }
  };

  // Buscar denuncia por ID
  const buscarDenuncia = async () => {
    if (!seguimientoId.trim()) {
      setError('Ingresa un ID de seguimiento');
      return;
    }

    setBuscandoDenuncia(true);
    setError(null);

    try {
      const response = await denunciaService.obtenerDenuncia(seguimientoId.trim());
      setDenunciaEncontrada(response.denuncia);
    } catch (err) {
      setError(err.error || err.message || 'Error al buscar la denuncia');
      setDenunciaEncontrada(null);
    } finally {
      setBuscandoDenuncia(false);
    }
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-MX', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  };

  // Color del badge según estado
  const getEstadoColor = (estado) => {
    const colores = {
      nueva:      'bg-blue-100 text-blue-700',
      en_proceso: 'bg-yellow-100 text-yellow-700',
      atendida:   'bg-green-100 text-green-700',
      cerrada:    'bg-gray-100 text-gray-700',
      rechazada:  'bg-red-100 text-red-700',
    };
    return colores[estado] || 'bg-gray-100 text-gray-700';
  };

  // Icono del estado — reemplaza los emojis de formatEstado
  const EstadoIcon = ({ estado }) => {
    const map = {
      nueva:      <FileText className="w-3 h-3 inline mr-1" aria-hidden="true" />,
      en_proceso: <RefreshCw className="w-3 h-3 inline mr-1" aria-hidden="true" />,
      atendida:   <CheckCircle2 className="w-3 h-3 inline mr-1" aria-hidden="true" />,
      cerrada:    <Lock className="w-3 h-3 inline mr-1" aria-hidden="true" />,
      rechazada:  <X className="w-3 h-3 inline mr-1" aria-hidden="true" />,
    };
    const labels = {
      nueva: 'Nueva', en_proceso: 'En proceso', atendida: 'Atendida',
      cerrada: 'Cerrada', rechazada: 'Rechazada',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getEstadoColor(estado)}`}>
        {map[estado] || null}{labels[estado] || estado}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main>
        <div className="container-custom py-8 max-w-4xl">

          {/* Encabezado */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-extrabold text-dark mb-2 flex items-center gap-3">
              <Megaphone className="w-8 h-8 text-primary" aria-hidden="true" />
              Sistema de Denuncias Ambientales
            </h1>
            <p className="text-gray-600">
              Reporta problemas ambientales en San Juan del Río. Tu denuncia será atendida por las autoridades correspondientes.
            </p>
          </motion.div>

          {/* Selector de paso */}
          <div className="flex gap-2 mb-8 bg-white p-2 rounded-xl shadow-sm">
            <button
              onClick={() => setStep(1)}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                step === 1
                  ? 'bg-primary text-white shadow-brand-sm'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              1. Nueva Denuncia
            </button>
            <button
              onClick={() => setStep(3)}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                step === 3
                  ? 'bg-primary text-white shadow-brand-sm'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              2. Seguimiento
            </button>
          </div>

          <AnimatePresence mode="wait">
            {/* Paso 1: Formulario de denuncia */}
            {step === 1 && (
              <motion.div
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white rounded-2xl shadow-brand-md p-6 md:p-8"
              >
                <h2 className="text-xl font-bold text-dark mb-6 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-primary" aria-hidden="true" />
                  Registrar nueva denuncia
                </h2>

                {error && (
                  <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot - campo oculto */}
                  <input
                    type="text"
                    name="_hp"
                    value={formData._hp}
                    onChange={handleChange}
                    className="hidden"
                    tabIndex="-1"
                    autoComplete="off"
                  />

                  {/* Tipo de denuncia */}
                  <div>
                    <label htmlFor="tipo" className="block text-sm font-semibold text-gray-700 mb-1">
                      Tipo de daño ambiental <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="tipo"
                      name="tipo"
                      value={formData.tipo}
                      onChange={handleChange}
                      required
                      className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                        fieldErrors.tipo ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Selecciona un tipo</option>
                      {TIPOS_DENUNCIA.map(tipo => (
                        <option key={tipo} value={tipo}>{tipo}</option>
                      ))}
                    </select>
                    {fieldErrors.tipo && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.tipo}</p>
                    )}
                  </div>

                  {/* Descripción */}
                  <div>
                    <label htmlFor="descripcion" className="block text-sm font-semibold text-gray-700 mb-1">
                      Descripción <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="descripcion"
                      name="descripcion"
                      value={formData.descripcion}
                      onChange={handleChange}
                      required
                      rows="4"
                      className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                        fieldErrors.descripcion ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Describe el problema con el mayor detalle posible..."
                    />
                    {fieldErrors.descripcion && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.descripcion}</p>
                    )}
                  </div>

                  {/* Ubicación */}
                  <div>
                    <label htmlFor="ubicacion" className="block text-sm font-semibold text-gray-700 mb-1">
                      Ubicación <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="ubicacion"
                        type="text"
                        name="ubicacion"
                        value={formData.ubicacion}
                        onChange={handleChange}
                        required
                        className={`flex-1 border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                          fieldErrors.ubicacion ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Ej: Colonia Centro, Calle 5 de Mayo #123"
                      />
                      <button
                        type="button"
                        onClick={getCurrentLocation}
                        disabled={geoLoading}
                        className="px-4 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-1"
                        title="Usar mi ubicación actual"
                        aria-label="Obtener ubicación actual"
                      >
                        <MapPin className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    {fieldErrors.ubicacion && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.ubicacion}</p>
                    )}
                    {formData.coordenadas && (
                      <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        Coordenadas: {formData.coordenadas.lat.toFixed(6)}, {formData.coordenadas.lng.toFixed(6)}
                      </p>
                    )}
                  </div>

                  {/* Fecha y hora del incidente */}
                  <div>
                    <label htmlFor="fechaHora" className="block text-sm font-semibold text-gray-700 mb-1">
                      Fecha y hora del incidente
                    </label>
                    <input
                      id="fechaHora"
                      type="datetime-local"
                      name="fechaHora"
                      value={formData.fechaHora}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>

                  {/* Responsable (opcional) */}
                  <div>
                    <label htmlFor="responsable" className="block text-sm font-semibold text-gray-700 mb-1">
                      ¿Conoces al responsable? (opcional)
                    </label>
                    <input
                      id="responsable"
                      type="text"
                      name="responsable"
                      value={formData.responsable}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
                      placeholder="Nombre de empresa, persona, etc."
                    />
                  </div>

                  {/* Urgencia */}
                  <div>
                    <p className="block text-sm font-semibold text-gray-700 mb-1">
                      Nivel de urgencia
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {URGENCIAS.map(u => (
                        <label
                          key={u.value}
                          className={`
                            flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all
                            ${formData.urgencia === u.value
                              ? 'border-primary bg-primary/5'
                              : 'border-gray-200 hover:border-primary/30'
                            }
                          `}
                        >
                          <input
                            type="radio"
                            name="urgencia"
                            value={u.value}
                            checked={formData.urgencia === u.value}
                            onChange={handleChange}
                            className="hidden"
                          />
                          {/* Punto de color semántico en lugar de emoji */}
                          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${u.dotColor}`} aria-hidden="true" />
                          <span className={`text-sm font-semibold ${u.color.split(' ')[1]}`}>
                            {u.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Contacto */}
                  <div>
                    <label htmlFor="contacto" className="block text-sm font-semibold text-gray-700 mb-1">
                      Teléfono de contacto (opcional)
                    </label>
                    <input
                      id="contacto"
                      type="tel"
                      name="contacto"
                      value={formData.contacto}
                      onChange={handleChange}
                      className={`w-full border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 ${
                        fieldErrors.contacto ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="10-13 dígitos"
                    />
                    {fieldErrors.contacto && (
                      <p className="mt-1 text-sm text-red-600">{fieldErrors.contacto}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">
                      Solo para seguimiento de tu denuncia
                    </p>
                  </div>

                  {/* Captcha matemático */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Verificación humana <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold bg-white px-4 py-2 rounded-lg border border-gray-300">
                        {formData._captchaA} + {formData._captchaB} =
                      </span>
                      <input
                        type="number"
                        name="_captcha"
                        value={formData._captcha}
                        onChange={handleChange}
                        required
                        aria-label="Resultado de la suma"
                        className={`w-24 border rounded-lg px-3 py-2 text-center focus:outline-none focus:ring-2 focus:ring-primary/30 ${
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
                        <RefreshCw className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>
                    {fieldErrors.captcha && (
                      <p className="mt-2 text-sm text-red-600">{fieldErrors.captcha}</p>
                    )}
                    {fieldErrors.duplicado && (
                      <p className="mt-2 text-sm text-red-600">{fieldErrors.duplicado}</p>
                    )}
                  </div>

                  {/* Botones */}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="flex-1 py-3 px-4 border border-gray-300 text-gray-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-primary text-white py-3 px-4 rounded-lg font-semibold hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Enviando...
                        </>
                      ) : (
                        'Enviar denuncia'
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Paso 2: Confirmación */}
            {step === 2 && successData && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl shadow-brand-md p-8 text-center"
              >
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" aria-hidden="true" />
                </div>

                <h2 className="text-2xl font-bold text-dark mb-2">
                  ¡Denuncia registrada!
                </h2>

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

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => {
                      setStep(1);
                      setFormData({
                        tipo: '',
                        descripcion: '',
                        ubicacion: '',
                        fechaHora: '',
                        responsable: '',
                        urgencia: 'media',
                        contacto: '',
                        coordenadas: null,
                        _captchaA: 0,
                        _captchaB: 0,
                        _captcha: '',
                        _hp: '',
                      });
                      refreshCaptcha();
                    }}
                    className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors"
                  >
                    Nueva denuncia
                  </button>
                  <button
                    onClick={() => {
                      setSeguimientoId(successData.idSeguimiento);
                      setStep(3);
                    }}
                    className="px-6 py-3 border border-primary text-primary rounded-lg font-semibold hover:bg-primary/5 transition-colors"
                  >
                    Dar seguimiento
                  </button>
                </div>
              </motion.div>
            )}

            {/* Paso 3: Seguimiento */}
            {step === 3 && (
              <motion.div
                key="seguimiento"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Buscador de denuncia */}
                <div className="bg-white rounded-2xl shadow-brand-md p-6">
                  <h2 className="text-xl font-bold text-dark mb-4 flex items-center gap-2">
                    <Search className="w-5 h-5 text-primary" aria-hidden="true" />
                    Seguimiento de denuncia
                  </h2>

                  {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={seguimientoId}
                      onChange={(e) => setSeguimientoId(e.target.value.toUpperCase())}
                      placeholder="Ej: ECO-202602-XXXXXX"
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/30 font-mono"
                      aria-label="ID de seguimiento"
                    />
                    <button
                      onClick={buscarDenuncia}
                      disabled={buscandoDenuncia}
                      className="px-6 bg-primary text-white rounded-lg font-semibold hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      {buscandoDenuncia ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Buscando...
                        </>
                      ) : (
                        'Buscar'
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Ingresa el ID de seguimiento que recibiste al registrar tu denuncia
                  </p>
                </div>

                {/* Resultado de la búsqueda */}
                {denunciaEncontrada && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-brand-md p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-dark">
                        Detalles de la denuncia
                      </h3>
                      <EstadoIcon estado={denunciaEncontrada.estado} />
                    </div>

                    <div className="grid gap-4">
                      <div>
                        <p className="text-xs text-gray-500">ID de seguimiento</p>
                        <p className="font-mono font-bold text-primary">{denunciaEncontrada.idSeguimiento}</p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Tipo</p>
                        <p className="font-medium">{denunciaEncontrada.tipo}</p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Descripción</p>
                        <p className="text-gray-700">{denunciaEncontrada.descripcion}</p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">Ubicación</p>
                        <p className="text-gray-700">{denunciaEncontrada.ubicacion}</p>
                        {denunciaEncontrada.coordenadas && (
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                            {denunciaEncontrada.coordenadas.lat}, {denunciaEncontrada.coordenadas.lng}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Fecha de recepción</p>
                          <p className="text-sm">{formatDate(denunciaEncontrada.fechaRecepcion)}</p>
                        </div>
                        {denunciaEncontrada.fechaHora && (
                          <div>
                            <p className="text-xs text-gray-500">Fecha del incidente</p>
                            <p className="text-sm">{formatDate(denunciaEncontrada.fechaHora)}</p>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Urgencia</p>
                          <p className="text-sm capitalize">{denunciaEncontrada.urgencia}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Fuente</p>
                          <p className="text-sm capitalize">{denunciaEncontrada.fuente}</p>
                        </div>
                      </div>

                      {denunciaEncontrada.responsable && (
                        <div>
                          <p className="text-xs text-gray-500">Responsable señalado</p>
                          <p className="text-sm">{denunciaEncontrada.responsable}</p>
                        </div>
                      )}

                      {denunciaEncontrada.notaAdmin && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Nota de la autoridad</p>
                          <p className="text-sm text-gray-700">{denunciaEncontrada.notaAdmin}</p>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => setDenunciaEncontrada(null)}
                      className="mt-6 w-full py-2 text-gray-500 hover:text-primary transition-colors text-sm"
                    >
                      Buscar otra denuncia
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
}
