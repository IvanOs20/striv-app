import { X, Loader2, FileText } from 'lucide-react';
import { formatearFechaCorte } from './corteUtils';

/**
 * Modal para visualizar el desglose congelado de ventas y totales de un corte de caja
 *
 * @param {{
 *   isOpen: boolean,
 *   corte: object|null,
 *   detalle: object|null,
 *   isLoadingDetalle?: boolean,
 *   onClose: () => void
 * }} props
 */
export default function DetalleCorteModal({
  isOpen,
  corte,
  detalle,
  isLoadingDetalle = false,
  onClose,
}) {
  if (!isOpen || !corte) return null;

  const fechaOrigen = corte.creado_en || corte.fecha_cierre || corte.fecha;
  const { fechaTexto } = formatearFechaCorte(fechaOrigen);

  const efectivoFormateado = Number(corte.total_efectivo || 0).toLocaleString('es-MX');
  const transferenciaFormateada = Number(corte.total_transferencia || 0).toLocaleString('es-MX');
  const totalFormateado = Number(corte.total_general || 0).toLocaleString('es-MX');

  // Ventas provienen de detalle si está disponible, o del corte
  const ventas = Array.isArray(detalle?.ventas)
    ? detalle.ventas
    : Array.isArray(corte.ventas)
    ? corte.ventas
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-xl w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 text-left max-h-[90vh] overflow-y-auto custom-scrollbar"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-detalle-corte"
      >
        {/* Encabezado del Modal */}
        <div className="flex items-center justify-between pb-2">
          <h2
            id="modal-titulo-detalle-corte"
            className="text-lg font-bold text-white tracking-tight"
          >
            Detalle de Corte — {fechaTexto}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#24324D]/50 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Fila de 3 KPI Cards */}
        <div className="grid grid-cols-3 gap-3 my-5">
          {/* Tarjeta Efectivo */}
          <div className="bg-[#0B111E] border border-[#24324D] rounded-xl p-3.5 text-left">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block mb-1">
              EFECTIVO
            </span>
            <span className="text-emerald-400 font-mono font-bold text-base sm:text-lg">
              ${efectivoFormateado}
            </span>
          </div>

          {/* Tarjeta Transferencia */}
          <div className="bg-[#0B111E] border border-[#24324D] rounded-xl p-3.5 text-left">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block mb-1">
              TRANSFERENCIA
            </span>
            <span className="text-purple-400 font-mono font-bold text-base sm:text-lg">
              ${transferenciaFormateada}
            </span>
          </div>

          {/* Tarjeta Total */}
          <div className="bg-[#0B111E] border border-[#24324D] rounded-xl p-3.5 text-left">
            <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block mb-1">
              TOTAL
            </span>
            <span className="text-white font-mono font-bold text-base sm:text-lg">
              ${totalFormateado}
            </span>
          </div>
        </div>

        {/* Bloque de Notas u Observaciones del Arqueo */}
        <div className="my-5">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Observaciones del Arqueo
            </span>
          </div>
          <div className="p-3.5 bg-[#0B111E] border border-[#24324D] rounded-2xl">
            {corte?.notas ? (
              <p className="text-xs text-slate-200 leading-relaxed italic">
                "{corte.notas}"
              </p>
            ) : (
              <p className="text-xs text-slate-500 italic">
                Sin observaciones o incidencias registradas en este corte.
              </p>
            )}
          </div>
        </div>

        {/* 2. Sección Desglose de Ventas */}
        <div>
          <span className="text-[11px] font-bold text-slate-400 tracking-wider mb-2.5 block uppercase">
            DESGLOSE DE VENTAS
          </span>

          <div className="bg-[#0B111E] border border-[#24324D] rounded-xl overflow-hidden">
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-[#0B111E] border-b border-[#24324D] text-slate-400 text-xs uppercase z-10">
                  <tr>
                    <th scope="col" className="py-2.5 px-4 font-semibold text-slate-400 text-xs">
                      CONCEPTO
                    </th>
                    <th scope="col" className="py-2.5 px-4 font-semibold text-slate-400 text-xs">
                      MÉTODO
                    </th>
                    <th scope="col" className="py-2.5 px-4 font-semibold text-slate-400 text-xs text-right">
                      MONTO
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E293B]/40">
                  {isLoadingDetalle ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-400">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#00D2FF]" />
                        <span className="text-xs">Cargando desglose de ventas...</span>
                      </td>
                    </tr>
                  ) : ventas.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-slate-500">
                        Sin ventas vinculadas a este corte
                      </td>
                    </tr>
                  ) : (
                    ventas.map((v, index) => {
                      const concepto =
                        v.concepto ||
                        v.descripcion ||
                        v.producto_nombre ||
                        v.plan_nombre ||
                        'Venta de mostrador';
                      const metodo = String(v.metodo_pago || v.metodo || 'efectivo').toLowerCase();
                      const montoFormateado = Number(v.monto ?? v.total ?? 0).toLocaleString('es-MX');

                      return (
                        <tr key={v.id || `venta-${index}`} className="hover:bg-[#162032]/40 transition-colors">
                          <td className="py-3 px-4 text-slate-200 text-sm font-medium">
                            {concepto}
                          </td>
                          <td className="py-3 px-4">
                            {metodo === 'transferencia' ? (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-950/40 text-purple-400 border border-purple-500/30 select-none">
                                Transferencia
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950/40 text-emerald-400 border border-emerald-500/30 select-none">
                                Efectivo
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-white text-sm font-bold text-right">
                            ${montoFormateado}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 3. Footer con botón Cerrar alineado a la izquierda */}
        <div className="mt-6 flex justify-start">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#0B111E] border border-[#24324D] hover:bg-[#24324D]/50 text-slate-300 text-sm font-medium px-5 py-2.5 rounded-xl transition-all cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
