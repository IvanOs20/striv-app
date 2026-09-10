import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

/**
 * Helper para formatear la fecha y hora dinámica del Topbar
 */
function formatearFechaHoraTopbar(fecha) {
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = meses[fecha.getMonth()];
  const anio = fecha.getFullYear();
  const horas = String(fecha.getHours()).padStart(2, '0');
  const minutos = String(fecha.getMinutes()).padStart(2, '0');
  return `${dia} ${mes} ${anio} • ${horas}:${minutos}`;
}

export default function AdminLayout() {
  const location = useLocation();
  const [fechaHora, setFechaHora] = useState(() => formatearFechaHoraTopbar(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setFechaHora(formatearFechaHoraTopbar(new Date()));
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Mapeo de títulos según ruta activa
  const titulosRutas = {
    '/admin/dashboard': 'Dashboard Gerencial',
    '/admin/planes': 'Planes de Membresía',
    '/admin/inventario': 'Inventario de Productos',
    '/admin/recepcionistas': 'Equipo de Recepción',
    '/admin/socios': 'Padrón de Socios',
    '/admin/cortes': 'Historial de Cortes',
  };

  const seccionActiva = titulosRutas[location.pathname] || 'Dashboard Gerencial';

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0B111E] text-white">
      {/* 1. Sidebar Fijo a la izquierda */}
      <AdminSidebar />

      {/* 2. Área Central con scroll interno independiente */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Topbar Superior Horizontal (64px) */}
        <header className="h-16 bg-[#0B111E] border-b border-[#24324D] shrink-0 px-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-1 h-5 bg-[#00D2FF] rounded-full shadow-[0_0_8px_#00D2FF]" />
            <span className="text-slate-200 font-semibold text-sm">
              {seccionActiva}
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[#10B981] text-xs font-semibold select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              <span>Turno Activo</span>
            </div>

            <span className="text-[#94A3B8] text-xs font-medium tracking-wide font-mono">
              {fechaHora}
            </span>
          </div>
        </header>

        {/* Contenedor con scroll vertical propio */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 bg-[#0B111E]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
