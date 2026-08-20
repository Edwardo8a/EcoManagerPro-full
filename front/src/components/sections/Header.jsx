// =====================================================
// Header.jsx - NAVEGACIÓN PROFESIONAL DE ALTO CONTRASTE
// =====================================================
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, LayoutDashboard, ChevronDown, AlertTriangle,
  Building2, FileText, Map, LogOut, Menu, X,
  User, Factory, Landmark, Users, HelpCircle, ShieldCheck, Activity, PlusCircle
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Header = ({ onRestartTour }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const getDashboardRoute = () => {
    if (!user) return '/dashboard';
    const dashboardMap = {
      ciudadano: '/dashboard/ciudadano',
      empresa: '/dashboard/empresa',
      gobierno: '/dashboard/gobierno',
    };
    return dashboardMap[user.role] || '/dashboard';
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          isScrolled ? 'bg-white shadow-md py-3 border-b border-slate-200' : 'bg-white py-4 border-b border-slate-200'
        }`}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* LOGO */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white font-black shadow-md">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="text-xl font-black tracking-tight leading-none text-slate-900">
                  Eco<span className="text-teal-600">Manager</span><span className="text-teal-700 text-xs ml-1 font-bold">PRO</span>
                </div>
                <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mt-0.5">San Juan del Río</span>
              </div>
            </Link>

            {/* LIVE SYSTEM STATUS BADGE */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-xs font-bold text-teal-800">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-pulse"></span>
              <span>Monitoreo Ambiental Activo</span>
            </div>

            {/* HEADER LOGUEADO */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center space-x-3">
                
                {/* Búsqueda rápida */}
                <Link 
                  to="/search" 
                  className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-semibold transition-all text-xs"
                >
                  <Search className="w-4 h-4 text-teal-700" />
                  <span>Buscar</span>
                </Link>

                {/* Dashboard rápido */}
                <Link
                  to={getDashboardRoute()}
                  className="btn-emerald text-xs !py-2 !px-4"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Mi Dashboard</span>
                </Link>

                {/* Dropdown de usuario */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl hover:bg-slate-200 transition-all"
                  >
                    <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-black text-sm">
                      {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                    </div>
                    
                    <div className="flex flex-col items-start max-w-[130px]">
                      <span className="text-xs font-bold text-slate-900 truncate w-full">
                        {user?.name?.split(' ')[0] || 'Usuario'}
                      </span>
                      <span className="text-[10px] text-teal-700 capitalize font-bold">
                        {user?.role || 'Ciudadano'}
                      </span>
                    </div>

                    <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50"
                      >
                        <div className="px-4 py-2 border-b border-slate-100">
                          <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                        </div>

                        <Link
                          to={getDashboardRoute()}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-800 transition-colors font-semibold"
                        >
                          <LayoutDashboard className="w-4 h-4 text-teal-600" />
                          <span>Panel Principal</span>
                        </Link>

                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-600 hover:bg-rose-50 transition-colors text-left border-t border-slate-100 font-semibold mt-1"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-3">
                <Link to="/login" className="btn-outline-emerald text-xs !py-2 !px-4">
                  <span>Iniciar Sesión</span>
                </Link>
                <Link to="/register" className="btn-emerald text-xs !py-2 !px-4">
                  <span>Registrarse</span>
                </Link>
              </div>
            )}

            {/* BOTÓN MÓVIL */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>
      </header>

      {/* FLOATING IKUS RESPONSIVE NAVBAR FOR MOBILE */}
      {isAuthenticated && (
        <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 bg-white rounded-2xl p-2 flex items-center justify-around border border-slate-200 shadow-xl">
          <Link to={getDashboardRoute()} className="flex flex-col items-center p-2 text-teal-700 font-bold">
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] mt-1">Inicio</span>
          </Link>
          <Link to="/denuncias/nueva" className="flex flex-col items-center p-2 text-slate-600 hover:text-teal-700 font-bold">
            <PlusCircle className="w-5 h-5" />
            <span className="text-[10px] mt-1">Reportar</span>
          </Link>
          <Link to="/search" className="flex flex-col items-center p-2 text-slate-600 hover:text-teal-700 font-bold">
            <Search className="w-5 h-5" />
            <span className="text-[10px] mt-1">Buscar</span>
          </Link>
          <button onClick={handleLogout} className="flex flex-col items-center p-2 text-rose-600 font-bold">
            <LogOut className="w-5 h-5" />
            <span className="text-[10px] mt-1">Salir</span>
          </button>
        </div>
      )}
    </>
  );
};

export default Header;