import { Plus, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Barra superior de navegación para el Super Administrador
 * @param {Object} props
 * @param {() => void} props.onOpenAltaModal - Callback para abrir el modal de alta de gimnasio
 */
export default function SuperAdminNavbar({ onOpenAltaModal }) {
  const { usuario, logout } = useAuth();

  return (
    <header className="h-[72px] bg-[#0B111E] border-b border-[#24324D] sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
      {/* Lado izquierdo: Marca y Badge */}
      <div className="flex items-center gap-3">
        {/* Isotipo circular neón */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0055D4] via-[#0066FF] to-[#00D2FF] flex items-center justify-center shadow-[0_0_12px_rgba(0,210,255,0.4)]">
          <svg
            className="w-4 h-4 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 5v14" />
            <path d="M4 8v8" />
            <path d="M18 5v14" />
            <path d="M20 8v8" />
            <line x1="6" y1="12" x2="18" y2="12" />
          </svg>
        </div>

        {/* Nombre de Marca */}
        <span className="font-extrabold text-white tracking-widest text-sm sm:text-base select-none">
          GYM SAAS
        </span>

        {/* Pill Badge */}
        <span className="bg-[#0E1726] border border-[#24324D] text-[#00D2FF] text-[10px] font-bold px-2.5 py-0.5 rounded-full tracking-wider select-none hidden sm:inline-block">
          PLATAFORMA GLOBAL
        </span>
      </div>

      {/* Lado derecho: Botón de Alta, Perfil y Logout */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Botón Dar de Alta Gimnasio */}
        <button
          type="button"
          onClick={onOpenAltaModal}
          className="bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold text-xs sm:text-sm px-3.5 sm:px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-lg shadow-[#0066FF]/20 transition-all duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Dar de Alta Gimnasio</span>
        </button>

        {/* Divisor vertical */}
        <div className="h-8 w-px bg-[#24324D] hidden md:block" />

        {/* Usuario Super Admin */}
        <div className="hidden md:flex items-center gap-2.5">
          <div
            translate="no"
            className="w-9 h-9 rounded-full bg-[#8B5CF6] text-white font-bold flex items-center justify-center text-xs shadow-md select-none shrink-0 notranslate overflow-hidden"
          >
            SA
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-semibold text-white leading-tight">
              {usuario?.nombre || 'Super Admin'}
            </span>
            <span className="text-[11px] text-slate-400 leading-tight max-w-[130px] truncate">
              {usuario?.email || 'admin@gymsaas.mx'}
            </span>
          </div>
        </div>

        {/* Botón Cerrar Sesión */}
        <button
          type="button"
          onClick={logout}
          title="Cerrar Sesión"
          className="bg-[#162032] border border-[#24324D] text-slate-400 hover:text-red-400 hover:border-red-500/40 text-xs px-2.5 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Cerrar Sesión</span>
        </button>
      </div>
    </header>
  );
}
