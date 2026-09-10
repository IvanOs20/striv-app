import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import AuthLayout from '../components/auth/AuthLayout';

export default function ActivateAccount() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!token) {
      setErrorMsg('Token de activación no encontrado o enlace inválido. Revisa tu correo de invitación.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post('/auth/activar-cuenta', {
        token,
        password,
      });

      setIsSuccess(true);
    } catch (err) {
      const apiMsg = err.response?.data?.mensaje || err.response?.data?.message;
      setErrorMsg(apiMsg || 'El enlace de activación ha expirado o ya fue utilizado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Activar Tu Cuenta"
      subtitle="Bienvenido a Stryv. Define la contraseña que utilizarás para ingresar al sistema."
    >
      {isSuccess ? (
        <div className="space-y-6 text-center animate-in fade-in duration-300">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">¡Cuenta Activada con Éxito!</h3>
            <p className="text-xs sm:text-sm text-[#8E9EB5]">
              Tu contraseña ha sido configurada correctamente. Ya puedes acceder al sistema.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full bg-[#0066FF] hover:bg-[#0055D4] text-white font-semibold py-3.5 px-4 rounded-xl text-sm sm:text-base transition-all duration-150 cursor-pointer shadow-lg shadow-[#0066FF]/25"
          >
            Ir a Iniciar Sesión
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Advertencia si no hay token en la URL */}
          {!token && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs sm:text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Aviso: No se detectó token en el enlace. Asegúrate de abrir el enlace exacto recibido en tu correo.</span>
            </div>
          )}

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

          {/* Campo Contraseña */}
          <div className="relative">
            <Lock className="w-5 h-5 text-[#8FA0B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="activate-password-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Crea tu contraseña segura"
              disabled={isSubmitting}
              autoComplete="new-password"
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-[#5E718D] rounded-xl py-3.5 pl-12 pr-12 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <button
              type="button"
              id="toggle-activate-password-visibility"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              tabIndex={-1}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8FA0B8] hover:text-white transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Botón Activar Cuenta */}
          <button
            type="submit"
            id="activate-submit-btn"
            disabled={isSubmitting || !token}
            className="w-full mt-2 bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold py-3.5 px-4 rounded-xl text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Activando Cuenta...</span>
              </>
            ) : (
              'Activar Cuenta'
            )}
          </button>

          {/* Enlace inferior centrado */}
          <div className="text-center pt-2">
            <span className="text-xs sm:text-sm text-[#8E9EB5]">
              ¿Ya tienes cuenta activa?{' '}
            </span>
            <Link
              to="/login"
              className="text-[#00D2FF] hover:text-[#4de0ff] text-xs sm:text-sm font-medium transition-colors ml-1"
            >
              Iniciar sesión
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
