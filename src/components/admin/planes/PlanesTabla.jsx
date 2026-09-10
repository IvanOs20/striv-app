import { Layers } from 'lucide-react';
import FilaPlan from './FilaPlan';

/**
 * Tabla principal de Planes de Membresía
 * Muestra el listado de planes registrados, estados de carga mediante skeletons
 * o un estado vacío (Empty State) si no existen registros.
 *
 * @param {{
 *   planes: Array<object>,
 *   isLoading: boolean,
 *   onToggleEstado: (plan: object) => void,
 *   onEditar?: (plan: object) => void,
 *   onEliminar?: (plan: object) => void
 * }} props
 */
export default function PlanesTabla({
  planes = [],
  isLoading = false,
  onToggleEstado,
  onEditar,
  onEliminar,
}) {
  return (
    <div className="bg-[#0B111E] border border-[#162032] rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          {/* Cabecera de la tabla */}
          <thead>
            <tr className="border-b border-[#24324D]/60 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <th scope="col" className="py-4 px-6">
                NOMBRE DEL PLAN
              </th>
              <th scope="col" className="py-4 px-6">
                DURACIÓN
              </th>
              <th scope="col" className="py-4 px-6">
                PRECIO
              </th>
              <th scope="col" className="py-4 px-6">
                ESTADO
              </th>
              <th scope="col" className="py-4 px-6">
                ACCIONES
              </th>
            </tr>
          </thead>

          {/* Cuerpo de la tabla */}
          <tbody className="divide-y divide-[#1E293B]/40">
            {/* Estado de carga */}
            {isLoading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="animate-pulse">
                  <td className="py-5 px-6">
                    <div className="h-4 bg-slate-800 rounded w-40" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-4 bg-slate-800 rounded w-20" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-4 bg-slate-800 rounded w-16" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-6 bg-slate-800 rounded-full" />
                      <div className="h-3.5 bg-slate-800 rounded w-12" />
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-slate-800 rounded-lg" />
                      <div className="w-8 h-8 bg-slate-800 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : planes.length === 0 ? (
              /* Estado Vacío (Empty State) */
              <tr>
                <td colSpan={5} className="py-16 text-center text-slate-400">
                  <Layers className="w-10 h-10 mx-auto mb-3 text-slate-500 opacity-50" />
                  <p className="text-base font-semibold text-slate-200">
                    No hay planes de membresía creados
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Comienza registrando tu primer plan (mensualidad, quincena o visita) para habilitar las ventas en recepción.
                  </p>
                </td>
              </tr>
            ) : (
              /* Listado de Planes */
              planes.map((plan) => (
                <FilaPlan
                  key={plan.id}
                  plan={plan}
                  onToggleEstado={onToggleEstado}
                  onEditar={onEditar}
                  onEliminar={onEliminar}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
