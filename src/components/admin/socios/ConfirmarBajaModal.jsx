import { Ban, Loader2, X } from 'lucide-react';

/**
 * Modal de confirmación para dar de baja a un socio
 *
 * @param {{
 *   socio: object|null,
 *   isOpen: boolean,
 *   isSubmitting?: boolean,
 *   onClose: () => void,
 *   onConfirmar: () => void
 * }} props
 */
export default function ConfirmarBajaModal({
  socio,
  isOpen,
  isSubmitting = false,
  onClose,
  onConfirmar,
}) {
  if (!isOpen || !socio) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 text-left"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-baja"
      >
        {/* Botón cerrar X */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#24324D]/50 transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icono de advertencia */}
        <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
          <Ban className="w-6 h-6 stroke-[2.2]" />
        </div>

        {/* Título y Mensaje */}
        <h3
          id="modal-titulo-baja"
          className="text-lg font-bold text-white tracking-tight"
        >
          ¿Dar de baja a este socio?
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
          ¿Estás seguro de dar de baja a <span className="text-white font-semibold">{socio.nombre}</span>? Esta acción inhabilitará su acceso y membresía en recepción.
        </p>

        {/* Footer con botones */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-[#24324D]/50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onConfirmar}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white transition-all cursor-pointer shadow-lg shadow-red-900/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Dando de baja...</span>
              </>
            ) : (
              <span>Confirmar Baja</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
