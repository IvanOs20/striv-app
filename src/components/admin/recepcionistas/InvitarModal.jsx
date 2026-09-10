import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '../../../api/admin.api';

/**
 * Modal para invitar a un nuevo Recepcionista por correo electrónico
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSuccess: (nuevoRecepcionista?: object) => void
 * }} props
 */
export default function InvitarModal({ isOpen, onClose, onSuccess }) {
  if (!isOpen) return null;

  return (
    <InvitarModalContent onClose={onClose} onSuccess={onSuccess} />
  );
}

function InvitarModalContent({ onClose, onSuccess }) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    const emailLimpio = email.trim().toLowerCase();

    // Validaciones
    if (!nombreLimpio) {
      toast.error('El nombre completo es obligatorio');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailLimpio || !emailRegex.test(emailLimpio)) {
      toast.error('Ingresa un correo electrónico válido');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await adminApi.invitarRecepcionista({
        nombre: nombreLimpio,
        email: emailLimpio,
      });

      toast.success('Invitación despachada', {
        description: `Se ha enviado el correo de activación a ${emailLimpio}.`,
      });

      if (onSuccess) {
        onSuccess(res?.data || res);
      }
      onClose();
    } catch (err) {
      console.error('Error al invitar recepcionista:', err);
      const errorMsg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        'No fue posible enviar la invitación. Intenta de nuevo.';
      toast.error('Error al enviar invitación', { description: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 text-left"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-invitar-recepcionista"
      >
        {/* Encabezado del Modal */}
        <div className="flex items-center justify-between mb-3">
          <h2
            id="modal-titulo-invitar-recepcionista"
            className="text-lg font-bold text-white tracking-tight"
          >
            Invitar Recepcionista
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

        {/* Texto de Ayuda */}
        <p className="text-xs text-slate-400 mb-5 leading-relaxed">
          Se enviará un correo de invitación para crear su cuenta de acceso al sistema.
        </p>

        {/* Formulario de Invitación */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo: Nombre Completo */}
          <div>
            <label
              htmlFor="nombre-recepcionista"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              NOMBRE COMPLETO
            </label>
            <input
              id="nombre-recepcionista"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. María Sánchez"
              disabled={isSubmitting}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
              autoFocus
            />
          </div>

          {/* Campo: Correo Electrónico */}
          <div>
            <label
              htmlFor="email-recepcionista"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              CORREO ELECTRÓNICO
            </label>
            <input
              id="email-recepcionista"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ej. maria@spartagym.mx"
              disabled={isSubmitting}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
            />
          </div>

          {/* Footer de Botones */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-[#24324D]/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#00D2FF] text-[#0B111E] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-[0_0_15px_rgba(0,210,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enviando...</span>
                </>
              ) : (
                <span>Enviar Invitación</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
