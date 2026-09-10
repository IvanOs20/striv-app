import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import AuthLayout from '../components/auth/AuthLayout';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Por favor ingresa tu correo electrónico registrado.');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post('/auth/olvido-password', {
        email: email.trim(),
      });

      // Siempre mostramos estado de envío exitoso / neutral anti-enumeración
      setIsSent(true);
    } catch (err) {
      // Incluso si el backend devuelve un mensaje neutral o error genérico
      const apiMsg = err.response?.data?.mensaje || err.response?.data?.message;
      if (err.response?.status === 429) {
        setErrorMsg('Demasiadas solicitudes. Por favor espera unos momentos.');
      } else if (apiMsg) {
        // En caso de que el backend ya responda mensaje neutro en status 200 o similar
        setIsSent(true);
      } else {
        setErrorMsg('Hubo un problema de conexión. Intenta de nuevo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Recuperar Contraseña"
      subtitle="Ingresa tu correo electrónico registrado y te enviaremos un enlace para restablecer tu clave."
    >
      {isSent ? (
        <div className="space-y-6 text-center animate-in fade-in duration-300">
          <div className="flex justify-center">
            <div className="w-14 h-14 rounded-full bg-[#00D2FF]/10 border border-[#00D2FF]/30 flex items-center justify-center text-[#00D2FF]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">Enlace Solicitado</h3>
            <p className="text-xs sm:text-sm text-[#8E9EB5] leading-relaxed">
              Si la dirección <strong className="text-white">{email}</strong> está registrada en Stryv, recibirás un correo con las instrucciones para restablecer tu contraseña.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-block text-[#00D2FF] hover:text-[#4de0ff] text-sm font-medium transition-colors pt-2"
          >
            ← Volver a Iniciar Sesión
          </Link>
        </div>
      ) : (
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
              id="forgot-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tudireccion@correo.com"
              disabled={isSubmitting}
              autoComplete="email"
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-[#5E718D] rounded-xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          {/* Botón Enviar Enlace */}
          <button
            type="submit"
            id="forgot-submit-btn"
            disabled={isSubmitting}
            className="w-full mt-2 bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold py-3.5 px-4 rounded-xl text-sm sm:text-base transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Enviando Enlace...</span>
              </>
            ) : (
              'Enviar Enlace de Recuperación'
            )}
          </button>

          {/* Enlace volver al login */}
          <div className="text-center pt-3">
            <Link
              to="/login"
              className="text-[#00D2FF] hover:text-[#4de0ff] text-xs sm:text-sm font-medium transition-colors"
            >
              ← Volver a Iniciar Sesión
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
