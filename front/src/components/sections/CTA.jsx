import { motion } from 'framer-motion'
import Button from '../Button'

const CTA = () => {
  return (
    <section id="contacto" className="relative bg-gradient-brand py-20 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-10">
        <motion.div
          className="absolute top-0 left-0 w-96 h-96 bg-light rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, -50, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="container-custom relative z-10">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
            Únete a la Transformación Ambiental de San Juan del Río
          </h2>
          
          <p className="text-xl text-white/90 max-w-3xl mx-auto mb-10 leading-relaxed">
            Este proyecto académico busca generar conciencia sobre la importancia del monitoreo ambiental 
            basado en datos y demostrar cómo la tecnología puede contribuir al bienestar de nuestra comunidad. 
            Conoce más sobre la metodología aplicada, los resultados obtenidos y las posibilidades de 
            colaboración interinstitucional.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              href="#metodologia" 
              className="bg-white text-primary hover:bg-white/90 shadow-xl"
            >
              Consultar Metodología
            </Button>
            <Button 
              href="#resultados" 
              className="bg-white/10 border-2 border-white text-white hover:bg-white hover:text-primary"
            >
              Ver Resultados
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default CTA
