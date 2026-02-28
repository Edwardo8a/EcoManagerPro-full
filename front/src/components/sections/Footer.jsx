const Footer = () => {
  const links = {
    proyecto: [
      { nombre: 'Metodología', href: '#metodologia' },
      { nombre: 'Equipo', href: '#equipo' },
      { nombre: 'Documentación Técnica', href: '#documentacion' },
    ],
    recursos: [
      { nombre: 'Indicadores', href: '#indicadores' },
      { nombre: 'Reportes', href: '#reportes' },
      { nombre: 'API', href: '#api' },
    ],
    contacto: [
      { nombre: 'Contacto', href: '#contacto' },
      { nombre: 'Colabora', href: '#colabora' },
      { nombre: 'Privacidad', href: '#privacidad' },
    ]
  }

  return (
    <footer className="bg-dark text-white border-t-4 border-accent">
      <div className="container-custom py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Logo y Descripción */}
          <div className="md:col-span-1">
            <div className="text-2xl font-extrabold mb-4">
              <span className="text-light">Eco</span>
              <span className="text-white">Manager</span>
              <span className="text-accent">Pro</span>
            </div>
            <p className="text-white/70 text-sm">
              Monitoreo ambiental inteligente para un futuro sostenible
            </p>
          </div>

          {/* Enlaces - Proyecto */}
          <div>
            <h3 className="font-bold text-lg mb-4">Proyecto</h3>
            <ul className="space-y-2">
              {links.proyecto.map((link, index) => (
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

          {/* Enlaces - Recursos */}
          <div>
            <h3 className="font-bold text-lg mb-4">Recursos</h3>
            <ul className="space-y-2">
              {links.recursos.map((link, index) => (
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

          {/* Enlaces - Contacto */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contacto</h3>
            <ul className="space-y-2">
              {links.contacto.map((link, index) => (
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
