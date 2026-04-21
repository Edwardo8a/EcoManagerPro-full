// =====================================================
// Header.jsx - VERSIÓN CON BREADCRUMBS
// Agregar breadcrumbs debajo del header principal
// =====================================================
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, LayoutDashboard, ChevronDown, AlertTriangle,
  Building2, FileText, Map, LogOut, Menu, X,
  User, Factory, Landmark, Users, HelpCircle,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Breadcrumbs from '../Breadcrumbs';

const Header = ({ onRestartTour }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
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

  const publicNavItems = [
    { name: 'El Problema', href: '#problema' },
    { name: 'Solución', href: '#solucion' },
    { name: 'Beneficios', href: '#beneficios' },
  ];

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
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-white shadow-md' : 'bg-white/95'
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <nav className="container-custom">
          <div className="flex items-center justify-between h-16">
            
            {/* LOGO */}
            <Link to="/" className="flex items-center">
              <div className="text-xl font-extrabold">
                <span className="text-primary">Eco</span>
                <span className="text-dark">Manager</span>
                <span className="text-primary">Pro</span>
              </div>
            </Link>

            {/* NAVEGACIÓN PÚBLICA */}
            {!isAuthenticated && (
              <div className="hidden md:flex items-center space-x-4">
                {publicNavItems.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="text-sm text-gray-700 hover:text-primary font-medium transition-colors duration-300 relative group"
                  >
                    {item.name}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300" />
                  </a>
                ))}
              </div>
            )}

            {/* HEADER LOGUEADO */}
            {isAuthenticated && (
              <div className="hidden md:flex items-center space-x-3">
                
                {/* Búsqueda rápida */}
                <Link 
                  to="/search" 
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <Search className="w-4 h-4 text-gray-500" aria-hidden="true" />
                  <span className="text-sm text-gray-600">Buscar</span>
                </Link>

                {/* Dashboard rápido */}
                <Link
                  to={getDashboardRoute()}
                  className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  <span className="text-sm font-medium">Mi Dashboard</span>
                </Link>

                {/* Botón Ver tutorial — visible solo cuando el dashboard lo provee */}
                {onRestartTour && (
                  <button
                    onClick={onRestartTour}
                    title="Ver tutorial"
                    aria-label="Ver tutorial interactivo"
                    className="flex items-center gap-1.5 px-3 py-1.5 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                  >
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    <span className="text-sm font-medium hidden lg:inline">Ver tutorial</span>
                  </button>
                )}

                {/* Dropdown de usuario */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="flex flex-col items-start max-w-[150px]">
                      <span className="text-sm font-semibold text-gray-900 leading-tight truncate w-full">
                        {user?.name?.split(' ')[0] || 'Usuario'}
                      </span>
                      <span className="text-xs text-gray-500 leading-tight truncate w-full">
                        {user?.email}
                      </span>
                    </div>

                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>

                  {/* Menú desplegable */}
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50"
                      >
                        {/* Info del usuario */}
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || 'Usuario'}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          <span className="inline-block mt-2 px-2 py-1 text-xs font-semibold rounded"
                            style={{
                              backgroundColor: user?.role === 'ciudadano' ? '#DBEAFE' : 
                                             user?.role === 'empresa' ? '#E9D5FF' : '#D1FAE5',
                              color: user?.role === 'ciudadano' ? '#1E40AF' : 
                                     user?.role === 'empresa' ? '#6B21A8' : '#065F46'
                            }}
                          >
                            {user?.role === 'ciudadano' && <span className="flex items-center gap-1"><User className="w-3 h-3" aria-hidden="true" /> Ciudadano</span>}
                            {user?.role === 'empresa'   && <span className="flex items-center gap-1"><Factory className="w-3 h-3" aria-hidden="true" /> Empresa</span>}
                            {user?.role === 'gobierno'  && <span className="flex items-center gap-1"><Landmark className="w-3 h-3" aria-hidden="true" /> Gobierno</span>}
                          </span>
                        </div>

                        {/* Opciones del menú */}
                        <div className="py-2">
                          <Link
                            to={getDashboardRoute()}
                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                            Mi Dashboard
                          </Link>

                          {user?.role === 'ciudadano' && (
                            <Link
                              to="/mis-denuncias"
                              className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              onClick={() => setUserMenuOpen(false)}
                            >
                              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                              Mis Denuncias
                            </Link>
                          )}

                          {user?.role === 'gobierno' && (
                            <>
                              <Link
                                to="/admin/empresas"
                                className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Building2 className="w-4 h-4" aria-hidden="true" />
                                Administrar Empresas
                              </Link>
                              <Link
                                to="/admin/usuarios"
                                className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Users className="w-4 h-4" aria-hidden="true" />
                                Administrar Usuarios
                              </Link>
                              <Link
                                to="/admin/denuncias"
                                className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <FileText className="w-4 h-4" aria-hidden="true" />
                                Ver Todas las Denuncias
                              </Link>
                            </>
                          )}

                          <Link
                            to="/search"
                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Search className="w-4 h-4" aria-hidden="true" />
                            Búsqueda Avanzada
                          </Link>

                          <Link
                            to="/mapa"
                            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Map className="w-4 h-4" aria-hidden="true" />
                            Mapa Completo
                          </Link>
                        </div>

                        {/* Cerrar sesión */}
                        <div className="border-t border-gray-100 pt-2">
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4" aria-hidden="true" />
                            Cerrar Sesión
                          </button>
                        </div>

                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </div>
            )}

            {/* USER MENU (si NO está logueado) */}
            {!isAuthenticated && (
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm text-primary font-semibold hover:text-primary-600 transition-colors"
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/register"
                  className="text-sm bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors shadow-sm"
                >
                  Registrarse
                </Link>
              </div>
            )}

            {/* MOBILE MENU BUTTON */}
            <button 
              className="md:hidden p-2 text-gray-700 hover:text-primary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen
                ? <X className="w-6 h-6" aria-hidden="true" />
                : <Menu className="w-6 h-6" aria-hidden="true" />
              }
            </button>

          </div>

          {/* ✅ BREADCRUMBS - NUEVA SECCIÓN */}
          {isAuthenticated && (
            <div className="pb-3 pt-1 border-t border-gray-100">
              <Breadcrumbs />
            </div>
          )}

          {/* MOBILE MENU */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden bg-white border-t border-gray-100 py-4"
              >
                <div className="flex flex-col space-y-3">
                  
                  {!isAuthenticated && publicNavItems.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </a>
                  ))}
                  
                  {isAuthenticated && (
                    <>
                      <Link
                        to={getDashboardRoute()}
                        className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Mi Dashboard
                      </Link>
                      
                      {user?.role === 'ciudadano' && (
                        <Link
                          to="/mis-denuncias"
                          className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Mis Denuncias
                        </Link>
                      )}
                      
                      {user?.role === 'gobierno' && (
                        <>
                          <Link
                            to="/admin/empresas"
                            className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            Administrar Empresas
                          </Link>
                          <Link
                            to="/admin/usuarios"
                            className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            Administrar Usuarios
                          </Link>
                          <Link
                            to="/admin/denuncias"
                            className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            Todas las Denuncias
                          </Link>
                        </>
                      )}
                      
                      <Link
                        to="/search"
                        className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Búsqueda
                      </Link>
                      
                      <Link
                        to="/mapa"
                        className="text-sm text-gray-700 hover:text-primary font-medium px-4 py-2"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        Mapa
                      </Link>
                    </>
                  )}
                  
                  <div className="border-t border-gray-100 pt-4 px-4">
                    {isAuthenticated ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                            <span className="text-white font-bold">
                              {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{user?.name || 'Usuario'}</p>
                            <p className="text-xs text-gray-500">{user?.email}</p>
                          </div>
                        </div>
                        <button
                          onClick={handleLogout}
                          className="w-full text-left text-sm text-red-600 hover:text-red-800 font-semibold"
                        >
                          Cerrar sesión
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Link
                          to="/login"
                          className="block text-sm text-primary hover:text-primary-600 font-semibold"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Iniciar sesión
                        </Link>
                        <Link
                          to="/register"
                          className="block bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition-colors text-center text-sm"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          Registrarse
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.header>

      {/* ✅ Espaciador para compensar header + breadcrumbs */}
      <div className={isAuthenticated ? "h-24" : "h-16"} />
    </>
  );
};

export default Header;