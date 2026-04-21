// =====================================================
// ChatbotWidget.jsx - Widget de chat flotante
// EcoAsistente: responde consultas sobre calidad del aire
// Monta en App.jsx y aparece en todas las rutas autenticadas
// =====================================================
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Bot, Send } from 'lucide-react'

// ── Endpoint del webhook. Dejar vacío para usar respuestas locales. ──
const WEBHOOK_URL = ''

const QUICK_REPLIES = [
  '¿Cómo está el aire hoy?',
  '¿Dónde están los sensores?',
  '¿Cómo reporto contaminación?',
  '¿Qué empresas contaminan más?',
]

// ── Respuestas locales por palabras clave (se usan cuando WEBHOOK_URL está vacío) ──
function getLocalResponse(msg) {
  const m = msg.toLowerCase();

  if (m.includes('aire') || m.includes('calidad') || m.includes('pm2') || m.includes('hoy') || m.includes('cómo está')) {
    return 'Según los datos más recientes de San Juan del Río, el promedio municipal de PM2.5 es de 51.7 µg/m³ (clasificado como MODERADO). La Zona Industrial Norte registra los valores más altos. Se recomienda reducir actividades intensas al aire libre en esa zona.';
  }

  if (m.includes('sensor') || m.includes('dónde') || m.includes('donde') || m.includes('ubicacion') || m.includes('ubicación')) {
    return 'Contamos con 15 sensores ambientales en San Juan del Río: 4 en la Zona Industrial Norte, 3 en el Centro, 2 en la Zona Sur y 2 en Zona Oriente. Puedes verlos todos en el Mapa Ambiental desde el menú principal.';
  }

  if (m.includes('report') || m.includes('denuncia') || m.includes('contaminación') || m.includes('contamina') || m.includes('cómo reporto') || m.includes('como reporto')) {
    return 'Para reportar un problema ambiental: 1) Abre la sección "Denuncias" en el menú. 2) Completa el formulario con el tipo de daño, descripción y ubicación. 3) Recibirás un ID de seguimiento para verificar el estado en cualquier momento. El reporte es anónimo y gratuito.';
  }

  if (m.includes('empresa') || m.includes('industria') || m.includes('contaminan más') || m.includes('contamina más')) {
    return 'Las 5 empresas con mayor emisión de PM2.5 en el municipio son:\n1. Cementera SJ — 125 µg/m³\n2. Fundidora Metales — 118 µg/m³\n3. Planta Automotriz — 110 µg/m³\n4. Ladrillera — 90 µg/m³\n5. Recicladora — 88 µg/m³\nTodas se encuentran en la Zona Industrial Norte.';
  }

  return 'Puedo ayudarte con información sobre calidad del aire, sensores ambientales, cómo reportar contaminación o las empresas con mayores emisiones en San Juan del Río. Usa los botones de respuesta rápida o escribe tu pregunta.';
}

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'bot',
  text: 'Hola, soy EcoAsistente. Puedo ayudarte con información sobre la calidad del aire, sensores y reportes ambientales en San Juan del Río. ¿En qué te puedo ayudar?',
}

// ── 3 puntos animados para el estado de carga ──
const TypingDots = () => (
  <div className="flex items-center gap-1 px-1 py-0.5" aria-label="El asistente está escribiendo">
    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:0ms]" />
    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:150ms]" />
    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce [animation-delay:300ms]" />
  </div>
)

// ── Burbuja individual de mensaje ──
const MessageBubble = ({ message }) => {
  const isBot = message.role === 'bot'

  return (
    <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-3`}>
      {isBot && (
        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mr-2 mt-0.5">
          <Bot className="w-4 h-4 text-white" aria-hidden="true" />
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isBot
            ? 'bg-gray-100 text-gray-800 rounded-tl-sm'
            : 'bg-primary text-white rounded-tr-sm'
        }`}
      >
        {message.loading ? <TypingDots /> : message.text}
      </div>
    </div>
  )
}

// ── Componente principal ──
export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME_MESSAGE])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Scroll al último mensaje cada vez que cambia la lista
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Foco en el input al abrir
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 200)
    }
  }, [isOpen])

  const handleSend = async (text) => {
    const msg = (text ?? inputValue).trim()
    if (!msg || isLoading) return

    setInputValue('')

    const userId = Date.now()
    const loadingId = userId + 1

    // Agregar mensaje del usuario
    setMessages(prev => [...prev, { id: userId, role: 'user', text: msg }])

    // Agregar placeholder de carga del bot
    setMessages(prev => [...prev, { id: loadingId, role: 'bot', loading: true }])
    setIsLoading(true)

    // ── Sin webhook: responder con lógica local por palabras clave ──
    if (!WEBHOOK_URL) {
      await new Promise(r => setTimeout(r, 800))
      setMessages(prev => prev.map(m =>
        m.id === loadingId
          ? { id: loadingId, role: 'bot', text: getLocalResponse(msg) }
          : m
      ))
      setIsLoading(false)
      return
    }

    // ── Llamada al webhook ──
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const data = await res.json()
      setMessages(prev => prev.map(m =>
        m.id === loadingId
          ? { id: loadingId, role: 'bot', text: data.response || 'No se recibió una respuesta válida.' }
          : m
      ))
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === loadingId
          ? { id: loadingId, role: 'bot', text: 'Error al conectar con el servicio. Verifica tu conexión e intenta de nuevo.' }
          : m
      ))
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      {/* ── Panel de chat ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed bottom-24 right-6 z-[1200] w-[calc(100vw-1.5rem)] sm:w-[380px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
            role="dialog"
            aria-label="Chat con EcoAsistente"
          >
            {/* Header */}
            <div className="bg-primary px-4 py-3 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm leading-tight">EcoAsistente</p>
                  <p className="text-white/70 text-xs leading-tight">San Juan del Río · Calidad del Aire</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar chat"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Área de mensajes */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {messages.map(msg => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick replies */}
            <div className="px-3 pb-2 flex-shrink-0">
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {QUICK_REPLIES.map(reply => (
                  <button
                    key={reply}
                    onClick={() => handleSend(reply)}
                    disabled={isLoading}
                    className="flex-shrink-0 text-xs text-primary border border-primary/30 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-full font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="px-3 pb-3 flex-shrink-0">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Escribe tu pregunta..."
                  disabled={isLoading}
                  aria-label="Mensaje para EcoAsistente"
                  className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none disabled:opacity-50"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!inputValue.trim() || isLoading}
                  aria-label="Enviar mensaje"
                  className="w-8 h-8 bg-primary hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                >
                  <Send className="w-4 h-4 text-white" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Botón flotante ── */}
      <motion.button
        id="tour-chatbot"
        onClick={() => setIsOpen(prev => !prev)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        aria-label={isOpen ? 'Cerrar EcoAsistente' : 'Abrir EcoAsistente'}
        className="fixed bottom-6 right-6 z-[1200] w-14 h-14 bg-primary hover:bg-primary/90 text-white rounded-full shadow-lg flex items-center justify-center transition-colors"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <MessageCircle className="w-6 h-6" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  )
}
