import { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import superAdminService from '../../api/superadmin.api';

/**
 * Modal de Onboarding / Alta de nuevo gimnasio con despacho de invitación
 */
export default function AltaGimnasioModal({ isOpen, onClose, onSuccess }) {
  if (!isOpen) return null;

  return (
    <AltaGimnasioModalContent
      onClose={onClose}
      onSuccess={onSuccess}
    />
  );
}

function AltaGimnasioModalContent({ onClose, onSuccess }) {
  const [nombreGimnasio, setNombreGimnasio] = useState('');
  const [telefono, setTelefono] = useState('');
  const [diasServicio, setDiasServicio] = useState(30);
  const [nombreDueno, setNombreDueno] = useState('');
  const [correo, setCorreo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!nombreGimnasio.trim() || !nombreDueno.trim() || !correo.trim()) {
      setErrorMsg('Por favor completa todos los campos obligatorios.');
      return;
    }

    setIsSubmitting(true);

    try {
      await superAdminService.crearGimnasio({
        nombre_gimnasio: nombreGimnasio.trim(),
        telefono: telefono.trim() || null,
        dias_servicio: parseInt(diasServicio, 10) || 30,
        nombre_admin: nombreDueno.trim(),
        email_admin: correo.trim().toLowerCase(),
      });

      toast.success('¡Gimnasio dado de alta con éxito!', {
        description: `Se ha despachado la invitación a ${correo.trim()}.`,
      });

      onSuccess?.();
      onClose();
    } catch (err) {
      const apiMsg = err.response?.data?.error || err.response?.data?.mensaje || err.message;
      setErrorMsg(apiMsg || 'No fue posible dar de alta el gimnasio. Intenta nuevamente.');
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
            Dar de Alta Gimnasio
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
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs animate-in fade-in"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Nombre del Gimnasio */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              NOMBRE DEL GIMNASIO *
            </label>
            <input
              type="text"
              value={nombreGimnasio}
              onChange={(e) => setNombreGimnasio(e.target.value)}
              placeholder="ej. Iron Temple Fitness"
              disabled={isSubmitting}
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Dos Columnas: Teléfono y Días de Servicio */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                TELÉFONO
              </label>
              <input
                type="text"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+52 55 0000 0000"
                disabled={isSubmitting}
                className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                DÍAS DE SERVICIO *
              </label>
              <input
                type="number"
                min="1"
                value={diasServicio}
                onChange={(e) => setDiasServicio(e.target.value)}
                placeholder="30"
                disabled={isSubmitting}
                required
                className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all font-semibold"
              />
            </div>
          </div>

          {/* Nombre del Dueño */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              NOMBRE DEL DUEÑO *
            </label>
            <input
              type="text"
              value={nombreDueno}
              onChange={(e) => setNombreDueno(e.target.value)}
              placeholder="ej. Carlos Mendoza"
              disabled={isSubmitting}
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Correo Electrónico */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
              CORREO ELECTRÓNICO *
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="dueno@gimnasio.mx"
              disabled={isSubmitting}
              required
              className="w-full bg-[#0D1524] border border-[#24324D] text-white placeholder-slate-600 rounded-xl py-2.5 px-3.5 text-sm focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Botón Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-5 bg-[#0066FF] hover:bg-[#0055D4] active:bg-[#0047B3] text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-[#0066FF]/25 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Despachando Invitación...</span>
              </>
            ) : (
              'Crear Gimnasio y Despachar Invitación'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
