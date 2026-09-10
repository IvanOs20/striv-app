import { UserCheck } from 'lucide-react';
import FilaSocio from './FilaSocio';

/**
 * Tabla principal del Padrón de Socios
 * Muestra el listado de socios, skeletons durante la carga o Empty State si no existen registros.
 *
 * @param {{
 *   socios: Array<object>,
 *   isLoading?: boolean,
 *   loading?: boolean,
 *   onDarDeBaja: (socio: object) => void
 * }} props
 */
export default function SociosTabla({
  socios = [],
  isLoading = false,
  loading = false,
  onDarDeBaja,
}) {
  const estaCargando = isLoading || loading;

  return (
    <div className="bg-[#0B111E] border border-[#162032] rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          {/* Cabecera de la tabla */}
          <thead>
            <tr className="border-b border-[#24324D] text-xs font-semibold text-slate-400 uppercase tracking-wider">
              <th scope="col" className="px-6 py-4">
                Nombre
              </th>
              <th scope="col" className="px-6 py-4">
                Vencimiento
              </th>
              <th scope="col" className="px-6 py-4 text-center">
                Estado
              </th>
              <th scope="col" className="px-6 py-4 text-center">
                Acción
              </th>
            </tr>
          </thead>

          {/* Cuerpo de la tabla */}
          <tbody className="divide-y divide-[#24324D]/50 text-sm">
            {/* Estado de carga */}
            {estaCargando ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="animate-pulse">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-800" />
                      <div className="h-4 bg-slate-800 rounded w-36" />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 bg-slate-800 rounded w-28" />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="h-6 bg-slate-800 rounded-full w-20 mx-auto" />
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="h-7 bg-slate-800 rounded-xl w-24 mx-auto" />
                  </td>
                </tr>
              ))
            ) : socios.length === 0 ? (
              /* Estado Vacío (Empty State) */
              <tr>
                <td colSpan={4} className="py-16 text-center text-slate-400">
                  <UserCheck className="w-10 h-10 mx-auto mb-3 text-slate-500 opacity-50" />
                  <p className="text-base font-semibold text-slate-200">
                    No hay socios registrados en el padrón
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Los socios dados de alta en el mostrador de recepción se sincronizarán aquí automáticamente.
                  </p>
                </td>
              </tr>
            ) : (
              /* Listado de Socios */
              socios.map((socio) => (
                <FilaSocio
                  key={socio.id}
                  socio={socio}
                  onDarDeBaja={onDarDeBaja}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
