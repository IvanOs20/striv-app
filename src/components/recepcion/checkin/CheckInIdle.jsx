import { QrCode } from 'lucide-react';

/**
 * Pantalla en estado de espera para la terminal de Check-in
 */
export default function CheckInIdle() {
  return (
    <div className="h-full min-h-0 flex-1 border-2 border-dashed border-[#24324D] rounded-3xl flex flex-col items-center justify-center p-6 text-center select-none animate-in fade-in duration-150">
      <div className="w-14 h-14 rounded-2xl bg-[#162032] border border-[#24324D] flex items-center justify-center mb-3">
        <QrCode className="w-7 h-7 text-cyan-400" />
      </div>
      <h3 className="text-base font-bold text-white mb-1">Terminal lista</h3>
      <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
        Escanea el QR del carnet digital o busca por nombre / teléfono y pulsa ↵ Enter
      </p>
    </div>
  );
}
