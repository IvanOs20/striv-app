import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Componente de Paginación para el Historial de Cortes de Caja
 *
 * @param {{
 *   paginaActual: number,
 *   totalPaginas: number,
 *   totalItems: number,
 *   itemsPorPagina: number,
 *   onCambiarPagina: (nuevaPagina: number) => void
 * }} props
 */
export default function CortesPaginacion({
  paginaActual,
  totalPaginas,
  totalItems,
  itemsPorPagina,
  onCambiarPagina,
}) {
  if (totalPaginas <= 1) return null;

  const inicio = (paginaActual - 1) * itemsPorPagina + 1;
  const fin = Math.min(paginaActual * itemsPorPagina, totalItems);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6 px-2 text-xs text-slate-400">
      <div>
        Mostrando <span className="text-white font-semibold">{inicio}</span> a{' '}
        <span className="text-white font-semibold">{fin}</span> de{' '}
        <span className="text-white font-semibold">{totalItems}</span> cortes
      </div>

      <div className="flex items-center gap-2 self-center sm:self-auto">
        <button
          type="button"
          onClick={() => onCambiarPagina(paginaActual - 1)}
          disabled={paginaActual === 1}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#24324D] bg-[#162032] hover:bg-[#1E293B] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <span className="px-2 py-1 font-semibold text-slate-200">
          Pág. {paginaActual} de {totalPaginas}
        </span>

        <button
          type="button"
          onClick={() => onCambiarPagina(paginaActual + 1)}
          disabled={paginaActual === totalPaginas}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#24324D] bg-[#162032] hover:bg-[#1E293B] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>Siguiente</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
