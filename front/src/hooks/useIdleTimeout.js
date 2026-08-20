// =====================================================
// useIdleTimeout.js - Hook para detectar inactividad
// =====================================================
import { useEffect, useRef } from 'react';
import { useAuth } from '../context/authContext';

const DEFAULT_TIMEOUT = 30 * 60 * 1000; // 30 minutos
const WARNING_TIMEOUT = 60 * 1000; // 1 minuto antes (aviso)

export const useIdleTimeout = (timeoutMs = DEFAULT_TIMEOUT, onLogout) => {
  const { logout, user } = useAuth();
  const timeoutRef = useRef(null);
  const warningRef = useRef(null);
  const [showWarning, setShowWarning] = useState(false);

  const resetTimer = () => {
    // Limpiar timers existentes
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningRef.current) clearTimeout(warningRef.current);
    
    // Ocultar warning
    setShowWarning(false);
    
    // Solo para usuarios autenticados
    if (!user) return;
    
    // Timer de advertencia (1 minuto antes)
    warningRef.current = setTimeout(() => {
      setShowWarning(true);
    }, timeoutMs - WARNING_TIMEOUT);
    
    // Timer de cierre de sesión
    timeoutRef.current = setTimeout(async () => {
      if (onLogout) {
        await onLogout();
      } else {
        await logout();
        window.location.href = '/login?session=expired';
      }
    }, timeoutMs);
  };

  useEffect(() => {
    if (!user) return;

    // Eventos que reinician el timer
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
      'keydown'
    ];

    const handleActivity = () => {
      resetTimer();
    };

    // Registrar eventos
    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Iniciar timer
    resetTimer();

    // Cleanup
    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningRef.current) clearTimeout(warningRef.current);
    };
  }, [user]);

  return { showWarning, resetTimer };
};