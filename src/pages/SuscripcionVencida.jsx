import { useState } from 'react';
import { ShieldAlert, Calendar, MessageSquare, Phone, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StryvBrandBadge from '../components/auth/StryvBrandBadge';

export default function SuscripcionVencida() {
  const { logout } = useAuth();
  const [fechaCorte] = useState(() => {
    const stored = sessionStorage.getItem('saas_vencido_fecha');
    if (!stored) return '';
    try {
      const dateObj = new Date(stored);
      if (!isNaN(dateObj.getTime())) {
        return dateObj.toLocaleDateString('es-ES', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
        });
      }
      return stored;
    } catch {
      return stored;
    }
  });

  return (
    <div className="min-h-screen w-full bg-[#0B111E] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Resplandor ambiental de fondo */}
      <div 
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[650px] h-[520px] bg-radial from-amber-500/10 via-transparent to-transparent blur-3xl opacity-70"
        aria-hidden="true"
      />

      <div className="w-full max-w-[460px] bg-[#162032] border border-[#24324D] rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/80 relative z-10 text-center">
        {/* Isotipo */}
        <StryvBrandBadge />

        {/* Icono de Alerta de Suscripción */}
        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
            <ShieldAlert className="w-9 h-9" />
          </div>
        </div>

        <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight mb-2">
          Suscripción Suspendida
        </h1>
        <p className="text-sm text-[#8E9EB5] leading-relaxed mb-6">
          El período de servicio activo para este gimnasio ha finalizado. Para restablecer el acceso al panel y las operaciones, comunícate con administración.
        </p>

        {/* Tarjeta de fecha de corte */}
        {fechaCorte && (
          <div className="bg-[#0D1524] border border-[#24324D] rounded-xl p-3.5 mb-6 flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-300">
            <Calendar className="w-4 h-4 text-[#00D2FF]" />
            <span>Fecha de corte registrada: <strong className="text-white">{fechaCorte}</strong></span>
          </div>
        )}

        {/* Canales de Contacto / Soporte */}
        <div className="space-y-3 mb-6">
          <a
            href="https://wa.me/?text=Hola,%20deseo%20renovar%20la%20suscripción%20de%20mi%20gimnasio%20en%20Stryv"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#0066FF] hover:bg-[#0055D4] text-white font-semibold py-3.5 px-4 rounded-xl text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Contactar Soporte por WhatsApp</span>
          </a>

          <a
            href="mailto:soporte@stryv.app?subject=Renovación%20Suscripción%20Stryv"
            className="w-full bg-[#0D1524] hover:bg-[#121D2F] border border-[#24324D] text-slate-200 font-medium py-3 px-4 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Phone className="w-4 h-4 text-slate-400" />
            <span>soporte@stryv.app</span>
          </a>
        </div>

        {/* Botón para cerrar sesión o volver */}
        <div className="flex justify-center items-center gap-4 pt-2">
          <button
            type="button"
            onClick={logout}
            className="text-xs sm:text-sm text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
          <span className="text-[#24324D]">•</span>
          <a
            href="/login"
            className="text-xs sm:text-sm text-[#00D2FF] hover:text-[#4de0ff] flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ir al Login</span>
          </a>
        </div>
      </div>
    </div>
  );
}
