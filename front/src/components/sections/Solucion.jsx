// =====================================================
// Solucion.jsx - CON ICONOS LUCIDE
// Todos los emojis reemplazados por iconos profesionales
// =====================================================
import { motion } from 'framer-motion'
import Card from '../Card'

// ✅ IMPORTS DE ICONOS LUCIDE
import { Radio, Bot, BarChart3, Cpu, Monitor, TrendingUp } from 'lucide-react'

const Solucion = () => {
  const pilares = [
    {
      numero: '1',
      icon: <Radio className="w-12 h-12" />,  // 📡 → Radio
      titulo: 'Recopilación de Datos',
      descripcion: 'Red de sensores IoT distribuidos estratégicamente en el municipio capturan datos de contaminantes atmosféricos en tiempo real, 24/7.'
    },
    {
      numero: '2',
      icon: <Bot className="w-12 h-12" />,  // 🤖 → Bot
      titulo: 'Procesamiento Inteligente',
      descripcion: 'Algoritmos de análisis procesan la información recopilada, identifican patrones y generan reportes comprensibles para diferentes audiencias.'
    },
    {
      numero: '3',
      icon: <BarChart3 className="w-12 h-12" />,  // 📊 → BarChart3
      titulo: 'Visualización Clara',
      descripcion: 'Dashboard intuitivo presenta resultados de forma accesible para autoridades, investigadores y ciudadanos interesados en conocer la calidad del aire.'
    }
  ]

  const galeria = [
    { 
      icon: <Cpu className="w-16 h-16 text-primary" />,  // 📡 → Cpu (IoT)
      titulo: 'Sensores IoT', 
      descripcion: 'Red de dispositivos' 
    },
    { 
      icon: <Monitor className="w-16 h-16 text-primary" />,  // 💻 → Monitor
      titulo: 'Dashboard Web', 
      descripcion: 'Interfaz de usuario' 
    },
    { 
      icon: <TrendingUp className="w-16 h-16 text-primary" />,  // 📈 → TrendingUp
      titulo: 'Visualización de Datos', 
      descripcion: 'Gráficos e informes' 
    }
  ]

  return (
    <section id="solucion" className="section bg-white">
      <div className="container-custom">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-display text-dark mb-4">
            La Solución Propuesta
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            EcoManagerPro es una plataforma tecnológica integral que transforma datos ambientales 
            en información accionable para autoridades municipales, investigadores y ciudadanía
          </p>
        </motion.div>

        {/* 3 Pilares */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {pilares.map((pilar, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="text-center h-full relative overflow-hidden group">
                {/* Decorative top border */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                
                {/* ✅ Icon Circle - ACTUALIZADO */}
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-light to-accent flex items-center justify-center shadow-brand-md text-white">
                  {pilar.icon}
                </div>

                <div className="absolute top-6 right-6 text-6xl font-extrabold text-primary/10">
                  {pilar.numero}
                </div>

                <h3 className="text-xl font-bold text-dark mb-4">
                  {pilar.titulo}
                </h3>

                <p className="text-gray-600">
                  {pilar.descripcion}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Descripción del Alcance */}
        <Card className="bg-gray-50 border-l-4 border-accent mb-12">
          <h3 className="text-2xl font-bold text-dark mb-4">
            Alcance y Contribución del Proyecto
          </h3>
          <p className="text-gray-600 mb-4">
            Este proyecto académico demuestra cómo la tecnología puede facilitar el monitoreo ambiental 
            municipal, sirviendo como <span className="font-bold text-dark">modelo replicable para otros municipios</span> del 
            estado de Querétaro y del país. El sistema integra componentes de hardware (sensores ambientales), 
            software (procesamiento y visualización de datos) y metodología científica para generar información 
            confiable que apoye la <span className="font-bold text-dark">toma de decisiones en políticas ambientales</span>.
          </p>
          <p className="text-gray-600">
            La plataforma contribuye a la <span className="font-bold text-dark">transparencia gubernamental</span> al 
            hacer accesibles los datos ambientales a la ciudadanía, y facilita la{' '}
            <span className="font-bold text-dark">colaboración entre autoridades, academia y sociedad civil</span> en 
            la construcción de un municipio más sostenible.
          </p>
        </Card>

        {/* ✅ Galería del Sistema - ACTUALIZADA */}
        <div className="grid md:grid-cols-3 gap-6">
          {galeria.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="text-center h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 hover:border-primary transition-colors">
                <div className="mb-4">{item.icon}</div>
                <h4 className="font-bold text-dark mb-2">{item.titulo}</h4>
                <p className="text-sm text-gray-500">{item.descripcion}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Solucion