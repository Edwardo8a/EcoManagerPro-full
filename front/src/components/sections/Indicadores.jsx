import { motion } from 'framer-motion'

const Indicadores = () => {
  const indicadores = [
    {
      nombre: 'PM2.5',
      descripcion: 'Partículas finas suspendidas menores a 2.5 micrómetros de diámetro',
      unidad: 'µg/m³',
      riesgo: 'Alto - Penetran profundamente en el sistema respiratorio'
    },
    {
      nombre: 'PM10',
      descripcion: 'Partículas suspendidas menores a 10 micrómetros de diámetro',
      unidad: 'µg/m³',
      riesgo: 'Moderado - Afectan las vías respiratorias superiores'
    },
    {
      nombre: 'O₃',
      descripcion: 'Ozono troposférico (a nivel del suelo)',
      unidad: 'ppb',
      riesgo: 'Alto - Potente irritante del sistema respiratorio'
    },
    {
      nombre: 'NO₂',
      descripcion: 'Dióxido de nitrógeno',
      unidad: 'ppb',
      riesgo: 'Moderado - Agrava enfermedades respiratorias existentes'
    },
    {
      nombre: 'CO',
      descripcion: 'Monóxido de carbono',
      unidad: 'ppm',
      riesgo: 'Alto - Reduce capacidad de transporte de oxígeno en sangre'
    },
    {
      nombre: 'SO₂',
      descripcion: 'Dióxido de azufre',
      unidad: 'ppb',
      riesgo: 'Moderado - Irrita el sistema respiratorio y mucosas'
    }
  ]

  return (
    <section id="indicadores" className="section bg-white">
      <div className="container-custom">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-display text-dark mb-4">
            Indicadores Ambientales Monitoreados
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Principales contaminantes atmosféricos bajo seguimiento continuo por la plataforma
          </p>
        </motion.div>

        <motion.div
          className="overflow-x-auto rounded-lg shadow-brand-md"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <table className="w-full bg-white">
            <thead className="bg-gradient-brand text-white">
              <tr>
                <th className="px-6 py-4 text-left font-bold uppercase tracking-wider">
                  Indicador
                </th>
                <th className="px-6 py-4 text-left font-bold uppercase tracking-wider">
                  Descripción
                </th>
                <th className="px-6 py-4 text-left font-bold uppercase tracking-wider">
                  Unidad
                </th>
                <th className="px-6 py-4 text-left font-bold uppercase tracking-wider">
                  Riesgo para Salud
                </th>
              </tr>
            </thead>
            <tbody>
              {indicadores.map((indicador, index) => (
                <motion.tr
                  key={index}
                  className={`border-b border-gray-200 hover:bg-light/10 transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  }`}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <td className="px-6 py-4">
                    <span className="text-xl font-bold text-primary">
                      {indicador.nombre}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {indicador.descripcion}
                  </td>
                  <td className="px-6 py-4 text-gray-700 font-semibold">
                    {indicador.unidad}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`font-semibold ${
                      indicador.riesgo.startsWith('Alto') ? 'text-red-600' : 'text-orange-600'
                    }`}>
                      {indicador.riesgo}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        <motion.div
          className="mt-8 p-6 bg-gray-50 border-l-4 border-accent rounded"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <p className="text-gray-700">
            <span className="font-bold">Nota metodológica:</span> Los valores de referencia y límites 
            de exposición se basan en las Normas Oficiales Mexicanas (NOM-020-SSA1-2021, NOM-025-SSA1-2021) 
            y las directrices de la Organización Mundial de la Salud (OMS) sobre calidad del aire. La 
            plataforma compara continuamente los datos recopilados con estos estándares para generar alertas tempranas.
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export default Indicadores
