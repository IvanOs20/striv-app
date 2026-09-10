import { Receipt } from 'lucide-react';
import TarjetaCorte from './TarjetaCorte';

/**
 * Lista cronológica de cortes de caja archivados
 *
 * @param {{
 *   cortes: Array<object>,
 *   isLoading: boolean,
 *   onVerDetalle: (corte: object) => void
 * }} props
 */
export default function CortesLista({ cortes = [], isLoading = false, onVerDetalle }) {
  return (
    <div className="flex flex-col gap-3.5">
      {/* Estado de carga */}
      {isLoading ? (
        Array.from({ length: 3 }).map((_, index) => (
          <div
            key={`skeleton-${index}`}
            className="bg-[#162032]/60 border border-[#24324D] rounded-2xl p-5 px-6 flex items-center justify-between animate-pulse"
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-slate-800" />
              <div className="space-y-2">
                <div className="h-4 bg-slate-800 rounded w-28" />
                <div className="h-3 bg-slate-800 rounded w-20" />
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="h-5 bg-slate-800 rounded w-16" />
              <div className="h-5 bg-slate-800 rounded w-16" />
              <div className="h-6 bg-slate-800 rounded w-20" />
            </div>
            <div className="h-8 bg-slate-800 rounded-xl w-28" />
          </div>
        ))
      ) : cortes.length === 0 ? (
        /* Estado Vacío (Empty State) */
        <div className="py-16 text-center bg-[#162032]/30 rounded-2xl border border-[#24324D]/60 p-8 shadow-inner">
          <Receipt className="w-10 h-10 mx-auto mb-3 text-slate-500 opacity-50" />
          <p className="text-base font-semibold text-slate-200">
            No hay cortes de caja registrados
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Los cierres y arqueos de turno realizados por el personal de recepción se congelarán y archivarán aquí.
          </p>
        </div>
      ) : (
        /* Listado de Cortes */
        cortes.map((corte) => (
          <TarjetaCorte
            key={corte.id}
            corte={corte}
            onVerDetalle={onVerDetalle}
          />
        ))
      )}
    </div>
  );
}
