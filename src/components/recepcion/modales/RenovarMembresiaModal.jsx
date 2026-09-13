import { useState } from 'react';
import { X, Loader2, RefreshCw, DollarSign, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { recepcionApi } from '../../../api/recepcion.api';

/**
 * Formatea fecha ISO o string a formato legible (ej. "14 Ago 2026")
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return '—';
  try {
    const d = new Date(fechaStr);
    if (isNaN(d.getTime())) return String(fechaStr);
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const dia = String(d.getUTCDate()).padStart(2, '0');
    const mes = meses[d.getUTCMonth()];
    const anio = d.getUTCFullYear();
    return `${dia} ${mes} ${anio}`;
  } catch {
    return String(fechaStr);
  }
}

/**
 * Modal para renovar la membresía de un socio existente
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
  const planesActivos = listaPlanes.filter((p) => p.activo !== false);

  // Seleccionar por defecto el plan anterior del socio si está activo, o el primer plan
  const planInicial =
    planesActivos.find((p) => String(p.id) === String(socio.plan_id)) ||
    planesActivos[0] ||
    null;

  const [planIdSeleccionado, setPlanIdSeleccionado] = useState(planInicial?.id || '');
  const [monto, setMonto] = useState(planInicial?.precio !== undefined ? String(planInicial.precio) : '');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const planSeleccionado =
    planesActivos.find((p) => String(p.id) === String(planIdSeleccionado)) || planInicial;

  // Al cambiar de plan, sincronizar el monto editable con el precio del plan
  const handleSeleccionarPlan = (plan) => {
    setPlanIdSeleccionado(plan.id);
    setMonto(plan.precio !== undefined ? String(plan.precio) : '');
    setErrorMsg(null);
  };

  const montoNumerico = parseFloat(monto);
  const precioCobroVisual = !isNaN(montoNumerico)
    ? montoNumerico.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Number(planSeleccionado?.precio || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const nombre = socio.nombre || 'Socio';
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
  const idCorto = String(socio.id || '0000').slice(-4);
  const fechaAnterior = formatearFecha(socio.fecha_vencimiento);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!planSeleccionado) {
      setErrorMsg('Selecciona un plan de membresía para renovar.');
      toast.error('Selecciona un plan para renovar');
      return;
    }

    if (monto !== '' && (isNaN(montoNumerico) || montoNumerico < 0)) {
      setErrorMsg('El monto a cobrar debe ser un número válido mayor o igual a 0.');
      toast.error('Monto de cobro inválido');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        plan_id: planSeleccionado.id,
        metodo_pago: metodoPago,
      };

      if (!isNaN(montoNumerico) && montoNumerico >= 0) {
        payload.monto_personalizado = montoNumerico;
      }

      const res = await recepcionApi.renovarMembresia(socio.id, payload);

      // Desempaquetar socio actualizado
      const socioActualizado = res?.data?.socio || res?.socio || res?.data?.data?.socio || res?.data;

      toast.success(res?.mensaje || `Membresía de "${nombre}" renovada con éxito.`);

      if (typeof onSuccess === 'function') {
        await onSuccess(socioActualizado || socio);
      }

      onClose();
    } catch (err) {
      console.error('Error al renovar membresía:', err);
      const msg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        err.message ||
        'No fue posible renovar la membresía. Verifica los datos.';
      setErrorMsg(msg);
      toast.error('Error al renovar membresía', { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        className="bg-[#162032] border border-[#24324D] rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 text-left select-none max-h-[92vh] flex flex-col my-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-renovar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-3 border-b border-[#24324D] shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0066FF]/20 border border-[#0066FF]/30 flex items-center justify-center text-[#00D2FF]">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="modal-titulo-renovar"
                className="text-base lg:text-lg font-bold text-white tracking-tight leading-tight"
              >
                Renovar Membresía
              </h2>
              <p className="text-xs text-slate-400">Extensión de vigencia y cobro</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-[#0B111E] transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario con scroll independiente */}
        <form onSubmit={handleSubmit} className="mt-4 flex-1 flex flex-col min-h-0 space-y-4 overflow-y-auto pr-1 custom-scrollbar">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-medium shrink-0">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Ficha Resumen del Socio */}
          <div className="bg-[#0B111E] border border-[#24324D] rounded-2xl p-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div
                translate="no"
                className="w-10 h-10 rounded-full bg-blue-950/60 border border-[#0066FF]/40 text-[#00D2FF] font-bold text-sm flex items-center justify-center shrink-0 notranslate overflow-hidden"
              >
                {iniciales || 'S'}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  {nombre}
                </h3>
                <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                  <span>ID #{idCorto}</span>
                  {socio.telefono && <span>· Tel: {socio.telefono}</span>}
                </p>
              </div>
            </div>

            {socio.fecha_vencimiento && (
              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Venció el</span>
                <span className="text-xs font-semibold text-amber-400 font-mono">{fechaAnterior}</span>
              </div>
            )}
          </div>

          {/* Selector de Planes */}
          <div className="flex flex-col min-h-0 shrink-0">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Plan de Renovación *
            </label>

            {planesActivos.length === 0 ? (
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-center">
                <p className="text-xs font-semibold text-amber-300">
                  No hay planes de membresía activos.
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Solicita al administrador crearlos en el panel.
                </p>
              </div>
            ) : (
              <div className="max-h-44 overflow-y-auto pr-1.5 custom-scrollbar">
                <div className="grid grid-cols-2 gap-2">
                  {planesActivos.map((p) => {
                    const seleccionado = String(p.id) === String(planSeleccionado?.id);
                    const precio = Number(p.precio || 0).toLocaleString('es-MX');

                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSeleccionarPlan(p)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          seleccionado
                            ? 'border-[#0066FF] bg-[#0066FF]/15 shadow-sm shadow-blue-500/20 ring-1 ring-[#0066FF]'
                            : 'border-[#24324D] bg-[#0B111E]/80 hover:border-slate-500 hover:bg-[#0B111E]'
                        }`}
                      >
                        <span className="font-semibold text-white text-xs truncate block w-full">
                          {p.nombre}
                        </span>
                        <span className="font-mono text-xs font-bold text-emerald-400 mt-1">
                          ${precio} <span className="text-[10px] text-slate-400 font-sans font-normal">MXN</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Monto Editable */}
          <div className="shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Monto a Cobrar (MXN) *
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                {planSeleccionado?.precio !== undefined && montoNumerico !== Number(planSeleccionado.precio) ? '(Monto ajustado)' : '(Precio oficial)'}
              </span>
            </div>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                disabled={isSubmitting || !planSeleccionado}
                placeholder="0.00"
                className="w-full bg-[#0B111E] border border-[#24324D] rounded-xl py-2.5 pl-9 pr-4 text-sm font-bold font-mono text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
              />
            </div>
          </div>

          {/* Selector de Método de Pago */}
          <div className="shrink-0">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Método de Pago *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMetodoPago('efectivo')}
                className={`py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  metodoPago === 'efectivo'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400 shadow-sm'
                    : 'border-[#24324D] bg-[#0B111E] text-slate-400 hover:text-white'
                }`}
              >
                💵 Efectivo
              </button>
              <button
                type="button"
                onClick={() => setMetodoPago('transferencia')}
                className={`py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  metodoPago === 'transferencia'
                    ? 'border-purple-500/60 bg-purple-500/15 text-purple-400 shadow-sm'
                    : 'border-[#24324D] bg-[#0B111E] text-slate-400 hover:text-white'
                }`}
              >
                📱 Transferencia
              </button>
            </div>
          </div>

          {/* Botón Submit de Renovación */}
          <div className="pt-2 shrink-0">
            <button
              type="submit"
              disabled={isSubmitting || !planSeleccionado || isNaN(montoNumerico) || montoNumerico < 0}
              className="w-full py-3.5 rounded-xl bg-[#0066FF] hover:bg-[#0055D4] active:scale-[0.99] text-white font-bold text-xs tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando Renovación...</span>
                </>
              ) : (
                <span>
                  Confirmar Renovación · ${precioCobroVisual} MXN
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
