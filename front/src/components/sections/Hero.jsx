import { motion } from 'framer-motion'
import Button from '../Button'
import DashboardGif from '../../assets/EMPV.gif'

const Hero = () => {
  return (
    <section className="relative bg-gradient-brand pt-32 pb-20 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600">
          <path
            d="M0,200 Q300,100 600,200 T1200,200 L1200,600 L0,600 Z"
            fill="rgba(140,234,121,0.3)"
          />
        </svg>
      </div>

      <div className="container-custom relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
              Monitoreo Inteligente de Calidad del Aire en{' '}
              <span className="text-light">San Juan del Río</span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed">
              Sistema tecnológico de recopilación, análisis y visualización de datos ambientales 
              para la toma de decisiones informadas en políticas públicas
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button href="#solucion" variant="accent">
                Conocer el Proyecto
              </Button>
              <Button
                href="#indicadores"
                variant="secondary"
                className="bg-white/10 border-white text-white hover:bg-white hover:text-primary"
              >
                Ver Indicadores
              </Button>
            </div>
          </motion.div>

          {/* Floating GIF Card */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ y: -8 }}
            className="relative"
          >
            <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl bg-white">
              <img
                src={DashboardGif}
                alt="Visualización en tiempo real"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

        </div>
      </div>

      {/* Decorative Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          className="w-full h-16"
          preserveAspectRatio="none"
          viewBox="0 0 1200 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M0,50 C300,100 900,0 1200,50 L1200,120 L0,120 Z" fill="white" />
        </svg>
      </div>
    </section>
  )
}

export default Hero