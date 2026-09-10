import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

/**
 * Formatea fecha ISO o timestamp a formato "DD/MM/YYYY"
 */
function formatearFecha(fechaStr) {
  if (!fechaStr) return '—';
  try {
    const d = new Date(fechaStr);
    if (isNaN(d.getTime())) return String(fechaStr);
    const dia = String(d.getUTCDate()).padStart(2, '0');
    const mes = String(d.getUTCMonth() + 1).padStart(2, '0');
    const anio = d.getUTCFullYear();
    return `${dia}/${mes}/${anio}`;
  } catch {
    return String(fechaStr);
  }
}

/**
 * Badge de Estado de Membresía del Carnet Digital
 * Maneja los 3 estados del contrato:
 * 1. Activo / Vigente (Verde)
 * 2. Vencido (Rojo)
 * 3. Baja (Gris)
 *
 * @param {{
 *   socio?: {
 *     estado_socio?: string,
 *     estado?: string,
 *     esta_vigente?: boolean,
 *     vigente?: boolean,
 *     dias_restantes?: number,
 *     fecha_vencimiento?: string
 *   }
 * }} props
 */
export default function CarnetEstadoBadge({ socio = {} }) {
  const estado = socio.estado_socio || socio.estado || 'activo';
  const hoyStr = new Date().toISOString().split('T')[0];
  const esVigente = socio.esta_vigente !== undefined
    ? Boolean(socio.esta_vigente)
    : socio.vigente !== undefined
      ? Boolean(socio.vigente)
      : Boolean(socio.fecha_vencimiento && String(socio.fecha_vencimiento).split('T')[0] >= hoyStr);
  const diasRestantes = Math.max(0, Number(socio.dias_restantes || 0));
  const fechaVencimiento = formatearFecha(socio.fecha_vencimiento);

  // Caso 3: Cuenta dada de baja
  if (estado === 'baja') {
    return (
      <div className="w-full bg-[#1E293B]/60 border border-[#64748B]/40 rounded-2xl p-4 text-center animate-in fade-in duration-200">
        <div className="text-xs font-extrabold text-slate-400 tracking-wider flex items-center justify-center gap-1.5 uppercase">
          <XCircle className="w-4 h-4 text-slate-400" />
          <span>CUENTA DADA DE BAJA</span>
        </div>
      </div>
    );
  }

  // Caso 1: Membresía Activa / Vigente
  if (esVigente) {
    return (
      <div className="w-full bg-[#0A251D]/60 border border-[#10B981]/40 rounded-2xl p-4 text-center animate-in fade-in duration-200">
        <div className="text-xs font-extrabold text-[#10B981] tracking-wider flex items-center justify-center gap-1.5 mb-1 uppercase">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>MEMBRESÍA ACTIVA</span>
        </div>
        <p className="text-sm lg:text-base font-semibold text-emerald-200 mb-1">
          Te {diasRestantes === 1 ? 'queda' : 'quedan'}{' '}
          <span className="font-bold text-[#10B981]">{diasRestantes} {diasRestantes === 1 ? 'día' : 'días'}</span>{' '}
          de entrenamiento
        </p>
        <p className="text-xs font-mono text-emerald-400/80">
          Válido hasta: <span className="font-bold">{fechaVencimiento}</span>
        </p>
      </div>
    );
  }

  // Caso 2: Membresía Vencida
  return (
    <div className="w-full bg-[#2A1215]/60 border border-[#EF4444]/40 rounded-2xl p-4 text-center animate-in fade-in duration-200">
      <div className="text-xs font-extrabold text-[#EF4444] tracking-wider flex items-center justify-center gap-1.5 mb-1 uppercase">
        <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
        <span>MEMBRESÍA VENCIDA</span>
      </div>
      <p className="text-xs text-red-200/90 leading-relaxed font-medium">
        Renueva en recepción o adquiere un pase por día
      </p>
    </div>
  );
}
