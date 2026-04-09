const Footer = () => {
  // Solo enlaces que corresponden a secciones reales de la landing page
  const seccionesLanding = [
    { nombre: 'El Problema', href: '#problema' },
    { nombre: 'La Solución', href: '#solucion' },
    { nombre: 'Beneficios', href: '#beneficios' },
    { nombre: 'Indicadores', href: '#indicadores' },
  ]

  return (
    <footer className="bg-dark text-white border-t-4 border-accent">
      <div className="container-custom py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Logo y Descripción */}
          <div className="md:col-span-1">
            <div className="text-2xl font-extrabold mb-4">
              <span className="text-light">Eco</span>
              <span className="text-white">Manager</span>
              <span className="text-accent">Pro</span>
            </div>
            <p className="text-white/70 text-sm mb-4">
              Monitoreo ambiental inteligente para un futuro sostenible en San Juan del Río, Querétaro.
            </p>
          </div>

          {/* Secciones de la plataforma */}
          <div>
            <h3 className="font-bold text-lg mb-4">Plataforma</h3>
            <ul className="space-y-2">
              {seccionesLanding.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-white/70 hover:text-accent transition-colors"
                  >
                    {link.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Información del proyecto */}
          <div>
            <h3 className="font-bold text-lg mb-4">Proyecto Académico</h3>
            <ul className="space-y-2 text-white/70 text-sm">
              <li>Universidad Tecnológica de San Juan del Río</li>
              <li>T.S.U. en Desarrollo y Gestión de Software</li>
              <li>San Juan del Río, Querétaro</li>
              <li className="pt-1">Ciclo escolar 2025–2026</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 text-center">
          <p className="text-white/70 text-sm mb-2">
            <strong>EcoManager Pro</strong> - Proyecto Académico de Monitoreo Ambiental
          </p>
          <p className="text-white/60 text-sm">
            Universidad Tecnológica de Querétaro | San Juan del Río, Querétaro | 2026
          </p>
          <p className="text-white/50 text-xs mt-4">
            © 2026 EcoManager Pro. Datos ambientales para un futuro sostenible.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
