import { useState } from 'react';
import { X, User, Mail, ShieldAlert, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { recepcionistasApi } from '../../../api/admin.api';

/**
 * Modal para editar el nombre completo de una Recepcionista
 * Manteniendo el correo electrónico en modo solo lectura por seguridad.
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSuccess: () => void,
 *   recepcionista?: object|null
 * }} props
 */
export default function EditarRecepcionistaModal({
  isOpen,
  onClose,
  onSuccess,
  recepcionista = null,
}) {
  if (!isOpen || !recepcionista) return null;

  return (
    <EditarRecepcionistaModalContent
      key={recepcionista.id}
      onClose={onClose}
      onSuccess={onSuccess}
      recepcionista={recepcionista}
    />
  );
}

function EditarRecepcionistaModalContent({ onClose, onSuccess, recepcionista }) {
  const [nombre, setNombre] = useState(recepcionista.nombre || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombreLimpio = nombre.trim();

    if (!nombreLimpio) {
      toast.error('El nombre es obligatorio.');
      return;
    }

    setLoading(true);
    try {
      await recepcionistasApi.actualizarRecepcionista(recepcionista.id, {
        nombre: nombreLimpio,
      });
      toast.success('Datos del recepcionista actualizados correctamente.');
      if (typeof onSuccess === 'function') {
        onSuccess();
      }
      onClose();
    } catch (error) {
      console.error('Error al actualizar recepcionista:', error);
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.mensaje ||
        'Error al actualizar recepcionista.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-[#162032] border border-[#24324D] rounded-3xl p-6 shadow-2xl relative animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-editar-recepcionista"
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#24324D]">
          <h2 id="modal-titulo-editar-recepcionista" className="text-lg font-bold text-white">
            Editar Recepcionista
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#0B111E] transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Campo Nombre */}
          <div>
            <label
              htmlFor="nombre-recepcionista-edit"
              className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2"
            >
              Nombre Completo
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                id="nombre-recepcionista-edit"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Laura Martínez"
                disabled={loading}
                className="w-full bg-[#0B111E] border border-[#24324D] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors disabled:opacity-50"
                autoFocus
              />
            </div>
          </div>

          {/* Campo Correo (Bloqueado / Solo Lectura) */}
          <div>
            <label
              htmlFor="email-recepcionista-edit"
              className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2"
            >
              Correo Electrónico (No editable)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                id="email-recepcionista-edit"
                type="email"
                disabled
                readOnly
                value={recepcionista.email || ''}
                className="w-full bg-[#0B111E]/50 border border-[#24324D]/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-400 cursor-not-allowed opacity-75"
              />
            </div>
            <p className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-400">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>El correo no se puede cambiar para no comprometer la cuenta activa del usuario.</span>
            </p>
          </div>

          {/* Botones de acción */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#24324D]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-[#0B111E] transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-[#00D2FF] hover:bg-[#00b8e6] text-black transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <span>Guardar Cambios</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
