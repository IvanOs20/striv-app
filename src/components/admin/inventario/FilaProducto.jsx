import { Pencil, Trash2 } from 'lucide-react';

/**
 * Fila individual para la tabla de Inventario de Productos
 * Representa el nombre, precio formateado, existencias, badge de alerta y acciones.
 *
 * @param {{
 *   producto: { id: string|number, nombre: string, precio: number|string, stock: number },
 *   onEditar?: (producto: object) => void,
 *   onEliminar?: (producto: object) => void
 * }} props
 */
export default function FilaProducto({ producto, onEditar, onEliminar }) {
  const stockNum = Number(producto.stock || 0);
  const esCritico = stockNum <= 5;
  const precioFormateado = Number(producto.precio || 0).toLocaleString('es-MX');

  return (
    <tr className="border-b border-[#1E293B]/40 hover:bg-[#162032]/40 transition-colors">
      {/* Columna 1: Nombre del Producto */}
      <td className="py-4 px-6 text-slate-100 font-semibold text-sm">
        {producto.nombre}
      </td>

      {/* Columna 2: Precio de Venta */}
      <td className="py-4 px-6 font-bold text-slate-100 text-sm font-mono">
        ${precioFormateado}
      </td>

      {/* Columna 3: Stock */}
      <td
        className={`py-4 px-6 font-mono text-sm ${
          esCritico ? 'text-amber-400 font-bold' : 'text-slate-200 font-normal'
        }`}
      >
        {stockNum} unid.
      </td>

      {/* Columna 4: Alerta */}
      <td className="py-4 px-6">
        {esCritico ? (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#2D1F0D] border border-amber-500/30 text-amber-400 select-none">
            Stock Crítico
          </span>
        ) : (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#06281E] border border-emerald-500/30 text-emerald-400 select-none">
            Normal
          </span>
        )}
      </td>

      {/* Columna 5: Acciones (Editar y Eliminar) */}
      <td className="px-6 py-4 whitespace-nowrap text-center text-sm w-28">
        <div className="flex items-center justify-center gap-3">
          {/* Botón Editar */}
          <button
            type="button"
            onClick={() => onEditar?.(producto)}
            title="Editar producto"
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>

          {/* Botón Eliminar Físico */}
          <button
            type="button"
            onClick={() => onEliminar?.(producto)}
            title="Eliminar producto definitivamente"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
