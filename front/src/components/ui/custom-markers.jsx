import L from 'leaflet'

// Función para crear marcadores personalizados según el estado
export function createCustomMarker(status) {
  const colors = {
    BUENO: '#10b981',      // Verde
    MODERADO: '#f59e0b',   // Amarillo/Naranja
    ALTO: '#ef4444',       // Rojo
    CRITICO: '#991b1b',    // Rojo oscuro
  }

  const color = colors[status] || '#6b7280'

  const svgIcon = `
    <svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
          <feOffset dx="0" dy="2" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.3"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 26 16 26s16-14 16-26c0-8.837-7.163-16-16-16z" 
            fill="${color}" 
            filter="url(#shadow)"/>
      <circle cx="16" cy="16" r="6" fill="white"/>
      <circle cx="16" cy="16" r="4" fill="${color}"/>
    </svg>
  `

  return L.divIcon({
    className: 'custom-marker',
    html: svgIcon,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42],
  })
}

// Marcador para empresas
export function createCompanyMarker() {
  const svgIcon = `
    <svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 12 16 26 16 26s16-14 16-26c0-8.837-7.163-16-16-16z" 
            fill="#005357"/>
      <rect x="11" y="11" width="10" height="10" fill="white"/>
      <line x1="13" y1="13" x2="13" y2="19" stroke="#005357" stroke-width="1"/>
      <line x1="16" y1="13" x2="16" y2="19" stroke="#005357" stroke-width="1"/>
      <line x1="19" y1="13" x2="19" y2="19" stroke="#005357" stroke-width="1"/>
    </svg>
  `

  return L.divIcon({
    className: 'custom-marker',
    html: svgIcon,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42],
  })
}