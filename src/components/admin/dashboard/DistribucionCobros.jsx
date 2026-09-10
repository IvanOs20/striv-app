/**
 * Formatea un valor numérico a moneda mexicana
 */
function formatCurrency(val = 0) {
  return `$${Number(val || 0).toLocaleString('es-MX')}`;
}

/**
 * Gráfico de distribución de cobros por método de pago y total del turno (100% data real)
 */
export default function DistribucionCobros({
  efectivo = 0,
  transferencia = 0,
  total = 0,
}) {
  const totalNum = Number(total) || 0;
  const efectivoNum = Number(efectivo) || 0;
  const transferenciaNum = Number(transferencia) || 0;

  const pctEfectivo = totalNum > 0 ? Math.round((efectivoNum / totalNum) * 100) : 0;
  const pctTransferencia = totalNum > 0 ? Math.round((transferenciaNum / totalNum) * 100) : 0;

  return (
    <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-5 sm:p-6 shadow-2xl">
      {/* Encabezado */}
      <h3 className="text-base font-bold text-white tracking-tight pb-3 mb-4 border-b border-[#24324D]/60">
        Distribución de Cobros
      </h3>

      <div className="space-y-4">
        {/* Barra 1: Efectivo */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Efectivo</span>
            <span className="text-[#10B981] font-bold font-mono">
              {formatCurrency(efectivoNum)} ({pctEfectivo}%)
            </span>
          </div>
          <div className="h-2 w-full bg-[#0D1524] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#10B981] rounded-full transition-all duration-500"
              style={{ width: `${pctEfectivo}%` }}
            />
          </div>
        </div>

        {/* Barra 2: Transferencia */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Transferencia</span>
            <span className="text-[#8B5CF6] font-bold font-mono">
              {formatCurrency(transferenciaNum)} ({pctTransferencia}%)
            </span>
          </div>
          <div className="h-2 w-full bg-[#0D1524] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#8B5CF6] rounded-full transition-all duration-500"
              style={{ width: `${pctTransferencia}%` }}
            />
          </div>
        </div>
      </div>

      {/* Total del Turno */}
      <div className="pt-4 mt-5 border-t border-[#24324D]/60 flex items-center justify-between">
        <span className="text-slate-400 text-xs font-medium">
          Total turno
        </span>
        <span className="text-xl font-extrabold text-white font-mono tracking-tight">
          {formatCurrency(totalNum)}
        </span>
      </div>
    </div>
  );
}
