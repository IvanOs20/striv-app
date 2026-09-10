import { Users } from 'lucide-react';
import FilaRecepcionista from './FilaRecepcionista';

/**
 * Tabla principal del Equipo de Recepción
 * Muestra el listado del personal, skeletons durante la carga o Empty State si no existen registros.
 *
 * @param {{
 *   recepcionistas: Array<object>,
 *   isLoading?: boolean,
 *   loading?: boolean,
 *   onToggleEstado: (recepcionista: object) => void,
 *   onEditar?: (recepcionista: object) => void,
 *   onEliminar?: (recepcionista: object) => void
 * }} props
 */
export default function RecepcionistasTabla({
  recepcionistas = [],
  isLoading = false,
  loading = false,
  onToggleEstado,
  onEditar,
  onEliminar,
}) {
  const estaCargando = isLoading || loading;

  return (
    <div className="bg-[#0B111E] border border-[#162032] rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          {/* Cabecera de la tabla */}
          <thead>
            <tr className="border-b border-[#24324D]/60 text-slate-400 text-xs font-semibold uppercase tracking-wider">
              <th scope="col" className="py-4 px-6">
                NOMBRE
              </th>
              <th scope="col" className="py-4 px-6">
                CORREO ELECTRÓNICO
              </th>
              <th scope="col" className="py-4 px-6">
                ESTADO DE CUENTA
              </th>
              <th scope="col" className="py-4 px-6">
                ACCESO
              </th>
              <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider w-28">
                ACCIONES
              </th>
            </tr>
          </thead>

          {/* Cuerpo de la tabla */}
          <tbody className="divide-y divide-[#1E293B]/40">
            {/* Estado de carga */}
            {estaCargando ? (
              Array.from({ length: 3 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="animate-pulse">
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-800" />
                      <div className="h-4 bg-slate-800 rounded w-36" />
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-4 bg-slate-800 rounded w-48" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-6 bg-slate-800 rounded-full w-20" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="w-11 h-6 bg-slate-800 rounded-full" />
                  </td>
                  <td className="py-5 px-6 text-center w-28">
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-7 h-7 bg-slate-800 rounded-lg" />
                      <div className="w-7 h-7 bg-slate-800 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : recepcionistas.length === 0 ? (
              /* Estado Vacío (Empty State) */
              <tr>
                <td colSpan={5} className="py-16 text-center text-slate-400">
                  <Users className="w-10 h-10 mx-auto mb-3 text-slate-500 opacity-50" />
                  <p className="text-base font-semibold text-slate-200">
                    No hay personal de recepción registrado
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Invita a tus colaboradores por correo para que tengan acceso operativo a la terminal de mostrador.
                  </p>
                </td>
              </tr>
            ) : (
              /* Listado de Recepcionistas */
              recepcionistas.map((recepcionista) => (
                <FilaRecepcionista
                  key={recepcionista.id}
                  recepcionista={recepcionista}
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
