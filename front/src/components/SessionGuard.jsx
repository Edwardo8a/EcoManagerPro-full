// =====================================================
// SessionGuard.jsx - Envuelve la app para controlar inactividad
// Tiempo de inactividad: 3 minutos
// =====================================================
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/authContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock, LogOut } from 'lucide-react';

const IDLE_TIMEOUT = 3 * 60 * 1000; // 3 minutos (180,000 ms)
const WARNING_TIMEOUT = 30 * 1000; // 30 segundos antes (a los 2.5 minutos)

// Modal de advertencia
const IdleWarningModal = ({ show, onStay, onLogout, remainingSeconds }) => {
  const [seconds, setSeconds] = useState(remainingSeconds || 30);

  useEffect(() => {
    if (!show) return;
    
    setSeconds(remainingSeconds || 30);
    
    const interval = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [show, remainingSeconds, onLogout]);

  if (!show) return null;

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-[1500] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-4 text-center">
              <AlertTriangle className="w-12 h-12 text-white mx-auto mb-2" />
              <h2 className="text-xl font-bold text-white">Sesión por expirar</h2>
            </div>
            
            <div className="p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-600 mb-4">
                <Clock className="w-5 h-5" />
                <span>Por inactividad, tu sesión cerrará en:</span>
              </div>
              
              <div className="text-5xl font-bold text-primary mb-6">
                {Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}
              </div>
              
              <p className="text-sm text-gray-500 mb-6">
                ¿Sigues ahí? Haz clic en "Continuar sesión" para seguir activo.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={onLogout}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
                <button
                  onClick={onStay}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors"
                >
                  Continuar sesión
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default function SessionGuard({ children }) {
  const { logout, user } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const timeoutRef = useRef(null);
  const warningRef = useRef(null);

  const resetTimer = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningRef.current) clearTimeout(warningRef.current);
    
    setShowWarning(false);
    
    if (!user) return;
    
    // Timer de advertencia (30 segundos antes de cerrar)
    warningRef.current = setTimeout(() => {
      setShowWarning(true);
    }, IDLE_TIMEOUT - WARNING_TIMEOUT);
    
    // Timer de cierre de sesión (3 minutos total)
    timeoutRef.current = setTimeout(async () => {
      await logout();
      window.location.href = '/login?session=expired';
    }, IDLE_TIMEOUT);
  };

  const handleActivity = () => {
    resetTimer();
  };

  const handleStay = () => {
    setShowWarning(false);
    resetTimer();
  };

  const handleLogout = async () => {
    setShowWarning(false);
    await logout();
    window.location.href = '/login?session=expired';
  };

  useEffect(() => {
    if (!user) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click', 'keydown'];

    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    resetTimer();

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (warningRef.current) clearTimeout(warningRef.current);
    };
  }, [user]);

  if (!user) return <>{children}</>;

  return (
    <>
      <IdleWarningModal
        show={showWarning}
        onStay={handleStay}
        onLogout={handleLogout}
        remainingSeconds={30}
      />
      {children}
    </>
  );
}