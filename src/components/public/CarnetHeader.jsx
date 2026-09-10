import React from 'react';
import { Zap } from 'lucide-react';

/**
 * Cabecera superior mobile del carnet digital con isotipo y nombre del gimnasio
 *
 * @param {{
 *   socio?: {
 *     gimnasio_nombre?: string
 *   }
 * }} props
 */
export default function CarnetHeader({ socio = {} }) {
  const nombreGimnasio = (socio.gimnasio_nombre || 'GIMNASIO').toUpperCase();

  return (
    <header className="w-full max-w-sm flex items-center justify-start gap-3 mb-4 select-none">
      {/* Isotipo Azul Eléctrico */}
      <div className="w-10 h-10 rounded-xl bg-[#0066FF] flex items-center justify-center shadow-lg shadow-blue-500/25 text-white shrink-0">
        <Zap className="w-5 h-5 fill-current text-white stroke-[2.5]" />
      </div>

      {/* Bloque de Identidad */}
      <div className="text-left min-w-0 flex-1">
        <h1 className="text-base font-extrabold tracking-wider text-white line-clamp-1">
          {nombreGimnasio}
        </h1>
        <p className="text-[10px] tracking-widest font-semibold text-slate-400 uppercase">
          CENTRO DEPORTIVO
        </p>
      </div>
    </header>
  );
}
