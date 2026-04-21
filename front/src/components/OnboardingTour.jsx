// =====================================================
// OnboardingTour.jsx — Tour guiado por rol con react-joyride
// Se activa automáticamente la primera vez por rol
// Se puede relanzar manualmente desde el botón en Header
// =====================================================
import { Joyride, STATUS } from 'react-joyride'

// ── Clave de localStorage por rol ──
export const tourStorageKey = (rol) => `ecomanager_tour_done_${rol}`

// ── Pasos del tour por rol ──
const STEPS = {
  ciudadano: [
    {
      target: '#tour-mapa',
      title: 'Sensores Cercanos a Ti',
      content:
        'Este mapa muestra los sensores ambientales activos en tu zona. Haz clic en cualquier marcador para ver el nivel de PM2.5 en tiempo real.',
      placement: 'top',
      disableBeacon: true,
    },
    {
      target: '#tour-nuevo-reporte',
      title: 'Nuevo Reporte Ambiental',
      content:
        'Desde aquí puedes reportar situaciones ambientales en tu colonia: humo, malos olores, derrames, residuos y más. Recibirás un ID de seguimiento.',
      placement: 'bottom',
    },
    {
      target: '#tour-mis-reportes',
      title: 'Mis Reportes',
      content:
        'Aquí aparecen todos los reportes que has enviado. Puedes ver su estado: En Revisión, En Atención o Resuelto, y las respuestas oficiales de las autoridades.',
      placement: 'top',
    },
    {
      target: '#tour-chatbot',
      title: 'EcoAsistente Virtual',
      content:
        'Este botón abre el asistente virtual. Puedes preguntarle sobre la calidad del aire, sensores cercanos y cómo reportar contaminación.',
      placement: 'left',
    },
  ],

  empresa: [
    {
      target: '#tour-badge-aqi',
      title: 'Estado Ambiental AQI',
      content:
        'Este badge muestra el nivel de calidad del aire actual de tu empresa: BUENO, MODERADO, ALTO o CRÍTICO. Refleja el promedio de tus sensores registrados.',
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '#tour-metricas',
      title: 'Métricas de Emisiones',
      content:
        'Consulta en tiempo real los niveles de PM2.5, PM10 y O3 de tus sensores. Las barras de progreso muestran qué tan cerca estás del límite normativo OMS.',
      placement: 'top',
    },
    {
      target: '#tour-grafico-evolucion',
      title: 'Evolución de Emisiones',
      content:
        'Este gráfico muestra la tendencia de tus emisiones en las últimas semanas. Ideal para identificar patrones y planear acciones correctivas antes de una sanción.',
      placement: 'top',
    },
    {
      target: '#tour-chatbot',
      title: 'EcoAsistente Virtual',
      content:
        'El asistente virtual puede orientarte sobre normativas ambientales, rangos permisibles y acciones recomendadas para mejorar el desempeño de tu empresa.',
      placement: 'left',
    },
  ],

  gobierno: [
    {
      target: '#tour-stat-cards',
      title: 'Resumen Municipal',
      content:
        'Estas 5 tarjetas muestran de un vistazo el estado del municipio: total de empresas, sensores activos, empresas en estado crítico, reportes pendientes y el promedio de PM2.5.',
      placement: 'bottom',
      disableBeacon: true,
    },
    {
      target: '#tour-gestion-empresas',
      title: 'Gestión de Empresas',
      content:
        'Accede al panel CRUD completo de empresas contaminantes. Puedes registrar nuevas empresas, editar datos, consultar su historial ambiental y dar de baja.',
      placement: 'top',
    },
    {
      target: '#tour-gestion-usuarios',
      title: 'Gestión de Usuarios',
      content:
        'Administra los usuarios registrados en la plataforma. Puedes revisar cuentas por rol (ciudadano, empresa), zona y estado de activación.',
      placement: 'top',
    },
    {
      target: '#tour-mapa-consolidado',
      title: 'Mapa Consolidado',
      content:
        'Vista completa del municipio con todas las empresas y sensores georreferenciados. Útil para identificar zonas críticas y planificar inspecciones.',
      placement: 'top',
    },
    {
      target: '#tour-chatbot',
      title: 'EcoAsistente Virtual',
      content:
        'El asistente tiene acceso a datos municipales consolidados. Puede responder preguntas sobre calidad del aire, zonas críticas y empresas con mayor emisión.',
      placement: 'left',
    },
  ],
}

// ── Estilos del tour — color primary #009985, font Montserrat ──
const TOUR_STYLES = {
  options: {
    primaryColor: '#009985',
    backgroundColor: '#ffffff',
    arrowColor: '#ffffff',
    textColor: '#1a2e2e',
    overlayColor: 'rgba(0, 83, 87, 0.45)',
    fontFamily: "'Montserrat', sans-serif",
    zIndex: 10000,
    width: 360,
  },
  tooltip: {
    borderRadius: '14px',
    padding: '20px 24px',
    boxShadow: '0 8px 32px rgba(0,153,133,0.18)',
  },
  tooltipTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#005357',
    marginBottom: '8px',
  },
  tooltipContent: {
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#374151',
    padding: '0',
  },
  tooltipFooter: {
    marginTop: '16px',
  },
  buttonNext: {
    backgroundColor: '#009985',
    borderRadius: '8px',
    color: '#ffffff',
    fontWeight: '600',
    fontSize: '14px',
    padding: '8px 18px',
    outline: 'none',
    border: 'none',
  },
  buttonBack: {
    color: '#009985',
    fontWeight: '600',
    fontSize: '14px',
    marginRight: '8px',
  },
  buttonSkip: {
    color: '#6b7280',
    fontSize: '13px',
  },
  buttonClose: {
    color: '#9ca3af',
    top: '12px',
    right: '12px',
  },
  spotlight: {
    borderRadius: '12px',
  },
  beacon: {
    inner: '#009985',
    outer: '#8CEA79',
  },
}

// ══════════════════════════════════════════════════
// COMPONENTE PRINCIPAL
// Props:
//   rol       — 'ciudadano' | 'empresa' | 'gobierno'
//   run       — boolean controlado por el dashboard padre
//   onFinish  — callback cuando el tour termina o se salta
// ══════════════════════════════════════════════════
export default function OnboardingTour({ rol, run, onFinish }) {
  const handleCallback = ({ status }) => {
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      localStorage.setItem(tourStorageKey(rol), 'true')
      onFinish?.()
    }
  }

  const steps = STEPS[rol] ?? []

  if (!steps.length) return null

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      showProgress
      showSkipButton
      scrollToFirstStep
      scrollOffset={80}
      disableOverlayClose
      spotlightClicks={false}
      floaterProps={{ disableAnimation: false }}
      callback={handleCallback}
      locale={{
        back: 'Anterior',
        close: 'Cerrar',
        last: 'Finalizar',
        next: 'Siguiente',
        open: 'Abrir',
        skip: 'Saltar tour',
      }}
      styles={TOUR_STYLES}
    />
  )
}
