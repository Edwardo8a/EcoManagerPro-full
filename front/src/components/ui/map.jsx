import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import { createCustomMarker } from './custom-markers'

let L = null

export function Map({ 
  center = [20.3880, -99.9574], 
  zoom = 13, 
  className,
  markers = [],
  tileStyle = 'light', // 'default', 'light', 'dark', 'terrain'
  ...props 
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const loadedRef = useRef(false)

  // Estilos de tiles disponibles
  const tileStyles = {
    default: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '© OpenStreetMap contributors'
    },
    light: {
      url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      attribution: '© OpenStreetMap © CartoDB'
    },
    dark: {
      url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
      attribution: '© OpenStreetMap © CartoDB'
    },
    terrain: {
      url: 'https://stamen-tiles-{s}.a.ssl.fastly.net/terrain/{z}/{x}/{y}.jpg',
      attribution: 'Map tiles by Stamen Design, OpenStreetMap'
    }
  }

  useEffect(() => {
    if (!mapRef.current || loadedRef.current) return

    const loadLeaflet = async () => {
      try {
        const leaflet = await import('leaflet')
        L = leaflet.default
        await import('leaflet/dist/leaflet.css')

        // Crear mapa
        const map = L.map(mapRef.current, {
          zoomControl: true,
          scrollWheelZoom: true,
        }).setView(center, zoom)

        // Agregar capa de tiles según estilo seleccionado
        const selectedStyle = tileStyles[tileStyle] || tileStyles.default
        L.tileLayer(selectedStyle.url, {
          attribution: selectedStyle.attribution,
          maxZoom: 19,
        }).addTo(map)

        mapInstanceRef.current = map
        loadedRef.current = true

        // Agregar marcadores personalizados
        markers.forEach(marker => {
          const customIcon = createCustomMarker(marker.status)
          const leafletMarker = L.marker(marker.position, { icon: customIcon }).addTo(map)
          
          if (marker.popup) {
            leafletMarker.bindPopup(marker.popup, {
              maxWidth: 300,
              className: 'custom-popup'
            })
          }
        })

      } catch (error) {
        console.error('Error cargando Leaflet:', error)
      }
    }

    loadLeaflet()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        loadedRef.current = false
      }
    }
  }, [center, zoom, markers, tileStyle])

  return (
    <div 
      ref={mapRef} 
      className={cn('w-full h-full rounded-lg bg-gray-100', className)}
      {...props}
    />
  )
}