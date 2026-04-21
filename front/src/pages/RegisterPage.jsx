import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const DASHBOARD_MAP = {
  ciudadano: '/dashboard/ciudadano',
  empresa:   '/dashboard/empresa',
  gobierno:  '/dashboard/gobierno',
  admin:     '/dashboard/gobierno',
}

// Validación de fortaleza de contraseña
const validatePasswordStrength = (password) => {
  const checks = {
    minLength: password.length >= 8,
    hasUpperCase: /[A-Z]/.test(password),
    hasLowerCase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  
  const passedChecks = Object.values(checks).filter(Boolean).length;
  
  let strength = 0;
  let strengthText = '';
  let strengthColor = '';
  
  if (password.length === 0) {
    strength = 0;
    strengthText = '';
    strengthColor = 'bg-gray-200';
  } else if (passedChecks <= 2) {
    strength = 25;
    strengthText = 'Débil';
    strengthColor = 'bg-red-500';
  } else if (passedChecks <= 3) {
    strength = 50;
    strengthText = 'Regular';
    strengthColor = 'bg-orange-500';
  } else if (passedChecks <= 4) {
    strength = 75;
    strengthText = 'Buena';
    strengthColor = 'bg-yellow-500';
  } else {
    strength = 100;
    strengthText = 'Fuerte';
    strengthColor = 'bg-green-500';
  }
  
  return { checks, strength, strengthText, strengthColor, passedChecks };
};

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    nombre: '', email: '', password: '', confirmPassword: '',
    rol: 'ciudadano', zona: 'Centro',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    checks: {},
    strength: 0,
    strengthText: '',
    strengthColor: 'bg-gray-200',
    passedChecks: 0
  });
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user) {
      navigate(DASHBOARD_MAP[user.role] || '/dashboard/ciudadano', { replace: true })
    }
  }, [user, authLoading, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    if (name === 'password') {
      setPasswordStrength(validatePasswordStrength(value));
    }
  };

  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) errors.push('Al menos 8 caracteres');
    if (!/[A-Z]/.test(password)) errors.push('Al menos una mayúscula');
    if (!/[a-z]/.test(password)) errors.push('Al menos una minúscula');
    if (!/\d/.test(password)) errors.push('Al menos un número');
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push('Al menos un carácter especial (!@#$%^&*)');
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.nombre.trim()) {
      return setError('El nombre es obligatorio');
    }
    
    const passwordErrors = validatePassword(formData.password);
    if (passwordErrors.length > 0) {
      return setError(`Contraseña insegura: ${passwordErrors.join(', ')}`);
    }
    
    if (formData.password !== formData.confirmPassword) {
      return setError('Las contraseñas no coinciden');
    }

    setLoading(true);
    try {
      await register({
        name:   formData.nombre.trim(),
        nombre: formData.nombre.trim(),
        email:  formData.email.trim().toLowerCase(),
        password: formData.password,
        rol:  formData.rol,
        zone: formData.zona,
      });
    } catch (err) {
      if (err.errors && Array.isArray(err.errors)) {
        setError(err.errors.map(e => e.msg).join(', '));
      } else {
        setError(err.message || 'Error al registrar usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  const passwordErrors = validatePassword(formData.password);
  const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;
  const doPasswordsMatch = formData.password === formData.confirmPassword && formData.password.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
      >
        <div className="bg-gradient-brand p-6 text-center relative">
          <Link to="/" className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-light transition-colors" aria-label="Volver al inicio">
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Link>
          <Link to="/" className="inline-block">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              Eco<span className="text-light">Manager</span><span className="text-accent">Pro</span>
            </span>
          </Link>
          <p className="text-white/80 text-sm sm:text-base mt-2">Crea tu cuenta gratuita</p>
        </div>

        <div className="p-6 sm:p-8 max-h-[70vh] overflow-y-auto">
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {/* Nombre */}
            <div>
              <label htmlFor="reg-nombre" className="block text-sm font-semibold text-gray-700 mb-1">Nombre completo *</label>
              <input id="reg-nombre" type="text" name="nombre" value={formData.nombre} onChange={handleChange} required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-base"
                placeholder="Juan Pérez" />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-gray-700 mb-1">Correo electrónico *</label>
              <input id="reg-email" type="email" name="email" value={formData.email} onChange={handleChange} required
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-base"
                placeholder="correo@ejemplo.com" />
            </div>

            {/* Tipo de usuario */}
            <div>
              <label htmlFor="reg-rol" className="block text-sm font-semibold text-gray-700 mb-1">Tipo de usuario *</label>
              <select id="reg-rol" name="rol" value={formData.rol} onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors bg-white text-base">
                <option value="ciudadano">Ciudadano</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">Acceso a datos públicos y reportes</p>
            </div>

            {/* Zona */}
            <div>
              <label htmlFor="reg-zona" className="block text-sm font-semibold text-gray-700 mb-1">Zona de residencia *</label>
              <select id="reg-zona" name="zona" value={formData.zona} onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors bg-white text-base">
                <option value="Centro">Centro</option>
                <option value="Zona Industrial Norte">Zona Industrial Norte</option>
                <option value="Zona Sur">Zona Sur</option>
                <option value="Zona Oriente">Zona Oriente</option>
                <option value="Zona Norte">Zona Norte</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">Se usa para mostrar datos ambientales de tu área</p>
            </div>

            {/* Contraseña con medidor de fortaleza */}
            <div>
              <label htmlFor="reg-password" className="block text-sm font-semibold text-gray-700 mb-1">Contraseña *</label>
              <div className="relative">
                <input 
                  id="reg-password" 
                  type={showPassword ? 'text' : 'password'} 
                  name="password" 
                  value={formData.password} 
                  onChange={handleChange} 
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setTimeout(() => setPasswordFocused(false), 200)}
                  required 
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-base"
                  placeholder="••••••••" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Medidor de fortaleza */}
              {formData.password.length > 0 && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${passwordStrength.strengthColor}`}
                        style={{ width: `${passwordStrength.strength}%` }}
                      />
                    </div>
                    <span className={`text-xs font-semibold ${
                      passwordStrength.strengthText === 'Fuerte' ? 'text-green-600' :
                      passwordStrength.strengthText === 'Buena' ? 'text-yellow-600' :
                      passwordStrength.strengthText === 'Regular' ? 'text-orange-600' :
                      passwordStrength.strengthText === 'Débil' ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {passwordStrength.strengthText}
                    </span>
                  </div>
                  
                  {/* Lista de requisitos */}
                  {passwordFocused && (
                    <div className="mt-2 space-y-1 text-xs">
                      <p className="text-gray-500 mb-1">Requisitos de contraseña segura:</p>
                      <div className={`flex items-center gap-1 ${formData.password.length >= 8 ? 'text-green-600' : 'text-gray-400'}`}>
                        {formData.password.length >= 8 ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>Mínimo 8 caracteres</span>
                      </div>
                      <div className={`flex items-center gap-1 ${/[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        {/[A-Z]/.test(formData.password) ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>Al menos una mayúscula</span>
                      </div>
                      <div className={`flex items-center gap-1 ${/[a-z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        {/[a-z]/.test(formData.password) ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>Al menos una minúscula</span>
                      </div>
                      <div className={`flex items-center gap-1 ${/\d/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        {/\d/.test(formData.password) ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>Al menos un número</span>
                      </div>
                      <div className={`flex items-center gap-1 ${/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        {/[!@#$%^&*(),.?":{}|<>]/.test(formData.password) ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        <span>Al menos un carácter especial (!@#$%^&*)</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confirmar contraseña */}
            <div>
              <label htmlFor="reg-confirm-password" className="block text-sm font-semibold text-gray-700 mb-1">Confirmar contraseña *</label>
              <div className="relative">
                <input 
                  id="reg-confirm-password" 
                  type={showConfirmPassword ? 'text' : 'password'} 
                  name="confirmPassword" 
                  value={formData.confirmPassword} 
                  onChange={handleChange} 
                  required
                  className={`w-full border rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-base ${
                    formData.confirmPassword && !doPasswordsMatch ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="••••••••" 
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {/* Mensaje de coincidencia */}
              {formData.confirmPassword && (
                <div className={`mt-1 text-xs flex items-center gap-1 ${doPasswordsMatch ? 'text-green-600' : 'text-red-500'}`}>
                  {doPasswordsMatch ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {doPasswordsMatch ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}
                </div>
              )}
            </div>

            {/* Términos y condiciones */}
            <div className="flex items-start">
              <input type="checkbox" id="terms" required className="mt-1 mr-2 flex-shrink-0" />
              <label htmlFor="terms" className="text-sm text-gray-600">
                Acepto los <a href="#" className="text-primary hover:underline">términos y condiciones</a> y la <a href="#" className="text-primary hover:underline">política de privacidad</a> *
              </label>
            </div>

            {/* Botón de registro */}
            <button type="submit" disabled={loading || !isPasswordValid || !doPasswordsMatch}
              className={`w-full font-bold py-3 rounded-lg transition-all text-base ${
                loading || !isPasswordValid || !doPasswordsMatch
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-primary text-white hover:bg-primary-600 hover:shadow-brand-md active:scale-95'
              }`}>
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Registrando...
                </div>
              ) : 'Crear cuenta'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
            <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">o</span></div>
          </div>

          <p className="text-center text-gray-600 text-sm sm:text-base">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Inicia sesión</Link>
          </p>

          <div className="mt-4 text-center sm:hidden">
            <Link to="/" className="inline-flex items-center text-sm text-gray-500 hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1" aria-hidden="true" />
              Volver al inicio
            </Link>
          </div>
        </div>

        <div className="bg-gray-50 px-6 sm:px-8 py-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            Al registrarte, podrás acceder a datos en tiempo real,
            <br className="hidden sm:block" />generar reportes y contribuir al monitoreo ambiental.
          </p>
        </div>
      </motion.div>
    </div>
  );
}