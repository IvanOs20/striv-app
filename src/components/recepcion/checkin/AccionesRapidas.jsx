import { UserPlus, Ticket } from 'lucide-react';

/**
 * Botones de acción rápida en la base de la columna de Check-in
 *
 * @param {{
 *   onNuevoSocio: () => void,
 *   onVisitaGeneral: () => void
 * }} props
 */
export default function AccionesRapidas({ onNuevoSocio, onVisitaGeneral }) {
  return (
    <div className="flex flex-col gap-2.5 pt-2 select-none">
      {/* Botón Azul: Nuevo Socio */}
      <button
        type="button"
        onClick={onNuevoSocio}
        className="w-full min-h-[52px] bg-[#0066FF] hover:bg-blue-600 active:scale-[0.98] text-white font-bold text-sm lg:text-base px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-900/30"
      >
        <UserPlus className="w-5 h-5 stroke-[2.3]" />
        <span>+ Nuevo Socio (Cobro Inicial)</span>
      </button>

      {/* Botón Morado: Visita General */}
      <button
        type="button"
        onClick={onVisitaGeneral}
        className="w-full min-h-[52px] bg-[#7C3AED] hover:bg-purple-600 active:scale-[0.98] text-white font-bold text-sm lg:text-base px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-purple-950/40"
      >
        <Ticket className="w-5 h-5 stroke-[2.3]" />
        <span>🎟️ Cobro de Visita General</span>
      </button>
    </div>
  );
}
