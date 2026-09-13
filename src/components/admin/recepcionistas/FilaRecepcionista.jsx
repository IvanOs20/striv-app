import { Pencil, Trash2 } from 'lucide-react';

/**
 * Fila individual para la tabla de Equipo de Recepción
 *
 * @param {{
 *   recepcionista: {
 *     id: string|number,
 *     nombre: string,
 *     email: string,
 *     cuenta_activa: boolean
 *   },
 *   onToggleEstado: (recepcionista: object) => void,
 *   onEditar?: (recepcionista: object) => void,
 *   onEliminar?: (recepcionista: object) => void
 * }} props
 */
export default function FilaRecepcionista({
  recepcionista,
  onToggleEstado,
  onEditar,
  onEliminar,
}) {
  const nombre = recepcionista.nombre || 'Recepcionista';
  const inicial = nombre.trim().charAt(0).toUpperCase() || 'R';
  const email = recepcionista.email || '—';
  const estaActiva = Boolean(recepcionista.cuenta_activa);

  return (
    <tr className="border-b border-[#1E293B]/40 hover:bg-[#162032]/40 transition-colors">
      {/* Columna 1: Avatar y Nombre */}
      <td className="py-4 px-6">
        <div className="flex items-center gap-3">
          <div
            translate="no"
            className="w-8 h-8 rounded-full bg-[#1E293B] border border-[#3B82F6]/30 text-white font-bold text-xs flex items-center justify-center shrink-0 select-none notranslate overflow-hidden"
          >
            {inicial}
          </div>
          <span className="text-slate-100 font-semibold text-sm">
            {nombre}
          </span>
        </div>
      </td>

      {/* Columna 2: Correo Electrónico */}
      <td className="py-4 px-6 text-slate-400 font-mono text-sm">
        {email}
      </td>

      {/* Columna 3: Estado de Cuenta (Badge) */}
      <td className="py-4 px-6">
        {estaActiva ? (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 select-none">
            Activa
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-800/60 text-slate-400 border border-slate-700/40 select-none">
            Suspendida
          </span>
        )}
      </td>

      {/* Columna 4: Acceso (Switch Toggle) */}
      <td className="py-4 px-6">
        <button
          type="button"
          role="switch"
          aria-checked={estaActiva}
          onClick={() => onToggleEstado(recepcionista)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D2FF] ${
            estaActiva ? 'bg-[#00D2FF]' : 'bg-[#334155]'
          }`}
        >
          <span className="sr-only">Modificar acceso para {nombre}</span>
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ease-in-out self-center my-0.5 ${
              estaActiva ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </td>

      {/* Columna 5: Acciones (Editar y Eliminar) */}
      <td className="px-6 py-4 whitespace-nowrap text-center text-sm w-28">
        <div className="flex items-center justify-center gap-3">
          {/* Botón Editar */}
          <button
            type="button"
            onClick={() => onEditar?.(recepcionista)}
            title="Editar nombre"
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>

          {/* Botón Eliminar Físico */}
          <button
            type="button"
            onClick={() => onEliminar?.(recepcionista)}
            title="Eliminar recepcionista definitivamente"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
