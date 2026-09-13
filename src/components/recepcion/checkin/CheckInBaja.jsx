import { Ban } from 'lucide-react';

/**
 * Pantalla Gris/Denegado: Socio dado de baja por administración
 *
 * @param {{
 *   socio: {
 *     id: string|number,
 *     nombre: string,
 *     motivo_baja?: string
 *   }
 * }} props
 */
export default function CheckInBaja({ socio }) {
  const nombre = socio.nombre || 'Socio';
  const iniciales = nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');
  const idCorto = String(socio.id || '0000').slice(-4);
  const motivo = socio.motivo_baja || 'Incumplimiento de reglamento interno / Suspensión de cuenta';

  return (
    <div className="bg-[#162032] border-2 border-slate-600 rounded-2xl p-5 lg:p-6 h-full min-h-0 flex-1 flex flex-col justify-between shadow-2xl animate-in zoom-in-95 duration-200 select-none">
      {/* 1. Header de Socio */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3.5">
          <div
            translate="no"
            className="w-12 h-12 rounded-full bg-slate-800 border border-slate-600 text-slate-300 font-bold text-sm lg:text-base flex items-center justify-center shrink-0 notranslate overflow-hidden"
          >
            {iniciales || 'S'}
          </div>
          <div className="text-left">
            <h3 className="text-lg lg:text-xl font-bold text-white tracking-tight leading-tight">
              {nombre}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              ID #{idCorto}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold bg-slate-800 border border-slate-600 text-slate-300 tracking-wider uppercase">
          BAJA
        </span>
      </div>

      {/* 2. Centro Denegado */}
      <div className="py-4 text-center">
        <div className="inline-flex items-center justify-center gap-3 text-2xl lg:text-3xl font-black text-slate-400 tracking-wider">
          <Ban className="w-8 h-8 lg:w-9 lg:h-9 stroke-[2.5]" />
          <span>ACCESO DENEGADO</span>
        </div>
        <p className="text-xs lg:text-sm text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
          Socio dado de baja por administración. Contactar a gerencia para más información.
        </p>
      </div>

      {/* 3. Motivo en caja oscura */}
      <div className="bg-[#0B111E] border border-[#24324D] rounded-xl p-3 text-center">
        <p className="text-xs text-slate-400 font-mono">
          Motivo: <span className="text-slate-200 font-medium">{motivo}</span>
        </p>
      </div>
    </div>
  );
}
