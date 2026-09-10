import { Calendar, Filter, RotateCcw } from 'lucide-react';
import { PRESETS_FECHA } from './corteUtils';

export { PRESETS_FECHA };

/**
 * Componente de Filtro Inteligente para el Historial de Cortes de Caja
 *
 * @param {{
 *   presetActivo: string,
 *   onSeleccionarPreset: (preset: string) => void,
 *   fechaInicio: string,
 *   fechaFin: string,
 *   onCambiarFechaInicio: (val: string) => void,
 *   onCambiarFechaFin: (val: string) => void,
 *   totalFiltrados: number,
 *   totalRecaudadoPeriodo: number,
 *   onLimpiarFiltros: () => void
 * }} props
 */
export default function CortesFiltros({
  presetActivo,
  onSeleccionarPreset,
  fechaInicio,
  fechaFin,
  onCambiarFechaInicio,
  onCambiarFechaFin,
  totalFiltrados,
  totalRecaudadoPeriodo,
  onLimpiarFiltros,
}) {
  const formatearDinero = (monto) =>
    new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(monto || 0);

  return (
    <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-4 mb-6 space-y-4">
      {/* Fila Superior: Píldoras de Filtro Rápido */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          type="button"
          onClick={() => onSeleccionarPreset(PRESETS_FECHA.TODOS)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
            presetActivo === PRESETS_FECHA.TODOS
              ? 'bg-[#00D2FF] text-black shadow-md shadow-cyan-500/20'
              : 'bg-[#0B111E] text-slate-400 hover:text-white border border-[#24324D]'
          }`}
        >
          Todos
        </button>
        <button
          type="button"
          onClick={() => onSeleccionarPreset(PRESETS_FECHA.HOY)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
            presetActivo === PRESETS_FECHA.HOY
              ? 'bg-[#00D2FF] text-black shadow-md shadow-cyan-500/20'
              : 'bg-[#0B111E] text-slate-400 hover:text-white border border-[#24324D]'
          }`}
        >
          Hoy
        </button>
        <button
          type="button"
          onClick={() => onSeleccionarPreset(PRESETS_FECHA.ULTIMOS_7)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
            presetActivo === PRESETS_FECHA.ULTIMOS_7
              ? 'bg-[#00D2FF] text-black shadow-md shadow-cyan-500/20'
              : 'bg-[#0B111E] text-slate-400 hover:text-white border border-[#24324D]'
          }`}
        >
          Últimos 7 días
        </button>
        <button
          type="button"
          onClick={() => onSeleccionarPreset(PRESETS_FECHA.ESTE_MES)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
            presetActivo === PRESETS_FECHA.ESTE_MES
              ? 'bg-[#00D2FF] text-black shadow-md shadow-cyan-500/20'
              : 'bg-[#0B111E] text-slate-400 hover:text-white border border-[#24324D]'
          }`}
        >
          Este Mes
        </button>
        <button
          type="button"
          onClick={() => onSeleccionarPreset(PRESETS_FECHA.PERSONALIZADO)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
            presetActivo === PRESETS_FECHA.PERSONALIZADO
              ? 'bg-[#00D2FF] text-black shadow-md shadow-cyan-500/20'
              : 'bg-[#0B111E] text-slate-400 hover:text-white border border-[#24324D]'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Rango</span>
        </button>
      </div>

      {/* Rango Personalizado */}
      {presetActivo === PRESETS_FECHA.PERSONALIZADO && (
        <div className="pt-3 border-t border-[#24324D] flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Desde:</span>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => onCambiarFechaInicio(e.target.value)}
              className="bg-[#0B111E] border border-[#24324D] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Hasta:</span>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => onCambiarFechaFin(e.target.value)}
              className="bg-[#0B111E] border border-[#24324D] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={onLimpiarFiltros}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#0B111E] transition-colors cursor-pointer"
            title="Restablecer fechas"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Micro Resumen del Periodo Filtrado */}
      <div className="pt-3 border-t border-[#24324D] flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-2">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span>
            Mostrando <strong className="text-white">{totalFiltrados}</strong> corte(s) en este criterio
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>
            Recaudado en el periodo: <strong className="text-emerald-400 font-bold text-sm">{formatearDinero(totalRecaudadoPeriodo)}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
