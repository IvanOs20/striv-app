import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import superAdminService from '../../api/superadmin.api';

/**
 * Modal para editar la información de una sucursal y su administrador
 */
export default function EditarGimnasioModal({
  gimnasio,
  isOpen,
  onClose,
  onSuccess,
}) {
  if (!isOpen || !gimnasio) return null;

  return (
    <EditarGimnasioModalContent
      key={gimnasio.id}
      gimnasio={gimnasio}
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

function EditarGimnasioModalContent({
  gimnasio,
  onClose,
  onSuccess,
}) {
  const admin = gimnasio.usuarios?.[0] || {};
  const [nombreGimnasio, setNombreGimnasio] = useState(gimnasio.nombre || '');
  const [telefono, setTelefono] = useState(gimnasio.telefono || '');
  const [nombreDueno, setNombreDueno] = useState(admin.nombre || '');
  const [correo, setCorreo] = useState(admin.email || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombreGimnasio.trim()) {
      toast.error('El nombre del gimnasio es obligatorio.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        nombre: nombreGimnasio.trim(),
        telefono: telefono.trim() || null,
        nombre_admin: nombreDueno.trim(),
        email_admin: correo.trim().toLowerCase(),
      };

      const res = await superAdminService.actualizarGimnasio(gimnasio.id, payload);

      toast.success(res?.mensaje || 'Gimnasio actualizado correctamente', {
        description: `La información de "${nombreGimnasio.trim()}" ha sido guardada.`,
      });

      if (typeof onSuccess === 'function') {
        onSuccess();
      }
      onClose();
    } catch (err) {
      console.error('Error al actualizar gimnasio:', err);
      const mensajeError =
        err?.response?.data?.error ||
        err?.response?.data?.mensaje ||
        'No se pudo actualizar la información del gimnasio.';

      toast.error('Error al guardar cambios', { description: mensajeError });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#162032] border border-[#24324D] rounded-2xl p-6 shadow-2xl relative text-left">
        {/* Encabezado */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#24324D]/60">
          <h2 className="text-lg font-bold text-white tracking-tight">
            Editar Sucursal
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

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {/* Nombre del Gimnasio */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              NOMBRE DEL GIMNASIO
            </label>
            <input
              type="text"
              value={nombreGimnasio}
              onChange={(e) => setNombreGimnasio(e.target.value)}
              disabled={isSubmitting}
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Teléfono de Contacto */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              TELÉFONO DE CONTACTO
            </label>
            <input
              type="text"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all font-mono"
            />
          </div>

          {/* Nombre del Dueño */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              NOMBRE DEL DUEÑO
            </label>
            <input
              type="text"
              value={nombreDueno}
              onChange={(e) => setNombreDueno(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Correo Electrónico */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              CORREO ELECTRÓNICO
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              disabled={isSubmitting}
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Botones Acciones */}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-[#0D1524] hover:bg-[#131E31] border border-[#24324D] text-slate-300 hover:text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                'Guardar Cambios'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
