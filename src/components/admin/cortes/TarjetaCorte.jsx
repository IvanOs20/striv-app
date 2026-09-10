import { Eye } from 'lucide-react';
import { formatearFechaCorte } from './corteUtils';

/**
 * Tarjeta individual de un corte de caja archivado
 *
 * @param {{
 *   corte: {
 *     id: string|number,
 *     creado_en?: string,
 *     fecha_cierre?: string,
 *     fecha?: string,
 *     total_efectivo: number|string,
 *     total_transferencia: number|string,
 *     total_general: number|string
 *   },
 *   onVerDetalle: (corte: object) => void
 * }} props
 */
export default function TarjetaCorte({ corte, onVerDetalle }) {
  const fechaOrigen = corte.creado_en || corte.fecha_cierre || corte.fecha;
  const { fechaTexto, horaTexto } = formatearFechaCorte(fechaOrigen);

  const efectivoFormateado = Number(corte.total_efectivo || 0).toLocaleString('es-MX');
  const transferenciaFormateada = Number(corte.total_transferencia || 0).toLocaleString('es-MX');
  const totalFormateado = Number(corte.total_general || 0).toLocaleString('es-MX');

  return (
    <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-4.5 px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-[#38bdf8]/30 transition-colors shadow-lg">
      {/* Extremo Izquierdo: Icono, Fecha y Hora */}
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-xl bg-[#0B1A2C] border border-[#00D2FF]/20 text-[#00D2FF] flex items-center justify-center font-bold text-lg shrink-0 select-none shadow-[0_0_12px_rgba(0,210,255,0.15)]">
          $
        </div>
        <div className="text-left">
          <h3 className="text-slate-100 font-bold text-base tracking-tight leading-tight">
            {fechaTexto}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 font-mono">
            Cerrado · {horaTexto} hrs
          </p>
        </div>
      </div>

      {/* Bloque Central: Desglose Financiero */}
      <div className="flex items-center gap-6 sm:gap-10">
        {/* Efectivo */}
        <div className="text-left sm:text-right">
          <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mb-0.5">
            EFECTIVO
          </span>
          <span className="text-emerald-400 font-mono font-bold text-base">
            ${efectivoFormateado}
          </span>
        </div>

        {/* Transferencia */}
        <div className="text-left sm:text-right">
          <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mb-0.5">
            TRANSFERENCIA
          </span>
          <span className="text-purple-400 font-mono font-bold text-base">
            ${transferenciaFormateada}
          </span>
        </div>

        {/* Total General */}
        <div className="text-left sm:text-right">
          <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mb-0.5">
            TOTAL
          </span>
          <span className="text-white font-mono font-bold text-lg">
            ${totalFormateado}
          </span>
        </div>
      </div>

      {/* Extremo Derecho: Botón Ver Detalle */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => onVerDetalle(corte)}
          className="w-full sm:w-auto border border-[#24324D] bg-[#0B111E]/40 hover:bg-[#24324D]/50 text-slate-200 text-xs font-medium px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer select-none"
        >
          <Eye className="w-3.5 h-3.5 text-slate-400" />
          <span>Ver Detalle</span>
        </button>
      </div>
    </div>
  );
}
