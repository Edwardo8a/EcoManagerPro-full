// =====================================================
// IdleWarningModal.jsx - Modal de advertencia por inactividad
// =====================================================
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock, LogOut } from 'lucide-react';

export default function IdleWarningModal({ show, onStay, onLogout, remainingSeconds }) {
  const [seconds, setSeconds] = useState(remainingSeconds || 60);

  useEffect(() => {
    if (!show) return;
    
    setSeconds(remainingSeconds || 60);
    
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
  }, [show, remainingSeconds]);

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
}