import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import AuthLayout from '../components/auth/AuthLayout';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!token) {
      setErrorMsg('Token de recuperación no válido o enlace incompleto.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMsg('La contraseña debe contener al menos 6 caracteres.');
      return;
    }

    if (confirmPassword && password !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden. Por favor verifica.');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post('/auth/cambiar-password', {
        token,
        nuevo_password: password,
      });

      setIsSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      const apiMsg = err.response?.data?.mensaje || err.response?.data?.message;
      setErrorMsg(apiMsg || 'El enlace para restablecer la contraseña ha caducado o es inválido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Establecer Nueva Contraseña"
      subtitle="Escribe tu nueva contraseña para actualizar tu acceso."
    >
      {isSuccess ? (
        <div className="space-y-6 text-center animate-in fade-in duration-300">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">¡Contraseña Actualizada!</h3>
            <p className="text-xs sm:text-sm text-[#8E9EB5]">
              Tu clave se ha guardado correctamente. Serás redirigido al inicio de sesión en unos momentos...
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full bg-[#0066FF] hover:bg-[#0055D4] text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-all duration-150 cursor-pointer shadow-lg shadow-[#0066FF]/25"
          >
            Iniciar Sesión Ahora
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Advertencia si falta el token */}
          {!token && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs sm:text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Aviso: No se detectó token en el enlace. Asegúrate de ingresar desde el enlace que recibiste.</span>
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

          {/* Campo Contraseña Nueva */}
          <div className="relative">
            <Lock className="w-5 h-5 text-[#8FA0B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reset-password-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu nueva contraseña"
              disabled={isSubmitting}
              autoComplete="new-password"
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-[#5E718D] rounded-xl py-3.5 pl-12 pr-12 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <button
              type="button"
              id="toggle-reset-password"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              tabIndex={-1}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8FA0B8] hover:text-white transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Campo Confirmar Contraseña (si se desea confirmar) */}
          <div className="relative">
            <Lock className="w-5 h-5 text-[#8FA0B8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="confirm-password-input"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirma tu nueva contraseña"
              disabled={isSubmitting}
              autoComplete="new-password"
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-[#5E718D] rounded-xl py-3.5 pl-12 pr-12 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <button
              type="button"
              id="toggle-confirm-password"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              tabIndex={-1}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8FA0B8] hover:text-white transition-colors cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {/* Botón Guardar Nueva Contraseña */}
          <button
            type="submit"
            id="reset-submit-btn"
            disabled={isSubmitting || !token}
            className="w-full mt-2 bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold py-3.5 px-4 rounded-xl text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Guardando Contraseña...</span>
              </>
            ) : (
              'Guardar Nueva Contraseña'
            )}
          </button>

          {/* Enlace volver al login */}
          <div className="text-center pt-3">
            <Link
              to="/login"
              className="text-[#00D2FF] hover:text-[#4de0ff] text-xs sm:text-sm font-medium transition-colors"
            >
              ← Volver al Login
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
