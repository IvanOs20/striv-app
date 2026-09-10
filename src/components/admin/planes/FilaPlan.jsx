import { Pencil, Trash2 } from 'lucide-react';

/**
 * Fila individual para la tabla de Planes de Membresía
 * Representa el nombre, duración, precio formateado, switch interactivo de estado y acciones.
 *
 * @param {{
 *   plan: { id: string|number, nombre: string, dias_duracion: number, precio: number|string, activo: boolean },
 *   onToggleEstado: (plan: object) => void,
 *   onEditar?: (plan: object) => void,
 *   onEliminar?: (plan: object) => void
 * }} props
 */
export default function FilaPlan({
  plan,
  onToggleEstado,
  onEditar,
  onEliminar,
}) {
  const estaActivo = Boolean(plan.activo);
  const precioFormateado = Number(plan.precio || 0).toLocaleString('es-MX');

  return (
    <tr className="border-b border-[#1E293B]/40 hover:bg-[#162032]/40 transition-colors">
      {/* Columna 1: Nombre del Plan */}
      <td className="py-4 px-6 text-slate-100 font-semibold text-sm">
        {plan.nombre}
      </td>

      {/* Columna 2: Duración */}
      <td className="py-4 px-6 font-mono text-slate-400 text-sm">
        {plan.dias_duracion} {plan.dias_duracion === 1 ? 'día' : 'días'}
      </td>

      {/* Columna 3: Precio */}
      <td className="py-4 px-6 font-bold text-slate-100 text-sm font-mono">
        ${precioFormateado}
      </td>

      {/* Columna 4: Estado y Switch Toggle */}
      <td className="py-4 px-6">
        <div className="flex items-center gap-3">
          {/* Switch Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={estaActivo}
            onClick={() => onToggleEstado(plan)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2FF] ${
              estaActivo ? 'bg-[#00D2FF]' : 'bg-[#334155]'
            }`}
          >
            <span className="sr-only">Cambiar estado del plan {plan.nombre}</span>
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ease-in-out self-center my-0.5 ${
                estaActivo ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>

          {/* Etiqueta textual del estado */}
          <span
            className={`text-xs sm:text-sm font-medium transition-colors ${
              estaActivo ? 'text-[#00D2FF]' : 'text-[#64748B]'
            }`}
          >
            {estaActivo ? 'Activo' : 'Inactivo'}
          </span>
        </div>
      </td>

      {/* Columna 5: Acciones (Editar y Eliminar/Desactivar) */}
      <td className="py-4 px-6">
        <div className="flex items-center gap-1.5">
          {/* Botón Editar */}
          <button
            type="button"
            onClick={() => onEditar?.(plan)}
            title={`Editar plan "${plan.nombre}"`}
            className="text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 p-2 rounded-lg transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>

          {/* Botón Eliminar Definitivo */}
          <button
            type="button"
            onClick={() => onEliminar?.(plan)}
            title={`Eliminar plan "${plan.nombre}" definitivamente`}
            className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 p-2 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
