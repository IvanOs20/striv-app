import React, { useState } from 'react';
import { 
  X, 
  Lock, 
  AlertTriangle, 
  Banknote, 
  ArrowRightLeft, 
  DollarSign, 
  Receipt, 
  Loader2 
} from 'lucide-react';
import { toast } from 'sonner';
import { recepcionApi } from '../../../api/recepcion.api';

function CierreCajaModalContent({ onClose, onSuccess, resumen }) {
  const [notas, setNotas] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const totalEfectivo = Number(resumen?.total_efectivo || 0);
  const totalTransferencia = Number(resumen?.total_transferencia || 0);
  const totalCaja = Number(resumen?.total_caja ?? resumen?.total_general ?? (totalEfectivo + totalTransferencia));
  const cantidadVentas = resumen?.ventas?.length || resumen?.cantidad_ventas || resumen?.total_ventas || 0;

  const handleConfirmarCierre = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      // 1. Ejecuta el cierre en backend
      await recepcionApi.cerrarCorte({
        notas: notas.trim() || undefined,
      });

      toast.success('Turno de caja cerrado y congelado exitosamente.');

      // 2. Dispara el reseteo instantáneo en la pantalla padre
      if (typeof onSuccess === 'function') {
        await onSuccess();
      }

      // 3. Limpia el campo de notas y cierra el modal
      setNotas('');
      onClose();
    } catch (error) {
      console.error('Error al cerrar corte de caja:', error);
      const msg = error.response?.data?.message || 'Error al procesar el cierre de caja.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div 
        className="w-full max-w-xl bg-[#0F172A] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-red-950/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Cierre de Turno / Corte de Caja
              </h2>
              <p className="text-xs text-slate-400">
                Arqueo final y congelación del turno activo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleConfirmarCierre} className="p-6 space-y-5 overflow-y-auto">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Advertencia */}
          <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200/90 leading-relaxed">
              <strong className="text-amber-300 font-semibold block mb-0.5">Atención Operativa:</strong>
              Al confirmar el corte, las ventas acumuladas se congelarán en el historial auditado del Administrador y el mostrador iniciará un nuevo turno en $0.00.
            </div>
          </div>

          {/* Resumen Financiero Congelado */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-400">Total Efectivo</span>
                <Banknote className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-bold text-emerald-400">
                ${totalEfectivo.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Efectivo en gaveta</div>
            </div>

            <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-400">Total Transferencia</span>
                <ArrowRightLeft className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-xl font-bold text-purple-400">
                ${totalTransferencia.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">En cuenta bancaria</div>
            </div>
          </div>

          {/* Gran Total */}
          <div className="p-5 bg-gradient-to-br from-blue-950/40 via-slate-900 to-slate-900 border border-blue-500/20 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Monto Total del Turno
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <Receipt className="w-3.5 h-3.5" />
                  <span>{cantidadVentas} {cantidadVentas === 1 ? 'operación registrada' : 'operaciones registradas'}</span>
                </div>
              </div>
            </div>
            <div className="text-2xl font-black text-white tracking-tight">
              ${totalCaja.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs font-normal text-slate-400 ml-1">MXN</span>
            </div>
          </div>

          {/* Notas / Observaciones del Turno */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Notas u Observaciones del Arqueo <span className="text-slate-500 font-normal">(Opcional)</span>
            </label>
            <textarea
              rows="3"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. Arqueo completado sin discrepancias. Se entregó fondo de caja intacto..."
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors resize-none"
            />
          </div>

          {/* Acciones */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-sm font-semibold text-slate-300 hover:text-white transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-sm font-bold shadow-lg shadow-red-950/50 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Cerrando Turno...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Congelar y Cerrar Caja</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CierreCajaModal({ isOpen, onClose, onSuccess, resumen }) {
  if (!isOpen) return null;
  return <CierreCajaModalContent onClose={onClose} onSuccess={onSuccess} resumen={resumen} />;
}
