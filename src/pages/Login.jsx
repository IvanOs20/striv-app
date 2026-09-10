import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/auth/AuthLayout';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [searchParams] = useSearchParams();
  const [errorMsg, setErrorMsg] = useState(() => {
    return searchParams.get('expired') === 'true'
      ? 'Tu sesión ha expirado. Por favor, ingresa tus credenciales nuevamente.'
      : '';
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Por favor completa todos los campos requeridos.');
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await login(email.trim(), password);
      const rol = data.usuario?.rol;

      // Redirección condicionada por rol
      switch (rol) {
        case 'superadmin':
          navigate('/superadmin', { replace: true });
          break;
        case 'admin':
          navigate('/admin', { replace: true });
          break;
        case 'recepcion':
          navigate('/recepcion', { replace: true });
          break;
        default:
          navigate('/', { replace: true });
          break;
      }
    } catch (err) {
      const status = err.response?.status;
      const apiMsg = err.response?.data?.mensaje || err.response?.data?.message;

      if (status === 401) {
        setErrorMsg(apiMsg || 'Credenciales incorrectas. Verifica tu correo y contraseña.');
      } else if (status === 403) {
        setErrorMsg(apiMsg || 'Tu cuenta se encuentra inactiva o no tiene permisos de acceso.');
      } else if (status === 429) {
        setErrorMsg('Demasiados intentos fallidos. Por seguridad, espera unos minutos antes de reintentar.');
      } else if (apiMsg) {
        setErrorMsg(apiMsg);
      } else {
        setErrorMsg('No fue posible conectar con el servidor. Intenta nuevamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Iniciar Sesión"
      subtitle="Ingresa tus credenciales para acceder a tu sucursal"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Banner de error */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs sm:text-sm animate-in fade-in duration-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-tight">{errorMsg}</span>
          </div>
        )}

        {/* Campo Correo Electrónico */}
        <div className="relative">
          <Mail className="w-5 h-5 text-[#8FA0B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ejemplo@correo.com"
            disabled={isSubmitting}
            autoComplete="email"
            required
            className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-[#5E718D] rounded-xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>

        {/* Campo Contraseña */}
        <div className="relative">
          <Lock className="w-5 h-5 text-[#8FA0B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="password-input"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            disabled={isSubmitting}
            autoComplete="current-password"
            required
            className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-[#5E718D] rounded-xl py-3.5 pl-12 pr-12 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          />
          <button
            type="button"
            id="toggle-password-visibility"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
            tabIndex={-1}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8FA0B8] hover:text-white transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {/* Enlace Olvidaste tu contraseña */}
        <div className="flex justify-end pt-0.5 pb-1">
          <Link
            to="/olvido-password"
            id="forgot-password-link"
            className="text-[#00D2FF] hover:text-[#4de0ff] text-xs sm:text-sm font-medium transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {/* Botón Iniciar Sesión */}
        <button
          type="submit"
          id="login-submit-btn"
          disabled={isSubmitting}
          className="w-full bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold py-3.5 px-4 rounded-xl text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Iniciando Sesión...</span>
            </>
          ) : (
            'Iniciar Sesión'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
