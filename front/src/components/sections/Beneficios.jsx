import { motion } from 'framer-motion'
import Card from '../Card'

const Beneficios = () => {
  const beneficios = [
    {
      numero: '1',
      titulo: 'Para Autoridades Municipales',
      descripcion: 'Datos objetivos y actualizados para diseñar políticas públicas ambientales efectivas. Permite identificar zonas críticas, evaluar el impacto de acciones implementadas y priorizar inversiones en mitigación de contaminación.'
    },
    {
      numero: '2',
      titulo: 'Para la Ciudadanía',
      descripcion: 'Acceso transparente y en tiempo real a información sobre la calidad del aire en su municipio. Empodera a los ciudadanos para tomar decisiones informadas sobre actividades al aire libre, salud respiratoria y participación en iniciativas ambientales.'
    },
    {
      numero: '3',
      titulo: 'Para Investigadores',
      descripcion: 'Base de datos histórica y actualizada que facilita estudios ambientales, identificación de tendencias estacionales, y generación de conocimiento científico sobre contaminación atmosférica en contextos urbano-industriales locales.'
    },
    {
      numero: '4',
      titulo: 'Modelo Replicable',
      descripcion: 'Metodología completa y documentada que otros municipios pueden adaptar e implementar. Contribuye al desarrollo de capacidades tecnológicas a nivel regional y promueve la innovación en gestión ambiental municipal.'
    }
  ]

  return (
    <section id="beneficios" className="section bg-gray-50">
      <div className="container-custom">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-display text-dark mb-4">
            Beneficios del Proyecto
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Impacto social, académico y tecnológico del sistema de monitoreo ambiental
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {beneficios.map((beneficio, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card className="relative pl-20 min-h-[200px]">
                <div className="absolute left-6 top-6 w-16 h-16 rounded-full bg-gradient-brand flex items-center justify-center text-white text-2xl font-extrabold shadow-brand-md">
                  {beneficio.numero}
                </div>
                
                <h3 className="text-xl font-bold text-dark mb-3">
                  {beneficio.titulo}
                </h3>
                
                <p className="text-gray-600">
                  {beneficio.descripcion}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Beneficios
