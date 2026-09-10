import { useAuth } from '../../context/AuthContext';
import { QrCode, LogOut, Building2, User } from 'lucide-react';
import StryvBrandBadge from '../../components/auth/StryvBrandBadge';

export default function RecepcionDashboard() {
  const { usuario, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#0B111E] text-white p-6 sm:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#24324D]">
          <div className="flex items-center gap-3">
            <StryvBrandBadge />
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              Recepción y Ventas
            </span>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#162032] border border-[#24324D] text-slate-300 hover:text-white hover:bg-red-500/10 hover:border-red-500/30 text-sm font-medium transition-all cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            <span>Cerrar Sesión</span>
          </button>
        </header>

        <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Módulo Operativo de Recepción</h2>
              <p className="text-xs text-slate-400">Registro de accesos, ventas directas y cobro de membresías</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <div className="bg-[#0D1524] border border-[#24324D] rounded-xl p-4 flex items-center gap-3">
              <User className="w-5 h-5 text-[#00D2FF]" />
              <div>
                <span className="text-xs text-slate-400 block">Recepcionista de Turno</span>
                <span className="text-sm font-semibold text-white">{usuario?.nombre || usuario?.email || 'Recepcionista'}</span>
              </div>
            </div>
            <div className="bg-[#0D1524] border border-[#24324D] rounded-xl p-4 flex items-center gap-3">
              <Building2 className="w-5 h-5 text-[#00D2FF]" />
              <div>
                <span className="text-xs text-slate-400 block">Sucursal</span>
                <span className="text-sm font-semibold text-emerald-400">{usuario?.gimnasio_nombre || `Gimnasio #${usuario?.gimnasio_id || '1'}`}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
