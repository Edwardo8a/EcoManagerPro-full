import { motion } from 'framer-motion'
import Card from '../Card'

const Problema = () => {
  const stats = [
    {
      title: 'Contexto Nacional',
      image: '🏭',
      description: 'México enfrenta niveles preocupantes de contaminación del aire, especialmente en zonas urbanas e industriales. La falta de datos precisos dificulta la implementación de políticas públicas efectivas.',
      stat: '38,000 muertes anuales',
      statDetail: 'relacionadas con la mala calidad del aire en el país según datos de la Organización Mundial de la Salud (2023)'
    },
    {
      title: 'Situación en San Juan del Río',
      image: '🏙️',
      description: 'El crecimiento industrial y urbano del municipio ha incrementado la necesidad de monitoreo ambiental continuo y sistemático.',
      stat: '297,804 habitantes',
      statDetail: 'potencialmente afectados por los niveles de contaminación atmosférica',
      problem: 'Datos ambientales dispersos, ausencia de sistemas de monitoreo centralizado, y dificultad para generar políticas públicas basadas en evidencia científica.'
    }
  ]

  return (
    <section id="problema" className="section bg-gray-50">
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
            El Problema Ambiental
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            La contaminación atmosférica representa un desafío crítico para la salud pública 
            y el medio ambiente de San Juan del Río
          </p>
        </motion.div>

        {/* Content Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {stats.map((item, index) => (
            <Card key={index} className="border-l-4 border-primary">
              {/* Image Placeholder */}
              <div className="mb-6 aspect-video bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                <div className="text-center">
                  <div className="text-6xl mb-2">{item.image}</div>
                  <p className="text-sm text-gray-500">
                    Imagen: {item.title}
                  </p>
                </div>
              </div>

              <h3 className="text-2xl font-bold text-dark mb-4">
                {item.title}
              </h3>
              
              <p className="text-gray-600 mb-6">
                {item.description}
              </p>

              <div className="bg-gradient-brand text-white px-6 py-4 rounded-lg mb-4">
                <div className="text-3xl font-extrabold mb-1">
                  {item.stat}
                </div>
                <p className="text-white/90 text-sm">
                  {item.statDetail}
                </p>
              </div>

              {item.problem && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm">
                    <span className="font-bold text-dark">Problemática actual: </span>
                    <span className="text-gray-600">{item.problem}</span>
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Problema
