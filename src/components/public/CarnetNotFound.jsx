import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export default function CarnetNotFound() {
  return (
    <div className="min-h-dvh bg-[#0B111E] text-white flex flex-col items-center justify-center p-6 text-center select-none animate-in fade-in duration-200">
      <div className="w-full max-w-sm flex flex-col items-center justify-center p-6 text-center bg-[#162032]/60 border border-[#24324D] rounded-3xl shadow-2xl">
        <div className="w-16 h-16 rounded-3xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mb-4 shadow-lg shadow-red-950/40">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-white mb-1.5">
          Credencial no encontrada
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed max-w-xs mb-6">
          El enlace o código QR no corresponde a ningún socio registrado, o el acceso ha sido revocado.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#162032] border border-[#24324D] text-slate-300 hover:text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ir al Inicio de Sesión</span>
        </Link>
      </div>
    </div>
  );
}
