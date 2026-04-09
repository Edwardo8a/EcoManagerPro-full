import { motion } from 'framer-motion'
import { Globe, Building2 } from 'lucide-react'
import Card from '../Card'
import imgContextoNacional from '../../assets/contexto-nacional.png'
import imgSanJuan from '../../assets/san-juan-del-rio.png'

const Problema = () => {
  const stats = [
    {
      title: 'Contexto Nacional',
      icon: <Globe className="w-12 h-12 text-primary" aria-hidden="true" />,
      image: imgContextoNacional,
      imageAlt: 'Mapa de México mostrando zonas de contaminación del aire',
      description: 'México enfrenta niveles preocupantes de contaminación del aire, especialmente en zonas urbanas e industriales. La falta de datos precisos dificulta la implementación de políticas públicas efectivas.',
      stat: '38,000 muertes anuales',
      statDetail: 'relacionadas con la mala calidad del aire en el país según datos de la Organización Mundial de la Salud (2023)'
    },
    {
      title: 'Situación en San Juan del Río',
      icon: <Building2 className="w-12 h-12 text-primary" aria-hidden="true" />,
      image: imgSanJuan,
      imageAlt: 'Vista aérea de San Juan del Río con zonas industriales',
      description: 'El crecimiento industrial y urbano del municipio ha incrementado la necesidad de monitoreo ambiental continuo y sistemático.',
      stat: '297,804 habitantes',
      statDetail: 'potencialmente afectados por los niveles de contaminación atmosférica',
      problem: 'Datos ambientales dispersos, ausencia de sistemas de monitoreo centralizado, y dificultad para generar políticas públicas basadas en evidencia científica.'
    }
  ]

  return (
    <section id="problema" className="section bg-white">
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
          <p className="text-lg text-dark/70 max-w-3xl mx-auto">
            La contaminación atmosférica representa un desafío crítico para la salud pública
            y el medio ambiente de San Juan del Río
          </p>
        </motion.div>

        {/* Content Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {stats.map((item, index) => (
            <Card key={index} className="border-l-4 border-primary">
              {/* Imagen real del asset */}
              <div className="mb-6 aspect-video bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <h3 className="text-heading text-dark mb-4">
                {item.title}
              </h3>
              
              <p className="text-dark/70 mb-6">
                {item.description}
              </p>

              <div className="bg-gradient-brand text-white px-6 py-4 rounded-lg mb-4">
                <div className="text-2xl sm:text-3xl font-extrabold mb-1 break-words">
                  {item.stat}
                </div>
                <p className="text-white/90 text-sm">
                  {item.statDetail}
                </p>
              </div>

              {item.problem && (
                <div className="mt-6 pt-6 border-t border-dark/20">
                  <p className="text-sm">
                    <span className="font-bold text-dark">Problemática actual: </span>
                    <span className="text-dark/70">{item.problem}</span>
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
