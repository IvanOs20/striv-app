import { DollarSign, Users, AlertTriangle, FileText } from 'lucide-react';

/**
 * Formatea un valor numérico a moneda mexicana
 */
function formatCurrency(val = 0) {
  return `$${Number(val || 0).toLocaleString('es-MX')}`;
}

/**
 * Formatea una fecha ISO a formato legible (ej. "31 AGO 21:00 hrs")
 */
function formatFechaCorte(fechaIso) {
  if (!fechaIso) return 'Sin fecha';
  try {
    const d = new Date(fechaIso);
    if (isNaN(d.getTime())) return String(fechaIso);
    const dia = String(d.getDate()).padStart(2, '0');
    const meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    const mes = meses[d.getMonth()];
    const anio = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const minutos = String(d.getMinutes()).padStart(2, '0');
    return `${dia} ${mes} ${anio} • ${horas}:${minutos} hrs`;
  } catch {
    return String(fechaIso);
  }
}

/**
 * Fila superior de 4 tarjetas KPI para el Dashboard Gerencial (100% data real)
 */
export default function DashboardKPICards({ datos }) {
  const turno = datos?.turno_actual || {};
  const socios = datos?.socios || {};
  const inventario = datos?.inventario || {};
  const ultimosCortes = Array.isArray(datos?.ultimos_cortes) ? datos.ultimos_cortes : [];

  // Card 1
  const totalCaja = Number(turno.total_general) || 0;
  const efectivo = Number(turno.total_efectivo) || 0;
  const transferencia = Number(turno.total_transferencia) || 0;

  // Card 2
  const totalSocios = Number(socios.total_activos) || 0;
  const sociosVigentes = Number(socios.vigentes) || 0;
  const sociosVencidos = Number(socios.vencidos) || 0;

  // Card 3
  const productosBajoStock = Array.isArray(inventario.productos_bajo_stock)
    ? inventario.productos_bajo_stock
    : [];
  const cantidadCritica = productosBajoStock.length;
  const nombresCriticos = cantidadCritica > 0
    ? productosBajoStock.map((p) => p.nombre).join(' · ')
    : '';

  // Card 4
  const tieneCortes = ultimosCortes.length > 0;
  const ultimoCorte = tieneCortes ? ultimosCortes[0] : null;
  const totalUltimoCorte = ultimoCorte
    ? Number(ultimoCorte.total_general ?? ultimoCorte.total_calculado ?? 0)
    : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mb-8">
      {/* CARD 1: Turno Actual en Caja */}
      <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            TURNO ACTUAL EN CAJA
          </span>
          <div className="w-8 h-8 rounded-full bg-[#0D1C2E] border border-[#00D2FF]/30 flex items-center justify-center text-[#00D2FF] shadow-[0_0_10px_rgba(0,210,255,0.2)]">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>

        <div className="my-2">
          <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
            {formatCurrency(totalCaja)}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold pt-1 border-t border-[#24324D]/40">
          <span className="text-[#10B981]">
            EFECTIVO: {formatCurrency(efectivo)}
          </span>
          <span className="text-[#8B5CF6]">
            TRANSFERENCIA: {formatCurrency(transferencia)}
          </span>
        </div>
      </div>

      {/* CARD 2: Socios Totales */}
      <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            SOCIOS TOTALES
          </span>
          <div className="w-8 h-8 rounded-full bg-[#1A1830] border border-[#8B5CF6]/30 flex items-center justify-center text-[#8B5CF6]">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="my-2">
          <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
            {totalSocios}
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold pt-1 border-t border-[#24324D]/40">
          <span className="text-[#10B981]">
            VIGENTES: {sociosVigentes}
          </span>
          <span className="text-[#F59E0B]">
            VENCIDOS: {sociosVencidos}
          </span>
        </div>
      </div>

      {/* CARD 3: Stock Crítico */}
      <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            STOCK CRÍTICO
          </span>
          <div className="w-8 h-8 rounded-full bg-[#291E13] border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>

        <div className="my-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {cantidadCritica} {cantidadCritica === 1 ? 'Producto' : 'Productos'}
          </span>
        </div>

        <div className="text-xs font-medium truncate pt-1 border-t border-[#24324D]/40">
          {cantidadCritica > 0 ? (
            <span className="text-[#F59E0B]">
              CON ≤ 5 UNIDADES: <span className="text-white/80">{nombresCriticos}</span>
            </span>
          ) : (
            <span className="text-[#10B981]">
              Inventario al corriente
            </span>
          )}
        </div>
      </div>

      {/* CARD 4: Último Corte Realizado */}
      <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 shadow-xl flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            ÚLTIMO CORTE REALIZADO
          </span>
          <div className="w-8 h-8 rounded-full bg-[#141C28] border border-slate-600/30 flex items-center justify-center text-slate-400">
            <FileText className="w-4 h-4" />
          </div>
        </div>

        <div className="my-2">
          <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">
            {formatCurrency(totalUltimoCorte)}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-[#24324D]/40">
          {tieneCortes ? (
            <>
              <span className="text-slate-400 font-medium truncate max-w-[140px]">
                {formatFechaCorte(ultimoCorte.creado_en)}
              </span>
              <span className="bg-[#0D1524] border border-[#24324D] text-slate-300 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                {ultimoCorte.estado ? ultimoCorte.estado.toUpperCase() : 'Cerrado'}
              </span>
            </>
          ) : (
            <>
              <span className="text-slate-400 font-medium">
                Sin cortes registrados
              </span>
              <span className="bg-[#0D1524] border border-[#24324D] text-[#00D2FF] text-[10px] font-semibold px-2 py-0.5 rounded-md">
                Primer periodo
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
