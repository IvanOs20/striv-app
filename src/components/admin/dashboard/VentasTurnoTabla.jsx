import { Receipt } from 'lucide-react';

/**
 * Formatea un valor numérico a moneda mexicana
 */
function formatCurrency(val = 0) {
  return `$${Number(val || 0).toLocaleString('es-MX')}`;
}

/**
 * Formatea la hora desde fecha ISO o string (ej. "08:14")
 */
function formatHora(fechaIso, fallbackHora) {
  if (fallbackHora) return fallbackHora;
  if (!fechaIso) return '--:--';
  try {
    const d = new Date(fechaIso);
    if (isNaN(d.getTime())) return '--:--';
    const horas = String(d.getHours()).padStart(2, '0');
    const minutos = String(d.getMinutes()).padStart(2, '0');
    return `${horas}:${minutos}`;
  } catch {
    return '--:--';
  }
}

/**
 * Tabla de ventas del turno actual en curso (datos 100% reales)
 */
export default function VentasTurnoTabla({ ventas = [] }) {
  const listaVentas = Array.isArray(ventas) ? ventas : [];

  return (
    <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col h-full">
      {/* Encabezado */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#24324D]/60">
        <h3 className="text-base font-bold text-white tracking-tight">
          Ventas del Turno Actual
        </h3>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[#10B981] text-xs font-semibold select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
          <span>En curso</span>
        </span>
      </div>

      {/* Contenedor de la Tabla */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#24324D]/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-3">CONCEPTO</th>
              <th className="py-3 px-3 text-center">MÉTODO</th>
              <th className="py-3 px-3 text-center">HORA</th>
              <th className="py-3 px-3 text-right">MONTO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#24324D]/40">
            {listaVentas.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-12 text-center text-slate-400">
                  <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-500 opacity-60" />
                  <p className="text-sm font-medium text-slate-300">
                    No hay cobros en el turno actual
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Las membresías y ventas de mostrador aparecerán aquí en vivo.
                  </p>
                </td>
              </tr>
            ) : (
              listaVentas.map((venta) => {
                const metodo = (venta.metodo_pago || venta.metodo || 'efectivo').toLowerCase();
                const esEfectivo = metodo === 'efectivo';
                const horaStr = formatHora(venta.creado_en, venta.hora);

                return (
                  <tr key={venta.id} className="hover:bg-[#1A263B]/40 transition-colors">
                    {/* Concepto */}
                    <td className="py-3.5 px-3 text-sm font-medium text-slate-200">
                      {venta.concepto || 'Venta general'}
                    </td>

                    {/* Método de Pago */}
                    <td className="py-3.5 px-3 text-center">
                      {esEfectivo ? (
                        <span className="inline-block px-3 py-0.5 rounded-full bg-[#0D2428] border border-[#10B981]/30 text-[#10B981] text-xs font-semibold select-none capitalize">
                          Efectivo
                        </span>
                      ) : (
                        <span className="inline-block px-3 py-0.5 rounded-full bg-[#1C1635] border border-[#8B5CF6]/30 text-[#8B5CF6] text-xs font-semibold select-none capitalize">
                          {metodo}
                        </span>
                      )}
                    </td>

                    {/* Hora */}
                    <td className="py-3.5 px-3 text-center text-xs font-mono text-slate-400">
                      {horaStr}
                    </td>

                    {/* Monto */}
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-sm text-white">
                      {formatCurrency(venta.monto)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
