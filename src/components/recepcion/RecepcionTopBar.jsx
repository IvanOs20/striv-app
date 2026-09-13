import { useState, useEffect } from 'react';
import { Lock, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Formatea fecha y hora dinámica en vivo para el TopBar
 * Ej: "Sáb 1 Sep 2026 - 09:42 AM"
 */
function formatearRelojVivo() {
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const ahora = new Date();
  const diaSem = dias[ahora.getDay()];
  const dia = ahora.getDate();
  const mes = meses[ahora.getMonth()];
  const anio = ahora.getFullYear();

  let horas = ahora.getHours();
  const minutos = String(ahora.getMinutes()).padStart(2, '0');
  const ampm = horas >= 12 ? 'PM' : 'AM';
  horas = horas % 12;
  horas = horas ? horas : 12;
  const horasStr = String(horas).padStart(2, '0');

  return `${diaSem} ${dia} ${mes} ${anio} - ${horasStr}:${minutos} ${ampm}`;
}

/**
 * Barra Superior de la Terminal de Recepción / Mostrador POS
 *
 * @param {{
 *   resumen: {
 *     total_general: number|string,
 *     total_efectivo: number|string,
 *     total_transferencia: number|string
 *   },
 *   onCerrarTurno: () => void
 * }} props
 */
export default function RecepcionTopBar({ resumen = {}, onCerrarTurno }) {
  const { usuario, logout } = useAuth();
  const [horaViva, setHoraViva] = useState(() => formatearRelojVivo());

  useEffect(() => {
    const interval = setInterval(() => {
      setHoraViva(formatearRelojVivo());
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const gymNombre = usuario?.gimnasio_nombre || 'GymCore — Sucursal Centro';
  const inicialGym = gymNombre.charAt(0).toUpperCase() || 'G';
  const recepcionistaNombre = usuario?.nombre || usuario?.email || 'Recepcionista de Turno';

  const totalGeneral = Number(resumen.total_general ?? resumen.total_caja ?? 0).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const totalEfectivo = Number(resumen.total_efectivo || 0).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const totalTransferencia = Number(resumen.total_transferencia || 0).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <header className="min-h-[64px] bg-[#0B111E] border-b border-[#1E293B] px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 select-none shrink-0 sticky top-0 z-30">
      {/* 1. Izquierda: Sucursal, Operador, Botón Salir y Reloj */}
      <div className="flex items-center gap-3">
        <div
          translate="no"
          className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0066FF] to-[#00D2FF] text-white font-extrabold flex items-center justify-center text-lg shadow-[0_0_12px_rgba(0,210,255,0.3)] shrink-0 notranslate overflow-hidden"
        >
          {inicialGym}
        </div>
        <div className="text-left">
          <div className="flex items-center gap-2">
            <h1 className="text-sm lg:text-base font-extrabold text-white tracking-wide truncate max-w-[200px] sm:max-w-xs">
              {gymNombre}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>{horaViva}</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5 mt-0.5">
            <p className="text-xs text-slate-400 truncate">
              <span className="text-slate-200 font-medium">{recepcionistaNombre}</span> · Turno activo
            </p>
            <button
              type="button"
              onClick={logout}
              title="Cerrar sesión"
              className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-[#24324D] hover:border-red-500/30 transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Derecha: Monitor de Caja en Vivo y Cierre de Turno */}
      <div className="flex flex-wrap items-center gap-4 lg:gap-6 ml-auto">
        {/* Desglose de Caja */}
        <div className="flex items-center gap-4 lg:gap-6 bg-[#162032]/60 border border-[#24324D] rounded-xl px-3.5 py-1.5 shadow-inner">
          {/* Total en Caja */}
          <div className="text-left sm:text-right">
            <span className="text-[10px] font-semibold text-slate-400 tracking-wider block">
              TOTAL EN CAJA
            </span>
            <span className="font-mono text-sm lg:text-base font-black text-white">
              ${totalGeneral} <span className="text-[10px] text-slate-400 font-normal">MXN</span>
            </span>
          </div>

          {/* Separador vertical */}
          <div className="w-px h-8 bg-[#24324D] hidden sm:block" />

          {/* Efectivo */}
          <div className="text-left sm:text-right hidden sm:block">
            <span className="text-[10px] font-semibold text-slate-400 tracking-wider block">
              EFECTIVO
            </span>
            <span className="font-mono text-xs lg:text-sm font-bold text-[#10B981]">
              ${totalEfectivo}
            </span>
          </div>

          {/* Transferencia */}
          <div className="text-left sm:text-right hidden sm:block">
            <span className="text-[10px] font-semibold text-slate-400 tracking-wider block">
              TRANSFERENCIA
            </span>
            <span className="font-mono text-xs lg:text-sm font-bold text-[#8B5CF6]">
              ${totalTransferencia}
            </span>
          </div>
        </div>

        {/* Botón Cerrar Turno */}
        <button
          type="button"
          onClick={onCerrarTurno}
          className="min-h-[44px] px-3.5 sm:px-4 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 active:scale-95 text-red-400 font-semibold text-xs lg:text-sm flex items-center gap-2 transition-all cursor-pointer select-none shadow-sm"
        >
          <Lock className="w-4 h-4 text-red-400" />
          <span className="hidden sm:inline">Cerrar Turno / Corte de Caja</span>
          <span className="sm:hidden">Corte</span>
        </button>
      </div>
    </header>
  );
}
