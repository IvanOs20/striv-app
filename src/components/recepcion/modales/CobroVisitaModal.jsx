import { useState } from 'react';
import { 
  X, 
  Ticket, 
  Banknote, 
  ArrowRightLeft, 
  Loader2, 
  User, 
  DollarSign, 
  AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';
import { recepcionApi } from '../../../api/recepcion.api';

function CobroVisitaModalContent({ onClose, onSuccess, socio }) {
  const isSocio = Boolean(socio && socio.id);

  const [nombreCliente, setNombreCliente] = useState(isSocio ? socio.nombre : '');
  const [monto, setMonto] = useState('');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleCobrar = async (e) => {
    e.preventDefault();
    if (!monto || Number(monto) <= 0) return;

    if (!isSocio && !nombreCliente.trim()) {
      setErrorMsg('Ingresa el nombre del cliente o visitante.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      if (socio) {
        // Cobro a socio vencido
        await recepcionApi.cobrarVisitaSocio(socio.id, {
          monto: Number(monto),
          metodo_pago: metodoPago,
        });
      } else {
        // Visita General (público)
        await recepcionApi.cobrarVisitaGeneral({
          nombre_cliente: nombreCliente.trim() || 'Visita General',
          monto: Number(monto),
          metodo_pago: metodoPago,
        });
      }

      toast.success(
        socio
          ? `Pase de visita registrado para ${socio.nombre} ($${Number(monto).toLocaleString('es-MX')} MXN)`
          : `Visita general registrada por $${Number(monto).toLocaleString('es-MX')} MXN`
      );

      // 1. Invocar refresco de caja en el padre
      if (typeof onSuccess === 'function') {
        await onSuccess();
      }

      // 2. Cerrar modal y limpiar campos
      setMonto('');
      setNombreCliente('');
      onClose();
    } catch (err) {
      console.error('Error al cobrar visita:', err);
      const serverMsg = err.response?.data?.message || 'Error al procesar el cobro de la visita.';
      setErrorMsg(serverMsg);
      toast.error(serverMsg);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = monto !== '' && Number(monto) > 0 && (isSocio || nombreCliente.trim().length > 0);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div 
        className="w-full max-w-lg bg-[#0F172A] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                {isSocio ? 'Cobro de Pase Diario / Visita' : 'Cobro de Visita General'}
              </h2>
              <p className="text-xs text-slate-400">
                {isSocio ? 'Permite el acceso por 1 día al socio registrado' : 'Registro de acceso para visitante sin membresía'}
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

        {/* Formulario */}
        <form onSubmit={handleCobrar} className="p-6 space-y-5 overflow-y-auto">
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Información del Socio Vencido o Campo Nombre para Visitante General */}
          {isSocio ? (
            <div className="p-4 bg-[#0B111E] border border-[#24324D] rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  translate="no"
                  className="w-11 h-11 rounded-full bg-purple-600/20 border border-purple-500/30 flex items-center justify-center font-bold text-purple-400 notranslate overflow-hidden"
                >
                  {socio.nombre?.substring(0, 2).toUpperCase() || 'SO'}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{socio.nombre}</div>
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <span>ID: #{socio.id}</span>
                    {socio.telefono && <span>• Tel: {socio.telefono}</span>}
                  </div>
                </div>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold">
                Socio Vencido
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Nombre del Cliente / Visitante
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                  placeholder="Ej. Pedro Infante"
                  className="w-full bg-[#0B111E] border border-[#24324D] rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
                />
              </div>
            </div>
          )}

          {/* Campo MONTO (MXN) Manual */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Monto a Cobrar (MXN)
            </label>
            <div className="relative">
              <DollarSign className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Ej. 50"
                className="w-full bg-[#0B111E] border border-[#24324D] rounded-xl py-3 pl-11 pr-4 text-lg font-bold text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
              />
            </div>
          </div>

          {/* Selector de Método de Pago */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Método de Pago
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMetodoPago('efectivo')}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border font-semibold text-sm transition-all ${
                  metodoPago === 'efectivo'
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-950/20'
                    : 'bg-[#0B111E] border-[#24324D] text-slate-400 hover:border-slate-700 hover:text-white'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>💵 Efectivo</span>
              </button>

              <button
                type="button"
                onClick={() => setMetodoPago('transferencia')}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border font-semibold text-sm transition-all ${
                  metodoPago === 'transferencia'
                    ? 'bg-purple-500/10 border-purple-500 text-purple-400 shadow-md shadow-purple-950/20'
                    : 'bg-[#0B111E] border-[#24324D] text-slate-400 hover:border-slate-700 hover:text-white'
                }`}
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>📱 Transferencia</span>
              </button>
            </div>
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
              disabled={loading || !isFormValid}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-purple-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <Ticket className="w-4 h-4" />
                  <span>{monto && Number(monto) > 0 ? `Cobrar $${monto} MXN` : 'Cobrar Visita'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CobroVisitaModal({ isOpen, onClose, onSuccess, socio }) {
  if (!isOpen) return null;
  return <CobroVisitaModalContent onClose={onClose} onSuccess={onSuccess} socio={socio} />;
}
