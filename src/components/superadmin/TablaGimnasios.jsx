import { useState, useEffect } from 'react';
import { Search, Dumbbell, RotateCcw, MoreVertical, Pencil, Mail, Calendar, Users } from 'lucide-react';

/**
 * Genera iniciales de 2 letras a partir del nombre del gimnasio
 */
function getInitials(nombre = '') {
  if (!nombre) return 'GY';
  const parts = nombre.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return nombre.slice(0, 2).toUpperCase();
}

/**
 * Formatea una fecha YYYY-MM-DD a DD/MM/AAAA
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return 'Sin fecha';
  try {
    const [year, month, day] = fechaStr.split('T')[0].split('-');
    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }
    const d = new Date(fechaStr);
    return isNaN(d.getTime()) ? fechaStr : d.toLocaleDateString('es-MX');
  } catch {
    return fechaStr;
  }
}

/**
 * Calcula la diferencia en días entre la fecha de corte y hoy
 */
function calcularDiasRestantes(fechaStr) {
  if (!fechaStr) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const partes = fechaStr.split('T')[0].split('-');
  const fechaCorte = new Date(partes[0], partes[1] - 1, partes[2]);
  fechaCorte.setHours(0, 0, 0, 0);

  const diffTime = fechaCorte - hoy;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Tabla interactiva de gestión global de gimnasios con buscador, tabs y menú dropup inteligente
 */
export default function TablaGimnasios({
  gimnasios = [],
  isLoading = false,
  busqueda = '',
  onBusquedaChange,
  filtroEstado = 'todos',
  onFiltroEstadoChange,
  onToggleEstado,
  onRenovar,
  onAbrirRenovar,
  onEditar,
  onEditarGimnasio,
  onReenviar,
  onReenviarInvitacion,
}) {
  const [menuAbiertoId, setMenuAbiertoId] = useState(null);

  const handleRenovar = onAbrirRenovar || onRenovar;
  const handleEditar = onEditarGimnasio || onEditar;
  const handleReenviar = onReenviarInvitacion || onReenviar;

  const tabs = [
    { key: 'todos', label: 'Todos' },
    { key: 'activo', label: 'Activos' },
    { key: 'suspendido', label: 'Suspendidos' },
  ];

  // Cierre del menú al cliquear fuera
  useEffect(() => {
    const handleClickAfuera = () => setMenuAbiertoId(null);
    if (menuAbiertoId) {
      window.addEventListener('click', handleClickAfuera);
    }
    return () => {
      window.removeEventListener('click', handleClickAfuera);
    };
  }, [menuAbiertoId]);

  return (
    <div className="space-y-4 flex-1 min-h-0 flex flex-col select-none">
      {/* Barra de herramientas superior (Buscador, Tabs y Contador) */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shrink-0">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Buscador */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => onBusquedaChange?.(e.target.value)}
              placeholder="Buscar por nombre o teléfono..."
              className="w-full bg-[#162032] border border-[#24324D] rounded-xl py-2 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#0066FF] focus:ring-1 focus:ring-[#0066FF] transition-all"
            />
          </div>

          {/* Segmented Tabs de Estado */}
          <div className="bg-[#0D1524] border border-[#24324D] rounded-xl p-1 flex items-center gap-1 self-start sm:self-auto">
            {tabs.map((tab) => {
              const active = filtroEstado === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onFiltroEstadoChange?.(tab.key)}
                  className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                    active
                      ? 'bg-[#162032] text-white border border-[#24324D] shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contador de resultados */}
        <div className="text-xs text-slate-500 font-medium self-end md:self-auto">
          {gimnasios.length} {gimnasios.length === 1 ? 'resultado' : 'resultados'}
        </div>
      </div>

      {/* Contenedor de la Tabla con Scroll Moderno y Cabecera Fija */}
      <div className="bg-[#162032]/40 border border-[#24324D] rounded-3xl overflow-hidden flex flex-col flex-1 min-h-0 shadow-2xl">
        {/* Contenedor scrolleable sin desbordamiento horizontal */}
        <div className="overflow-y-auto overflow-x-hidden flex-1 min-h-0 max-h-[500px] xl:max-h-[560px] custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#162032] z-10 border-b border-[#24324D] shadow-sm">
              <tr className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <th className="px-4 py-3.5">Nombre del Gimnasio</th>
                <th className="px-4 py-3.5">Dueño / Administrador</th>
                <th className="px-4 py-3.5">Teléfono</th>
                <th className="px-4 py-3.5">Fecha de Corte</th>
                <th className="px-4 py-3.5 text-center">Estado</th>
                <th className="px-4 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24324D]/40 text-sm">
              {isLoading ? (
                // Skeletons de carga oscuros
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="border-b border-[#24324D]/40 animate-pulse">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#0D1524]" />
                        <div className="h-4 w-32 bg-[#0D1524] rounded-md" />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-4 w-28 bg-[#0D1524] rounded-md mb-1.5" />
                      <div className="h-3 w-36 bg-[#0D1524]/60 rounded-md" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-4 w-24 bg-[#0D1524] rounded-md" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-6 w-28 bg-[#0D1524] rounded-lg" />
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="h-6 w-20 bg-[#0D1524] rounded-full mx-auto" />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-11 h-6 bg-[#0D1524] rounded-full" />
                        <div className="w-20 h-7 bg-[#0D1524] rounded-lg" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : gimnasios.length === 0 ? (
                // Estado vacío
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-2xl bg-[#0D1524] border border-[#24324D] flex items-center justify-center text-slate-500 mb-3">
                        <Dumbbell className="w-6 h-6" />
                      </div>
                      <span className="font-semibold text-white text-sm mb-1">
                        No se encontraron gimnasios
                      </span>
                      <p className="text-xs text-slate-400 text-center">
                        No hay registros que coincidan con los filtros aplicados o la búsqueda realizada.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                gimnasios.map((gym, index) => {
                  const esUltimaFila = index >= gimnasios.length - 2 && gimnasios.length > 2;
                  const menuAbierto = menuAbiertoId === gym.id;
                  const admin = gym.usuarios?.[0] || {};
                  const isActivo = gym.estado_saas === 'activo';
                  const diasRestantes = calcularDiasRestantes(gym.fecha_corte);
                  const fechaFormateada = formatearFecha(gym.fecha_corte);
                  const esVencido = diasRestantes !== null && diasRestantes < 0;
                  const esAlertaVencimiento = diasRestantes !== null && diasRestantes >= 0 && diasRestantes <= 5;

                  return (
                    <tr
                      key={gym.id}
                      className="hover:bg-[#162032]/60 transition-colors border-b border-[#24324D]/40"
                    >
                      {/* 1. Nombre del Gimnasio */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {/* Avatar con iniciales */}
                          <div
                            translate="no"
                            className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-md shadow-blue-500/10 notranslate overflow-hidden"
                          >
                            {gym.nombre?.slice(0, 2).toUpperCase() || 'GM'}
                          </div>

                          {/* Nombre y Contador de Socios */}
                          <div className="min-w-0">
                            <span className="font-semibold text-white text-sm block truncate">
                              {gym.nombre}
                            </span>
                            <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium mt-0.5">
                              <Users className="w-3 h-3 text-[#00D2FF] shrink-0" />
                              <span>
                                {gym.total_socios ?? 0} {gym.total_socios === 1 ? 'socio' : 'socios'}
                              </span>
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 2. Dueño / Administrador */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex flex-col text-left">
                          <span className="font-semibold text-white text-sm">
                            {admin.nombre || 'Administrador'}
                          </span>
                          <span className="text-xs text-slate-400 truncate max-w-[170px]">
                            {admin.email || 'Sin correo asignado'}
                          </span>
                        </div>
                      </td>

                      {/* 3. Teléfono */}
                      <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs text-slate-300">
                        {gym.telefono || '—'}
                      </td>

                      {/* 4. Fecha de Corte */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {esVencido ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-medium text-xs">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>{fechaFormateada} (vencido)</span>
                          </span>
                        ) : esAlertaVencimiento ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-medium text-xs">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>{fechaFormateada} ({diasRestantes}d)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D1524] border border-[#24324D] text-slate-300 font-medium text-xs">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{fechaFormateada}</span>
                          </span>
                        )}
                      </td>

                      {/* 5. Estado */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-center">
                        {isActivo ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold select-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Activo</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold select-none">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                            <span>Suspendido</span>
                          </span>
                        )}
                      </td>

                      {/* 6. Celda de Acciones */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-right relative">
                        <div className="flex items-center justify-end gap-2.5">
                          {/* Switch Toggle (Kill Switch) */}
                          <button
                            type="button"
                            onClick={() => onToggleEstado?.(gym)}
                            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                              gym.estado_saas === 'activo' ? 'bg-emerald-500' : 'bg-slate-700'
                            }`}
                          >
                            <div
                              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                                gym.estado_saas === 'activo' ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>

                          {/* Botón Renovar */}
                          <button
                            type="button"
                            onClick={() => handleRenovar?.(gym)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#24324D] bg-[#0B111E] hover:border-cyan-400 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Renovar</span>
                          </button>

                          {/* Botón 3 Puntos con Dropdown/Dropup Inteligente */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMenuAbiertoId(menuAbierto ? null : gym.id);
                              }}
                              className="p-1.5 rounded-xl border border-[#24324D] bg-[#0B111E] hover:bg-[#162032] text-slate-400 hover:text-white transition-colors cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {/* Menú Flotante: Si es de las últimas filas abre hacia ARRIBA (bottom-full), si no hacia ABAJO (top-full) */}
                            {menuAbierto && (
                              <div
                                className={`absolute right-0 w-48 bg-[#162032] border border-[#24324D] rounded-2xl p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 ${
                                  esUltimaFila ? 'bottom-full mb-2' : 'top-full mt-2'
                                }`}
                              >
                                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-[#24324D]/60 mb-1 truncate text-left">
                                  {gym.nombre}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setMenuAbiertoId(null);
                                    handleEditar?.(gym);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-[#0B111E] rounded-xl transition-colors text-left cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-cyan-400" />
                                  <span>Editar datos</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setMenuAbiertoId(null);
                                    handleReenviar?.(gym);
                                  }}
                                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-[#0B111E] rounded-xl transition-colors text-left cursor-pointer"
                                >
                                  <Mail className="w-3.5 h-3.5 text-purple-400" />
                                  <span>Reenviar invitación</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
