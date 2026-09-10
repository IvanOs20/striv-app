import { Plus } from 'lucide-react';

/**
 * Encabezado del módulo Equipo de Recepción
 * Muestra el título, contador dinámico de recepcionistas activos y botón de invitación.
 *
 * @param {{
 *   conteoActivos: number,
 *   tieneRecepcionistas: boolean,
 *   onInvitar: () => void
 * }} props
 */
export default function RecepcionistasHeader({
  conteoActivos = 0,
  tieneRecepcionistas = false,
  onInvitar,
}) {
  const textoSubtitulo = tieneRecepcionistas
    ? `${conteoActivos} ${conteoActivos === 1 ? 'recepcionista activo' : 'recepcionistas activos'}`
    : 'Sin recepcionistas registrados';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      {/* Lado izquierdo: Título y contador */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
          Equipo de Recepción
        </h1>
        <p
          className={`text-sm mt-1 ${
            tieneRecepcionistas ? 'text-slate-400 font-medium' : 'text-slate-500 font-normal'
          }`}
        >
          {textoSubtitulo}
        </p>
      </div>

      {/* Lado derecho: Botón de invitación */}
      <div>
        <button
          type="button"
          onClick={onInvitar}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm bg-[#00D2FF] text-[#0B111E] shadow-[0_0_15px_rgba(0,210,255,0.25)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer select-none"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Invitar Recepcionista</span>
        </button>
      </div>
    </div>
  );
}
