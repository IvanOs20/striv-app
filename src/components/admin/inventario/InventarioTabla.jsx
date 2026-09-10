import { Package } from 'lucide-react';
import FilaProducto from './FilaProducto';

/**
 * Tabla principal de Inventario de Productos
 * Muestra el listado de productos, skeletons durante la carga o Empty State si no existen registros.
 *
 * @param {{
 *   productos: Array<object>,
 *   isLoading: boolean,
 *   onEditar?: (producto: object) => void,
 *   onEliminar?: (producto: object) => void
 * }} props
 */
export default function InventarioTabla({
  productos = [],
  isLoading = false,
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
                PRODUCTO
              </th>
              <th scope="col" className="py-4 px-6">
                PRECIO VENTA
              </th>
              <th scope="col" className="py-4 px-6">
                STOCK
              </th>
              <th scope="col" className="py-4 px-6">
                ALERTA
              </th>
              <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-slate-400 uppercase tracking-wider w-28">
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
                    <div className="h-4 bg-slate-800 rounded w-44" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-4 bg-slate-800 rounded w-16" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-4 bg-slate-800 rounded w-20" />
                  </td>
                  <td className="py-5 px-6">
                    <div className="h-6 bg-slate-800 rounded-full w-24" />
                  </td>
                  <td className="py-5 px-6 text-center w-28">
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-7 h-7 bg-slate-800 rounded-lg" />
                      <div className="w-7 h-7 bg-slate-800 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : productos.length === 0 ? (
              /* Estado Vacío (Empty State) */
              <tr>
                <td colSpan={5} className="py-16 text-center text-slate-400">
                  <Package className="w-10 h-10 mx-auto mb-3 text-slate-500 opacity-50" />
                  <p className="text-base font-semibold text-slate-200">
                    No hay productos en inventario
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Registra bebidas, suplementos o accesorios para habilitar la venta de mostrador en recepción.
                  </p>
                </td>
              </tr>
            ) : (
              /* Listado de Productos */
              productos.map((producto) => (
                <FilaProducto
                  key={producto.id}
                  producto={producto}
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
