import { Plus } from 'lucide-react';

/**
 * Encabezado de la sección de Planes de Membresía
 * Muestra el título principal, el conteo en tiempo real de planes activos y el botón para crear un nuevo plan.
 *
 * @param {{ conteoActivos: number, onNuevoPlan: () => void }} props
 */
export default function PlanesHeader({ conteoActivos = 0, onNuevoPlan }) {
  const textoSubtitulo = `${conteoActivos} ${conteoActivos === 1 ? 'plan activo' : 'planes activos'}`;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      {/* Lado izquierdo: Título y contador dinámico */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
          Planes de Membresía
        </h1>
        <p className="text-slate-400 text-sm mt-1 font-normal">
          {textoSubtitulo}
        </p>
      </div>

      {/* Lado derecho: Botón primario de alta */}
      <div>
        <button
          type="button"
          onClick={onNuevoPlan}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm bg-[#00D2FF] text-[#0B111E] shadow-[0_0_15px_rgba(0,210,255,0.25)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer select-none"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Nuevo Plan</span>
        </button>
      </div>
    </div>
  );
}
