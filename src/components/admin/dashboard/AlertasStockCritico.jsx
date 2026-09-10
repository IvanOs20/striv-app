import { AlertTriangle, CheckCircle2 } from 'lucide-react';

/**
 * Contenedor de alertas operativas de inventario crítico (100% data real)
 */
export default function AlertasStockCritico({ productos = [] }) {
  const listaProductos = Array.isArray(productos) ? productos : [];

  return (
    <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 sm:p-6 shadow-2xl">
      {/* Encabezado */}
      <h3 className="text-base font-bold text-white tracking-tight pb-3 mb-4 border-b border-[#24324D]/60">
        Alertas
      </h3>

      {/* Lista de Tarjetas o Estado Vacío */}
      {listaProductos.length > 0 ? (
        <div className="space-y-3">
          {listaProductos.map((prod) => (
            <div
              key={prod.id}
              className="p-3 rounded-xl bg-[#0F172A] border border-amber-500/30 flex items-center gap-3 shadow-sm hover:border-amber-500/50 transition-colors"
            >
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-amber-400">Stock Crítico</p>
                <p className="text-sm text-slate-300">
                  {prod.nombre}: <strong className="text-white">{prod.stock} unid.</strong>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-[#0B111E]/40 border border-emerald-500/20 text-center">
          <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5 opacity-80" />
          <p className="text-xs font-medium text-emerald-300">Niveles de stock correctos</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Ningún producto requiere reabastecimiento urgente.
          </p>
        </div>
      )}
    </div>
  );
}
