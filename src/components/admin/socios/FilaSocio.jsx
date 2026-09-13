/**
 * Fila individual para la tabla de Padrón de Socios
 * Representa nombre con avatar, fecha de vencimiento, estado de membresía y acción de baja.
 *
 * @param {{
 *   socio: {
 *     id: string|number,
 *     nombre: string,
 *     fecha_vencimiento?: string,
 *     vigente?: boolean|number,
 *     estado?: string
 *   },
 *   onDarDeBaja: (socio: object) => void
 * }} props
 */
export default function FilaSocio({ socio, onDarDeBaja }) {
  const nombre = socio.nombre || 'Socio Sin Nombre';
  const inicial = nombre.trim().charAt(0).toUpperCase() || 'S';
  const esBaja = socio.estado === 'baja';
  const esVigente = Boolean(socio.vigente) && !esBaja;

  return (
    <tr className="hover:bg-[#162032]/40 transition-colors">
      {/* Columna 1: Nombre con Avatar de Inicial */}
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-3">
          <div
            translate="no"
            className="w-9 h-9 rounded-full bg-[#1E293B] border border-[#24324D] flex items-center justify-center font-bold text-xs text-cyan-400 select-none notranslate overflow-hidden"
          >
            {inicial}
          </div>
          <span className="font-medium text-white text-sm">{nombre}</span>
        </div>
      </td>

      {/* Columna 2: Vencimiento */}
      <td className="px-6 py-4 whitespace-nowrap text-slate-300 text-xs font-mono">
        {socio.fecha_vencimiento || '—'}
      </td>

      {/* Columna 3: Badge Estado */}
      <td className="px-6 py-4 whitespace-nowrap text-center">
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold select-none ${
            esBaja
              ? 'bg-slate-800 text-slate-400 border border-slate-700'
              : esVigente
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}
        >
          {esBaja ? 'Baja' : esVigente ? 'Vigente' : 'Vencido'}
        </span>
      </td>

      {/* Columna 4: Botón Dar de Baja (Exclusivo de Admin) */}
      <td className="px-6 py-4 whitespace-nowrap text-center">
        {!esBaja && (
          <button
            type="button"
            onClick={() => onDarDeBaja(socio)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold transition-colors cursor-pointer select-none"
          >
            Dar de Baja
          </button>
        )}
      </td>
    </tr>
  );
}
