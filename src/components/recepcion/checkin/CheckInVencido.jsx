import { useEffect } from 'react';
import { X, RefreshCw, Ticket } from 'lucide-react';

/**
 * Formatea fecha de vencimiento a formato legible (ej. "14 Ago 2026")
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return '—';
  try {
    const d = new Date(fechaStr);
    if (isNaN(d.getTime())) return String(fechaStr);
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const dia = String(d.getUTCDate()).padStart(2, '0');
    const mes = meses[d.getUTCMonth()];
    const anio = d.getUTCFullYear();
    return `${dia} ${mes} ${anio}`;
  } catch {
    return String(fechaStr);
  }
}

/**
 * Pantalla Roja Heroica: Membresía Vencida
 *
 * @param {{
 *   socio: {
 *     id: string|number,
 *     nombre: string,
 *     plan_nombre?: string,
 *     plan?: { nombre: string },
 *     fecha_vencimiento?: string,
 *     dias_vencido?: number
 *   },
 *   onRenovar: (socio: object) => void,
 *   onVisita: (socio: object) => void,
 *   onReset: () => void,
 *   pausado?: boolean
 * }} props
 */
export default function CheckInVencido({
  socio,
  onRenovar,
  onVisita,
  onReset,
  pausado = false,
}) {
  // Temporizador de 6 segundos para regresar a Idle (se pausa si hay modales abiertos)
  useEffect(() => {
    if (pausado || typeof onReset !== 'function') return;

    const timer = setTimeout(() => {
      onReset();
    }, 6000);

    return () => clearTimeout(timer);
  }, [onReset, socio, pausado]);
  const nombre = socio.nombre || 'Socio';
  const iniciales = nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
  const planNombre = socio.plan_nombre || socio.plan?.nombre || 'Membresía General';
  const idCorto = String(socio.id || '0000').slice(-4);
  const fechaVencimiento = formatearFecha(socio.fecha_vencimiento);
  const diasVencido = socio.dias_vencido ?? 0;

  return (
    <div className="bg-[#2A1215] border-2 border-[#EF4444] rounded-2xl p-5 lg:p-6 h-full min-h-0 flex-1 flex flex-col justify-between shadow-2xl shadow-red-950/60 animate-in zoom-in-95 duration-200 select-none">
      {/* 1. Header de Socio */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3.5">
          <div
            translate="no"
            className="w-12 h-12 rounded-full bg-red-900/40 border border-[#EF4444]/40 text-[#EF4444] font-black text-sm lg:text-base flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(239,68,68,0.3)] notranslate overflow-hidden"
          >
            {iniciales || 'S'}
          </div>
          <div className="text-left">
            <h3 className="text-lg lg:text-xl font-bold text-white tracking-tight leading-tight">
              {nombre}
            </h3>
            <p className="text-xs text-red-200/80 font-mono mt-0.5">
              Plan: {planNombre} · ID #{idCorto}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-[#EF4444]/20 border border-[#EF4444]/50 text-[#EF4444] tracking-wider uppercase shadow-[0_0_10px_rgba(239,68,68,0.2)]">
          VENCIDO
        </span>
      </div>

      {/* 2. Centro Monumental */}
      <div className="py-4 text-center">
        <div className="inline-flex items-center justify-center gap-3 text-2xl lg:text-4xl font-black text-[#EF4444] tracking-wider">
          <X className="w-8 h-8 lg:w-10 lg:h-10 stroke-[3]" />
          <span>MEMBRESÍA VENCIDA</span>
        </div>
        <p className="text-xs lg:text-sm text-red-300/80 font-mono mt-2">
          Venció el {fechaVencimiento} {diasVencido > 0 ? `· hace ${diasVencido} días` : ''}
        </p>
      </div>

      {/* 3. Acciones Rápidas Inferiores */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={() => onRenovar(socio)}
          className="flex-1 min-h-[50px] bg-[#0066FF] hover:bg-blue-600 active:scale-95 text-white font-bold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-900/30 text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Renovar Membresía</span>
        </button>

        <button
          type="button"
          onClick={() => onVisita(socio)}
          className="flex-1 min-h-[50px] bg-[#7C3AED]/20 hover:bg-[#7C3AED]/30 border border-[#7C3AED]/40 active:scale-95 text-purple-200 font-bold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-purple-950/40 text-sm"
        >
          <Ticket className="w-4 h-4 text-purple-400" />
          <span>Pase por Día</span>
        </button>
      </div>
    </div>
  );
}
