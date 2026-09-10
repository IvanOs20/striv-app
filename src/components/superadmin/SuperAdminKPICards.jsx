import { LayoutGrid, CheckCircle, Ban, AlertTriangle } from 'lucide-react';

/**
 * Cuadrícula de las 4 tarjetas KPI principales para el Super Administrador
 * @param {Object} props
 * @param {Object} props.metricas - Datos de métricas globales ({ total_gimnasios, activos, suspendidos, alertas_vencimiento })
 * @param {boolean} [props.isLoading] - Estado de carga inicial
 */
export default function SuperAdminKPICards({ metricas = {}, isLoading = false }) {
  const total = metricas.total_gimnasios ?? 0;
  const activos = metricas.activos ?? 0;
  const suspendidos = metricas.suspendidos ?? 0;
  const porVencer = Array.isArray(metricas.alertas_vencimiento)
    ? metricas.alertas_vencimiento.length
    : (metricas.por_vencer ?? 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
      {/* 1. Total Gimnasios */}
      <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-[#0066FF] to-[#00D2FF] text-white shadow-xl shadow-blue-500/10 flex flex-col justify-between min-h-[140px] transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
            TOTAL GIMNASIOS
          </span>
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
            <LayoutGrid className="w-4 h-4" />
          </div>
        </div>
        <div className="my-1">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isLoading ? '...' : total}
          </span>
        </div>
        <span className="text-xs text-white/85 font-medium">
          Registrados en la plataforma
        </span>
      </div>

      {/* 2. Activos al Día */}
      <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-[#10B981] to-[#059669] text-white shadow-xl shadow-emerald-500/10 flex flex-col justify-between min-h-[140px] transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
            ACTIVOS AL DÍA
          </span>
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
            <CheckCircle className="w-4 h-4" />
          </div>
        </div>
        <div className="my-1">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isLoading ? '...' : activos}
          </span>
        </div>
        <span className="text-xs text-white/85 font-medium">
          Con suscripción vigente
        </span>
      </div>

      {/* 3. Suspendidos */}
      <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-[#7C3AED] to-[#9333EA] text-white shadow-xl shadow-purple-500/10 flex flex-col justify-between min-h-[140px] transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
            SUSPENDIDOS
          </span>
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
            <Ban className="w-4 h-4" />
          </div>
        </div>
        <div className="my-1">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isLoading ? '...' : suspendidos}
          </span>
        </div>
        <span className="text-xs text-white/85 font-medium">
          Acceso bloqueado
        </span>
      </div>

      {/* 4. Por Vencer <= 5 Días */}
      <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-[#EA580C] to-[#F59E0B] text-white shadow-xl shadow-amber-500/10 flex flex-col justify-between min-h-[140px] transition-transform duration-200 hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
            POR VENCER ≤ 5 DÍAS
          </span>
          <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="my-1">
          <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {isLoading ? '...' : porVencer}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-white/85 font-medium">
            Cobranza prioritaria
          </span>
          <div className="bg-black/25 text-white text-[10px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 w-fit select-none">
            <span>▲</span>
            <span>Vencen en ≤ 5 días · Cobranza prioritaria</span>
          </div>
        </div>
      </div>
    </div>
  );
}
