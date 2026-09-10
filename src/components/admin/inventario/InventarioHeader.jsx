import { Plus } from 'lucide-react';

/**
 * Encabezado del módulo Inventario de Productos
 * Muestra el título, contador dinámico de stock crítico y botón para registrar nuevo producto.
 *
 * @param {{ conteoCriticos: number, onNuevoProducto: () => void }} props
 */
export default function InventarioHeader({ conteoCriticos = 0, onNuevoProducto }) {
  const tieneCriticos = conteoCriticos > 0;
  const textoSubtitulo = tieneCriticos
    ? `${conteoCriticos} ${conteoCriticos === 1 ? 'producto con stock crítico' : 'productos con stock crítico'}`
    : 'Inventario al corriente';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      {/* Lado izquierdo: Título y estado del stock */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
          Inventario de Productos
        </h1>
        <p
          className={`text-sm mt-1 ${
            tieneCriticos ? 'text-amber-400/90 font-medium' : 'text-slate-400 font-normal'
          }`}
        >
          {textoSubtitulo}
        </p>
      </div>

      {/* Lado derecho: Botón primario de alta */}
      <div>
        <button
          type="button"
          onClick={onNuevoProducto}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm bg-[#00D2FF] text-[#0B111E] shadow-[0_0_15px_rgba(0,210,255,0.25)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer select-none"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Nuevo Producto</span>
        </button>
      </div>
    </div>
  );
}
