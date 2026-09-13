import { useState, useMemo } from 'react';
import { X, Calendar, Minus, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import superAdminService from '../../api/superadmin.api';

/**
 * Genera iniciales de 2 letras
 */
function getInitials(nombre = '') {
  if (!nombre) return 'GY';
  const parts = nombre.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return nombre.slice(0, 2).toUpperCase();
}

/**
 * Formatea una fecha YYYY-MM-DD a DD/MM/AAAA
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return 'Sin fecha';
  try {
    const [year, month, day] = fechaStr.split('T')[0].split('-');
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
    const d = new Date(fechaStr);
    return isNaN(d.getTime()) ? fechaStr : d.toLocaleDateString('es-MX');
  } catch {
    return fechaStr;
  }
}

/**
 * Suma días a una fecha base (YYYY-MM-DD) y retorna DD/MM/AAAA
 */
function calcularNuevaFecha(fechaCorteActual, dias) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  let fechaBase = new Date();
  fechaBase.setHours(0, 0, 0, 0);

  if (fechaCorteActual) {
    const partes = fechaCorteActual.split('T')[0].split('-');
    const corte = new Date(partes[0], partes[1] - 1, partes[2]);
    corte.setHours(0, 0, 0, 0);

    // Si corte >= hoy, suma desde corte actual; si venció (< hoy), suma desde hoy
    if (corte >= hoy) {
      fechaBase = corte;
    }
  }

  const resultado = new Date(fechaBase);
  resultado.setDate(resultado.getDate() + (parseInt(dias, 10) || 0));

  const day = String(resultado.getDate()).padStart(2, '0');
  const month = String(resultado.getMonth() + 1).padStart(2, '0');
  const year = resultado.getFullYear();

  return `${day}/${month}/${year}`;
}

/**
 * Modal para renovar o extender la suscripción SaaS de un gimnasio
 */
export default function RenovarSuscripcionModal({
  gimnasio,
  isOpen,
  onClose,
  onSuccess,
}) {
  const [dias, setDias] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calcular la fecha de corte proyectada
  const nuevaFecha = useMemo(() => {
    return calcularNuevaFecha(gimnasio?.fecha_corte, dias);
  }, [gimnasio?.fecha_corte, dias]);

  if (!isOpen || !gimnasio) return null;

  const handleDiasChange = (delta) => {
    setDias((prev) => Math.max(1, prev + delta));
  };

  const handleQuickSelect = (cantidad) => {
    setDias(cantidad);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (dias <= 0) return;

    setIsSubmitting(true);
    try {
      await superAdminService.renovarSuscripcion(gimnasio.id, dias);

      toast.success('¡Suscripción renovada exitosamente!', {
        description: `La nueva fecha de corte para ${gimnasio.nombre} es ${nuevaFecha}.`,
      });

      onSuccess?.();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.mensaje || 'Error al renovar suscripción.';
      toast.error('Error al renovar', { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-[#162032] border border-[#24324D] rounded-2xl p-6 shadow-2xl relative text-left">
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#24324D]/60">
          <h2 className="text-lg font-bold text-white tracking-tight">
            Renovar Suscripción
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="w-8 h-8 rounded-lg bg-[#0D1524] hover:bg-[#131E31] border border-[#24324D] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tarjeta del Gimnasio */}
        <div className="bg-[#0D1524] border border-[#24324D] rounded-xl p-3.5 flex items-center gap-3 mb-5">
          <div
            translate="no"
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0055D4] via-[#0066FF] to-[#00D2FF] flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-sm notranslate overflow-hidden"
          >
            {getInitials(gimnasio.nombre)}
          </div>
          <div className="flex flex-col truncate">
            <span className="font-bold text-white text-sm truncate">
              {gimnasio.nombre}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Corte actual: {formatearFecha(gimnasio.fecha_corte)}
            </span>
          </div>
        </div>

        {/* Selector de días */}
        <div className="space-y-3 mb-5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            DÍAS A SUMAR
          </label>

          {/* Stepper numérico */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleDiasChange(-5)}
              className="w-11 h-11 rounded-xl bg-[#0D1524] hover:bg-[#131E31] border border-[#24324D] text-slate-300 hover:text-white flex items-center justify-center font-bold transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <div className="flex-1 h-11 bg-[#0D1524] border-2 border-[#0066FF] rounded-xl flex items-center justify-center text-xl font-extrabold text-white">
              {dias}
            </div>

            <button
              type="button"
              onClick={() => handleDiasChange(5)}
              className="w-11 h-11 rounded-xl bg-[#0D1524] hover:bg-[#131E31] border border-[#24324D] text-slate-300 hover:text-white flex items-center justify-center font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Botones rápidos */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[30, 60, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleQuickSelect(d)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  dias === d
                    ? 'bg-[#0066FF]/20 border border-[#0066FF] text-[#00D2FF]'
                    : 'bg-[#0D1524] border border-[#24324D] text-slate-400 hover:text-white'
                }`}
              >
                +{d}d
              </button>
            ))}
          </div>
        </div>

        {/* Card de Previsualización Nueva Fecha de Vencimiento */}
        <div className="bg-[#0D1524] border border-emerald-500/40 rounded-xl p-4 mb-5 shadow-[0_0_15px_rgba(16,185,129,0.06)]">
          <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-extrabold uppercase tracking-wider mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>NUEVA FECHA DE VENCIMIENTO</span>
          </div>
          <div className="text-2xl font-extrabold text-white tracking-wider font-mono">
            {nuevaFecha}
          </div>
        </div>

        {/* Botón Confirmar Renovación */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full bg-[#10B981] hover:bg-[#059669] active:bg-[#047857] text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Confirmando...</span>
            </>
          ) : (
            'Confirmar Renovación'
          )}
        </button>
      </div>
    </div>
  );
}
