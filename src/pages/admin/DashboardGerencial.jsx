import { useState, useEffect } from 'react';
import adminService, { EMPTY_DASHBOARD_DATA } from '../../api/admin.api';
import DashboardKPICards from '../../components/admin/dashboard/DashboardKPICards';
import VentasTurnoTabla from '../../components/admin/dashboard/VentasTurnoTabla';
import DistribucionCobros from '../../components/admin/dashboard/DistribucionCobros';
import AlertasStockCritico from '../../components/admin/dashboard/AlertasStockCritico';

/**
 * Obtiene el subtítulo con la fecha actual formateada en español y turno activo
 * Ej: "Martes, 1 de Septiembre 2026 • Turno matutino activo"
 */
function getFechaSubtitulo() {
  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];
  const ahora = new Date();
  const diaSemana = dias[ahora.getDay()];
  const dia = ahora.getDate();
  const mes = meses[ahora.getMonth()];
  const anio = ahora.getFullYear();

  // Determinar turno aproximado según la hora
  const hora = ahora.getHours();
  const turnoDesc = hora < 15 ? 'Turno matutino activo' : 'Turno vespertino activo';

  return `${diaSemana}, ${dia} de ${mes} ${anio} • ${turnoDesc}`;
}

export default function DashboardGerencial() {
  // Inicialización limpia con esquema por defecto sin datos quemados
  const [dashboardData, setDashboardData] = useState(EMPTY_DASHBOARD_DATA);
  const [, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function cargarDatos() {
      try {
        const res = await adminService.getDashboard();
        if (!ignore && res) {
          setDashboardData(res);
        }
      } catch (err) {
        console.error('Error al cargar datos del dashboard gerencial:', err);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    cargarDatos();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Encabezado del Dashboard */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-[26px] font-extrabold text-white tracking-tight mb-1">
          Dashboard Gerencial
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          {getFechaSubtitulo()}
        </p>
      </div>

      {/* 1. Fila Superior de 4 Tarjetas KPI */}
      <DashboardKPICards datos={dashboardData} />

      {/* 2. Distribución de 2 Columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lado Izquierdo (~65% / 8 cols): Tabla de Ventas del Turno */}
        <div className="lg:col-span-8">
          <VentasTurnoTabla ventas={dashboardData.ventas_turno} />
        </div>

        {/* Lado Derecho (~35% / 4 cols): Distribución de Cobros y Alertas */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <DistribucionCobros
            efectivo={dashboardData.turno_actual?.total_efectivo}
            transferencia={dashboardData.turno_actual?.total_transferencia}
            total={dashboardData.turno_actual?.total_general}
          />
          <AlertasStockCritico
            productos={dashboardData.inventario?.productos_bajo_stock}
          />
        </div>
      </div>
    </div>
  );
}
