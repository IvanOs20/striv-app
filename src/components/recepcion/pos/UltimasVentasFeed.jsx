import { ShoppingBag, Receipt, Droplet, UserCheck, RefreshCw } from 'lucide-react';

/**
 * Retorna un icono descriptivo para el tipo de venta
 */
function getIconoVenta(concepto = '') {
  const c = concepto.toLowerCase();
  if (c.includes('renovación') || c.includes('renovacion')) {
    return <RefreshCw className="w-3.5 h-3.5 text-purple-400" />;
  }
  if (c.includes('inscripción') || c.includes('nuevo socio') || c.includes('mensualidad') || c.includes('plan')) {
    return <UserCheck className="w-3.5 h-3.5 text-cyan-400" />;
  }
  if (c.includes('agua') || c.includes('bebida')) {
    return <Droplet className="w-3.5 h-3.5 text-cyan-400" />;
  }
  if (c.includes('visita') || c.includes('pase')) {
    return <Receipt className="w-3.5 h-3.5 text-emerald-400" />;
  }
  return <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />;
}

/**
 * Feed de Últimas Ventas del Turno con altura controlada y scroll interno
 *
 * @param {{
 *   ventas: Array<object>
 * }} props
 */
export default function UltimasVentasFeed({ ventas = [] }) {
  const listaVentas = Array.isArray(ventas) ? ventas : [];

  return (
    <div className="flex flex-col h-full min-h-0 select-none">
      {/* Encabezado */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#24324D]/40 shrink-0">
        <h4 className="text-xs font-semibold text-slate-300">Últimas Ventas del Turno</h4>
        <span className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          En vivo
        </span>
      </div>

      {/* Lista scrolleable estilizada */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1.5 custom-scrollbar">
        {listaVentas.length === 0 ? (
          <div className="h-full min-h-[80px] flex items-center justify-center text-xs text-slate-500">
            Sin ventas registradas en este turno
          </div>
        ) : (
          listaVentas.map((v, index) => {
            const concepto =
              v.concepto ||
              v.descripcion ||
              v.producto_nombre ||
              v.plan_nombre ||
              'Venta de mostrador';
            const monto = Number(v.monto ?? v.total ?? 0).toLocaleString('es-MX');
            const metodo = String(v.metodo_pago || v.metodo || 'efectivo').toLowerCase();
            const esEfectivo = metodo === 'efectivo';
            const horaStr = v.creado_en || v.fecha
              ? new Date(v.creado_en || v.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '';
            const icono = getIconoVenta(concepto);

            return (
              <div
                key={v.id || `feed-venta-${index}`}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B111E]/60 border border-[#24324D]/60 text-xs hover:border-[#24324D] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-[#162032] border border-[#24324D] flex items-center justify-center shrink-0">
                    {icono}
                  </div>
                  <div className="truncate">
                    <p className="font-medium text-white truncate">{concepto}</p>
                    <p className="text-[11px] text-slate-400 font-mono">${monto} MXN</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                      esEfectivo
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                    }`}
                  >
                    {esEfectivo ? 'Efectivo' : 'Transf.'}
                  </span>
                  {horaStr && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      {horaStr}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
