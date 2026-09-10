import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { recepcionApi } from '../../../api/recepcion.api';

/**
 * Modal para renovar la membresía de un socio vencido
 *
 * @param {{
 *   isOpen: boolean,
 *   socio: object|null,
 *   planes: Array<object>,
 *   onClose: () => void,
 *   onSuccess: (data?: object) => void
 * }} props
 */
export default function RenovarMembresiaModal({
  isOpen,
  socio,
  planes = [],
  onClose,
  onSuccess,
  onRenovacionExitosa,
}) {
  if (!isOpen || !socio) return null;

  const handleSuccess = onSuccess || onRenovacionExitosa;

  return (
    <RenovarMembresiaModalContent
      socio={socio}
      planes={planes}
      onClose={onClose}
      onSuccess={handleSuccess}
    />
  );
}

function RenovarMembresiaModalContent({ socio, planes = [], onClose, onSuccess }) {
  const listaPlanes = Array.isArray(planes) ? planes : [];
  const [planIdSeleccionado, setPlanIdSeleccionado] = useState(
    socio.plan_id || listaPlanes[0]?.id || ''
  );
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const planSeleccionado =
    listaPlanes.find((p) => String(p.id) === String(planIdSeleccionado)) || listaPlanes[0];

  const precioCobro = Number(planSeleccionado?.precio || 0).toLocaleString('es-MX');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!planSeleccionado) {
      toast.error('Selecciona un plan para renovar');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await recepcionApi.renovarMembresia(socio.id, {
        plan_id: planSeleccionado.id,
        metodo_pago: metodoPago,
      });

      toast.success(`Membresía de "${socio.nombre}" renovada con éxito`);
      onSuccess?.(res?.data || res);
      onClose();
    } catch (err) {
      console.error('Error al renovar membresía:', err);
      const msg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        'No fue posible renovar la membresía.';
      toast.error('Error al renovar', { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 text-left select-none max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-renovar"
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between mb-1">
          <h2
            id="modal-titulo-renovar"
            className="text-lg lg:text-xl font-bold text-white tracking-tight"
          >
            Renovar Membresía
          </h2>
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

        <p className="text-xs text-slate-400 mb-5">
          Socio: <span className="text-white font-semibold">{socio.nombre}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Selector de Planes */}
          <div>
            <span className="block text-[11px] font-bold text-slate-400 tracking-wider mb-2 uppercase font-mono">
              SELECCIONA PLAN *
            </span>
            {listaPlanes.length === 0 ? (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-center">
                <p className="text-xs font-semibold text-amber-300">
                  No hay planes de membresía activos.
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Solicita al administrador crearlos en el panel.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                {listaPlanes.map((p) => {
                  const seleccionado = String(p.id) === String(planIdSeleccionado);
                  const precio = Number(p.precio || 0).toLocaleString('es-MX');

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlanIdSeleccionado(p.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        seleccionado
                          ? 'bg-[#0066FF]/15 border-[#0066FF] shadow-[0_0_12px_rgba(0,102,255,0.25)]'
                          : 'bg-[#0B111E] border-[#24324D] hover:border-[#24324D]/80'
                      }`}
                    >
                      <span className="text-xs font-bold text-white block truncate">
                        {p.nombre}
                      </span>
                      <span className="text-xs font-mono font-bold text-[#10B981] mt-1 block">
                        ${precio} MXN
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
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

          {/* Botón de Confirmación */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !planSeleccionado}
              className="w-full min-h-[50px] bg-[#0066FF] hover:bg-blue-600 active:scale-[0.98] text-white font-bold text-sm lg:text-base px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-900/40 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Procesando Renovación...</span>
                </>
              ) : (
                <span>Confirmar Renovación · ${precioCobro} MXN</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
