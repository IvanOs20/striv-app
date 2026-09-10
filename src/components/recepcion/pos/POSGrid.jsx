import { Package } from 'lucide-react';
import TarjetaProductoPOS from './TarjetaProductoPOS';

/**
 * Cuadrícula táctil del catálogo de productos para venta rápida en mostrador
 *
 * @param {{
 *   productos: Array<object>,
 *   isLoading?: boolean,
 *   onSelect?: (producto: object) => void,
 *   onSelectProducto?: (producto: object) => void
 * }} props
 */
export default function POSGrid({
  productos = [],
  isLoading = false,
  onSelect,
  onSelectProducto,
}) {
  const listaProductos = Array.isArray(productos) ? productos : [];
  const handleSelect = onSelect || onSelectProducto;
  const productosDisponibles = listaProductos.filter((p) => Number(p.stock || 0) > 0).length;

  return (
    <div className="flex flex-col h-full min-h-0 select-none">
      {/* Encabezado */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <h3 className="text-sm font-bold text-white tracking-tight">
          Venta Rápida de Mostrador
        </h3>
        <span className="text-[11px] font-semibold text-slate-400 bg-[#162032] border border-[#24324D] px-2.5 py-0.5 rounded-full font-mono">
          {productosDisponibles} en stock
        </span>
      </div>

      {/* Grid de Productos */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto h-full pr-1.5 custom-scrollbar">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`skeleton-pos-${index}`}
              className="min-h-[110px] bg-[#162032]/60 border border-[#24324D] rounded-2xl p-3.5 flex flex-col justify-between animate-pulse"
            >
              <div className="flex justify-between items-center">
                <div className="w-8 h-8 rounded-lg bg-slate-800" />
                <div className="w-8 h-4 rounded-full bg-slate-800" />
              </div>
              <div className="h-4 bg-slate-800 rounded w-20 my-2" />
              <div className="h-5 bg-slate-800 rounded w-14" />
            </div>
          ))}
        </div>
      ) : listaProductos.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center bg-[#162032]/30 rounded-2xl border border-[#24324D]/60 p-6">
          <Package className="w-10 h-10 mx-auto mb-2 text-slate-500 opacity-50" />
          <p className="text-sm font-semibold text-slate-200">
            Sin productos registrados en inventario
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Agrega productos desde el panel administrativo para habilitar la venta de mostrador.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto h-full pr-1.5 custom-scrollbar">
          {listaProductos.map((prod) => (
            <TarjetaProductoPOS
              key={prod.id}
              producto={prod}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}
