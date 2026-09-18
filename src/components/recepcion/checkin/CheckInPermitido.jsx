import { useEffect } from 'react';
import { Check } from 'lucide-react';

/**
 * Formatea fecha de vencimiento a formato legible (ej. "19 Sep 2026")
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
 * Obtiene los días restantes de vigencia de forma defensiva:
 * 1. Prioriza 'socio.dias_restantes' si el backend ya lo calculó (flujo QR/búsqueda).
 * 2. Si no viene provisto, calcula la diferencia en días naturales a partir de 'socio.fecha_vencimiento' (flujo registro nuevo).
 */
function obtenerDiasRestantes(socio) {
  if (
    socio?.dias_restantes !== undefined &&
    socio?.dias_restantes !== null &&
    !isNaN(Number(socio.dias_restantes))
  ) {
    return Math.max(0, Math.floor(Number(socio.dias_restantes)));
  }

  if (!socio?.fecha_vencimiento) return 0;

  try {
    // Normalizar a YYYY-MM-DD para evitar desfases de huso horario UTC vs Local
    const fechaStr = String(socio.fecha_vencimiento).split('T')[0];
    const partes = fechaStr.split('-').map(Number);
    if (partes.length !== 3) return 0;

    const [year, month, day] = partes;
    const vencimiento = new Date(year, month - 1, day);
    vencimiento.setHours(0, 0, 0, 0);

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const diffMs = vencimiento.getTime() - hoy.getTime();
    const dias = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return Math.max(0, dias);
  } catch {
    return 0;
  }
}

/**
 * Pantalla Verde Heroica: Acceso Permitido / Socio Vigente
 *
 * @param {{
 *   socio: {
 *     id: string|number,
 *     nombre: string,
 *     plan_nombre?: string,
 *     plan?: { nombre: string },
 *     fecha_vencimiento?: string,
 *     dias_restantes?: number
 *   },
 *   onReset: () => void
 * }} props
 */
export default function CheckInPermitido({ socio, onReset, pausado = false }) {
  // Temporizador de 6 segundos para regresar a Idle (se pausa si hay modales abiertos)
  useEffect(() => {
    if (pausado) return;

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
  const idCorto = String(socio.id || '0000').slice(-4);
  const fechaVencimiento = formatearFecha(socio.fecha_vencimiento);
  const diasRestantes = obtenerDiasRestantes(socio);

  return (
    <div className="bg-[#0E2320] border-2 border-[#10B981] rounded-2xl p-5 lg:p-6 h-full min-h-0 flex-1 flex flex-col justify-between shadow-2xl shadow-emerald-950/60 animate-in zoom-in-95 duration-200 select-none">
      {/* 1. Header de Socio */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3.5">
          <div
            translate="no"
            className="w-12 h-12 rounded-full bg-emerald-900/40 border border-[#10B981]/40 text-[#10B981] font-black text-sm lg:text-base flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(16,185,129,0.3)] notranslate overflow-hidden"
          >
            {iniciales || 'S'}
          </div>
          <div className="text-left">
            <h3 className="text-lg lg:text-xl font-bold text-white tracking-tight leading-tight">
              {nombre}
            </h3>
            <p className="text-xs text-emerald-200/80 font-mono mt-0.5">
              ID #{idCorto}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-[#10B981]/20 border border-[#10B981]/50 text-[#10B981] tracking-wider uppercase shadow-[0_0_10px_rgba(16,185,129,0.2)]">
          VIGENTE
        </span>
      </div>

      {/* 2. Centro Monumental */}
      <div className="py-6 text-center">
        <div className="inline-flex items-center justify-center gap-3 text-2xl lg:text-4xl font-black text-[#10B981] tracking-wider">
          <Check className="w-8 h-8 lg:w-10 lg:h-10 stroke-[3]" />
          <span>ACCESO PERMITIDO</span>
        </div>
      </div>

      {/* 3. Footer con Vigencia y Días Restantes */}
      <div className="bg-[#0B111E]/80 border border-[#10B981]/30 rounded-xl p-4 flex items-center justify-between gap-4 shadow-inner">
        <div className="text-left">
          <span className="text-xs text-slate-400 block">Membresía vigente hasta</span>
          <span className="text-sm lg:text-base font-bold text-slate-200 font-mono">
            {fechaVencimiento}
          </span>
        </div>

        <div className="text-right">
          <span className="text-[11px] text-slate-400 uppercase tracking-wider block">
            Días restantes
          </span>
          <span className="text-xl lg:text-3xl font-mono font-black text-[#10B981]">
            {diasRestantes} DÍAS
          </span>
        </div>
      </div>
    </div>
  );
}
