import { useState } from 'react';
import { Calendar, RefreshCw, MoreVertical, Users } from 'lucide-react';
import MenuContextualGimnasio from './MenuContextualGimnasio';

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
 * Fila individual para la tabla de gimnasios
 */
export default function FilaGimnasio({
  gimnasio,
  onToggleEstado,
  onRenovar,
  onEditar,
  onReenviar,
  esUltimaFila = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const admin = gimnasio.usuarios?.[0] || {};
  const isActivo = gimnasio.estado_saas === 'activo';
  const diasRestantes = calcularDiasRestantes(gimnasio.fecha_corte);
  const fechaFormateada = formatearFecha(gimnasio.fecha_corte);

  // Determinar badge de fecha de corte
  const esVencido = diasRestantes !== null && diasRestantes < 0;
  const esAlertaVencimiento = diasRestantes !== null && diasRestantes >= 0 && diasRestantes <= 5;

  return (
    <tr className="border-b border-[#24324D]/60 hover:bg-[#152238]/60 transition-colors text-xs sm:text-sm">
      {/* 1. Nombre del Gimnasio con Avatar */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        <div className="flex items-center gap-3">
          {/* Avatar con iniciales */}
          <div
            translate="no"
            className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-md shadow-blue-500/10 notranslate overflow-hidden"
          >
            {gimnasio.nombre?.slice(0, 2).toUpperCase() || 'GM'}
          </div>

          {/* Nombre y Contador de Socios */}
          <div className="min-w-0">
            <span className="font-semibold text-white text-sm block truncate">
              {gimnasio.nombre}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium mt-0.5">
              <Users className="w-3 h-3 text-[#00D2FF] shrink-0" />
              <span>
                {gimnasio.total_socios ?? 0} {gimnasio.total_socios === 1 ? 'socio' : 'socios'}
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
        {gimnasio.telefono || '—'}
      </td>

      {/* 4. Fecha de Corte con Alerta Relativa */}
      <td className="px-4 py-3.5 whitespace-nowrap">
        {esVencido ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-medium text-xs whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{fechaFormateada} (vencido)</span>
          </span>
        ) : esAlertaVencimiento ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-medium text-xs whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{fechaFormateada} ({diasRestantes}d)</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0D1524] border border-[#24324D] text-slate-300 font-medium text-xs whitespace-nowrap">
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

      {/* 6. Acciones */}
      <td className="px-4 py-3.5 whitespace-nowrap text-right">
        <div className="flex items-center gap-2 relative">
          {/* Switch Toggle Activo / Suspendido */}
          <button
            type="button"
            role="switch"
            aria-checked={isActivo}
            title={isActivo ? 'Suspender gimnasio' : 'Activar gimnasio'}
            onClick={() => onToggleEstado(gimnasio)}
            className={`w-11 h-6 rounded-full transition-colors duration-200 ease-in-out p-0.5 relative cursor-pointer focus:outline-none ${
              isActivo ? 'bg-[#10B981]' : 'bg-[#1F2E47]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out ${
                isActivo ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>

          {/* Botón Renovar */}
          <button
            type="button"
            onClick={() => onRenovar(gimnasio)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D1524] hover:bg-[#131E31] border border-[#24324D] hover:border-[#0066FF]/50 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            <span>Renovar</span>
          </button>

          {/* Botón Menú Contextual (⋮) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Más acciones"
              className="w-8 h-8 rounded-lg bg-[#0D1524] hover:bg-[#131E31] border border-[#24324D] text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {menuOpen && (
              <MenuContextualGimnasio
                gimnasio={gimnasio}
                onClose={() => setMenuOpen(false)}
                onEditar={() => onEditar(gimnasio)}
                onReenviar={() => onReenviar(gimnasio)}
                esUltimaFila={esUltimaFila}
              />
            )}
          </div>
        </div>
      </td>
    </tr>
  );
}
