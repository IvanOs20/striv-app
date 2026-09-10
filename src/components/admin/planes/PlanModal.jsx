import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { planesApi } from '../../../api/admin.api';

/**
 * Modal unificado para Crear o Editar un Plan de Membresía
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSuccess: (plan?: object) => void,
 *   planEditar?: object|null
 * }} props
 */
export default function PlanModal({
  isOpen,
  onClose,
  onSuccess,
  planEditar = null,
}) {
  if (!isOpen) return null;

  return (
    <PlanModalContent
      onClose={onClose}
      onSuccess={onSuccess}
      planEditar={planEditar}
    />
  );
}

function PlanModalContent({ onClose, onSuccess, planEditar }) {
  const [nombre, setNombre] = useState(planEditar?.nombre || '');
  const [diasDuracion, setDiasDuracion] = useState(
    planEditar?.dias_duracion ? String(planEditar.dias_duracion) : ''
  );
  const [precio, setPrecio] = useState(
    planEditar?.precio !== undefined ? String(planEditar.precio) : ''
  );
  const [loading, setLoading] = useState(false);

  const esEdicion = Boolean(planEditar && planEditar.id);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    const diasNum = parseInt(diasDuracion, 10);
    const precioNum = parseFloat(precio);

    // Validaciones
    if (!nombreLimpio) {
      toast.error('El nombre del plan es obligatorio');
      return;
    }

    if (isNaN(diasNum) || diasNum <= 0) {
      toast.error('Los días de vigencia deben ser un número positivo mayor a 0');
      return;
    }

    if (isNaN(precioNum) || precioNum <= 0) {
      toast.error('El precio debe ser un número positivo mayor a 0');
      return;
    }

    setLoading(true);

    const payload = {
      nombre: nombreLimpio,
      dias_duracion: diasNum,
      precio: precioNum,
    };

    try {
      if (esEdicion) {
        await planesApi.actualizarPlan(planEditar.id, payload);
        toast.success('Plan actualizado correctamente.');
      } else {
        await planesApi.crearPlan(payload);
        toast.success('Plan creado exitosamente.');
      }
      if (typeof onSuccess === 'function') {
        onSuccess();
      }
      onClose();
    } catch (err) {
      console.error('Error al guardar plan de membresía:', err);
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.mensaje ||
        'Error al guardar el plan.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-plan"
      >
        {/* Encabezado del Modal */}
        <div className="flex items-center justify-between mb-6">
          <h2
            id="modal-titulo-plan"
            className="text-lg font-bold text-white tracking-tight"
          >
            {esEdicion ? 'Editar Plan de Membresía' : 'Nuevo Plan de Membresía'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#24324D]/50 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario de Alta / Edición */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo: Nombre del Plan */}
          <div>
            <label
              htmlFor="nombre-plan"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              NOMBRE DEL PLAN
            </label>
            <input
              id="nombre-plan"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Mensualidad Clásica"
              disabled={loading}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
              autoFocus
            />
          </div>

          {/* Campo: Días de Vigencia */}
          <div>
            <label
              htmlFor="dias-vigencia"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              DÍAS DE VIGENCIA
            </label>
            <input
              id="dias-vigencia"
              type="number"
              min="1"
              step="1"
              value={diasDuracion}
              onChange={(e) => setDiasDuracion(e.target.value)}
              placeholder="Ej. 30"
              disabled={loading}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
            />
          </div>

          {/* Campo: Precio (MXN) */}
          <div>
            <label
              htmlFor="precio-plan"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              PRECIO (MXN)
            </label>
            <input
              id="precio-plan"
              type="number"
              min="0.01"
              step="0.01"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="Ej. 650"
              disabled={loading}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
            />
          </div>

          {/* Footer de Botones */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-[#24324D]/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#00D2FF] text-[#0B111E] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-[0_0_15px_rgba(0,210,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{esEdicion ? 'Guardando...' : 'Creando...'}</span>
                </>
              ) : (
                <span>{esEdicion ? 'Guardar Cambios' : 'Crear Plan'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
