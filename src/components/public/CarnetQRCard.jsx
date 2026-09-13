import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import CarnetEstadoBadge from './CarnetEstadoBadge';

/**
 * Tarjeta Central del Carnet Digital con Avatar, QR SVG y Estado Dinámico
 *
 * @param {{
 *   socio?: {
 *     nombre?: string,
 *     token_qr?: string,
 *     estado_socio?: string,
 *     estado?: string,
 *     esta_vigente?: boolean,
 *     vigente?: boolean,
 *     dias_restantes?: number,
 *     fecha_vencimiento?: string
 *   }
 * }} props
 */
export default function CarnetQRCard({ socio = {} }) {
  const nombre = socio.nombre || 'Socio';
  const tokenQr = socio.token_qr || '';
  const estado = socio.estado_socio || socio.estado || 'activo';
  const hoyStr = new Date().toISOString().split('T')[0];
  const estaVigente = socio.esta_vigente !== undefined
    ? Boolean(socio.esta_vigente)
    : socio.vigente !== undefined
      ? Boolean(socio.vigente)
      : Boolean(socio.fecha_vencimiento && String(socio.fecha_vencimiento).split('T')[0] >= hoyStr);

  // Iniciales del socio (hasta 2 letras)
  const iniciales = nombre
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || 'SO';

  // Folio formateado
  const folio = tokenQr ? `#ID-${tokenQr.slice(0, 8).toUpperCase()}` : '#ID-SOCIO';

  // Configuración de colores según estado
  let borderTopClass = 'border-t-2 border-t-[#10B981]';
  let avatarBorderClass = 'border-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.3)]';

  if (estado === 'baja') {
    borderTopClass = 'border-t-2 border-t-[#64748B]';
    avatarBorderClass = 'border-[#64748B] shadow-[0_0_12px_rgba(100,116,139,0.3)]';
  } else if (!estaVigente) {
    borderTopClass = 'border-t-2 border-t-[#EF4444]';
    avatarBorderClass = 'border-[#EF4444] shadow-[0_0_12px_rgba(239,68,68,0.3)]';
  }

  return (
    <div className={`w-full bg-[#162032] border border-[#24324D] rounded-3xl p-6 flex flex-col items-center shadow-2xl relative overflow-hidden select-none ${borderTopClass}`}>
      {/* 1. Avatar del Socio */}
      <div
        translate="no"
        className={`w-16 h-16 rounded-full bg-[#0F172A] border-2 flex items-center justify-center text-white font-bold text-lg mb-3 shadow-inner notranslate overflow-hidden ${avatarBorderClass}`}
      >
        {iniciales}
      </div>

      {/* 2. Identidad del Socio */}
      <h2 className="text-xl font-bold text-white text-center leading-tight mb-1">
        {nombre}
      </h2>
      <p className="text-xs font-mono text-slate-400 tracking-wider mb-5">
        {folio}
      </p>

      {/* 3. Contenedor del Código QR */}
      <div className="bg-white p-4 rounded-2xl shadow-xl shadow-black/40 mb-3 flex items-center justify-center">
        {tokenQr ? (
          <QRCodeSVG
            value={tokenQr}
            size={200}
            level="H"
            includeMargin={false}
            className="w-[180px] h-[180px] sm:w-[200px] sm:h-[200px]"
          />
        ) : (
          <div className="w-[180px] h-[180px] sm:w-[200px] sm:h-[200px] bg-slate-100 flex items-center justify-center text-slate-400 text-xs font-mono">
            Sin código QR
          </div>
        )}
      </div>

      {/* 4. Texto Guía */}
      <p className="text-xs text-slate-400 text-center font-medium mb-5">
        Muestra este código en recepción al ingresar
      </p>

      {/* 5. Badge de Estado de Membresía */}
      <CarnetEstadoBadge socio={socio} />
    </div>
  );
}
