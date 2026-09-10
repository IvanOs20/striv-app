import { useState } from 'react';
import { X, Loader2, Minus, Plus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { recepcionApi } from '../../../api/recepcion.api';

/**
 * Modal para registrar la venta de mostrador de un producto
 *
 * @param {{
 *   isOpen: boolean,
 *   producto: object|null,
 *   onClose: () => void,
 *   onSuccess: () => void
 * }} props
 */
export default function VentaProductoModal({
  isOpen,
  producto,
  onClose,
  onSuccess,
  onVentaExitosa,
}) {
  if (!isOpen || !producto) return null;

  const handleSuccess = onSuccess || onVentaExitosa;

  return (
    <VentaProductoModalContent
      producto={producto}
      onClose={onClose}
      onSuccess={handleSuccess}
    />
  );
}

function VentaProductoModalContent({ producto, onClose, onSuccess }) {
  const [cantidad, setCantidad] = useState(1);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stockDisponible = Math.max(1, Number(producto.stock || 1));
  const precioUnitario = Number(producto.precio || 0);
  const totalCobro = (precioUnitario * cantidad).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const handleIncrement = () => {
    if (cantidad < stockDisponible) {
      setCantidad((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (cantidad > 1) {
      setCantidad((prev) => prev - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cantidad <= 0 || cantidad > stockDisponible) {
      toast.error(`La cantidad debe ser entre 1 y ${stockDisponible} unidades.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await recepcionApi.venderProducto({
        producto_id: producto.id,
        cantidad,
        metodo_pago: metodoPago,
      });

      toast.success(`Venta de ${cantidad}x "${producto.nombre}" registrada`);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Error al vender producto:', err);
      const msg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        'No fue posible registrar la venta.';
      toast.error('Error al cobrar producto', { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 text-left select-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-venta-producto"
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#00D2FF]" />
            <h2
              id="modal-titulo-venta-producto"
              className="text-lg font-bold text-white tracking-tight"
            >
              Venta de Producto
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#24324D]/50 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Producto y Precio Unitario */}
        <div className="p-3.5 bg-[#0B111E] border border-[#24324D] rounded-xl my-4 flex items-center justify-between">
          <div className="truncate mr-2">
            <h3 className="text-sm font-bold text-white truncate">{producto.nombre}</h3>
            <span className="text-xs text-slate-400 font-mono">
              Stock: {stockDisponible} unid. disponibles
            </span>
          </div>
          <span className="text-base font-mono font-bold text-[#00D2FF] shrink-0">
            ${Number(precioUnitario).toLocaleString('es-MX')} MXN
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Selector Táctil de Cantidad */}
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wider mb-2 uppercase font-mono">
              CANTIDAD A VENDER
            </span>
            <div className="flex items-center justify-between bg-[#0B111E] border border-[#24324D] rounded-xl p-1.5">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={cantidad <= 1 || isSubmitting}
                className="w-12 h-12 rounded-lg bg-[#162032] border border-[#24324D] text-slate-200 hover:text-white hover:bg-[#24324D] flex items-center justify-center font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Minus className="w-5 h-5" />
              </button>

              <span className="font-mono text-2xl font-black text-white">
                {cantidad}
              </span>

              <button
                type="button"
                onClick={handleIncrement}
                disabled={cantidad >= stockDisponible || isSubmitting}
                className="w-12 h-12 rounded-lg bg-[#162032] border border-[#24324D] text-slate-200 hover:text-white hover:bg-[#24324D] flex items-center justify-center font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Método de Pago */}
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wider mb-2 uppercase font-mono">
              MÉTODO DE PAGO *
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMetodoPago('efectivo')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  metodoPago === 'efectivo'
                    ? 'bg-emerald-950/40 border-[#10B981] text-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                    : 'bg-[#0B111E] border-[#24324D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>💵</span>
                <span>Efectivo</span>
              </button>

              <button
                type="button"
                onClick={() => setMetodoPago('transferencia')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  metodoPago === 'transferencia'
                    ? 'bg-purple-950/40 border-[#8B5CF6] text-[#8B5CF6] shadow-[0_0_10px_rgba(139,92,246,0.2)]'
                    : 'bg-[#0B111E] border-[#24324D] text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>📱</span>
                <span>Transferencia</span>
              </button>
            </div>
          </div>

          {/* Botón de Cobro */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[50px] bg-[#00D2FF] hover:brightness-110 active:scale-[0.98] text-[#0B111E] font-extrabold text-sm lg:text-base px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Cobrando...</span>
                </>
              ) : (
                <span>Cobrar Venta · ${totalCobro} MXN</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
