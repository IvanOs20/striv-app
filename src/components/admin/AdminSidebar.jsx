import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  CreditCard, 
  Package, 
  Users, 
  UserCheck, 
  Receipt, 
  LogOut 
} from 'lucide-react';

export default function AdminSidebar() {
  const { usuario, logout } = useAuth();

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard Gerencial', icon: LayoutDashboard },
    { to: '/admin/planes', label: 'Planes de Membresía', icon: CreditCard },
    { to: '/admin/inventario', label: 'Inventario de Productos', icon: Package },
    { to: '/admin/recepcionistas', label: 'Equipo de Recepción', icon: Users },
    { to: '/admin/socios', label: 'Padrón de Socios', icon: UserCheck },
    { to: '/admin/cortes', label: 'Historial de Cortes', icon: Receipt },
  ];

  // Extraer iniciales para el avatar
  const iniciales = usuario?.nombre
    ? usuario.nombre.trim().split(/\s+/).map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AD';

  return (
    <aside className="w-64 h-full flex flex-col justify-between shrink-0 bg-[#0B111E] border-r border-[#24324D] select-none">
      {/* SECCIÓN SUPERIOR: Marca + Menú de Navegación */}
      <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar px-4 py-6">
        {/* Header del Gimnasio */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <div
            translate="no"
            className="w-10 h-10 rounded-xl bg-[#00D2FF] text-black font-extrabold flex items-center justify-center text-lg shadow-lg shadow-cyan-500/20 shrink-0 notranslate overflow-hidden"
          >
            {usuario?.gimnasio_nombre ? usuario.gimnasio_nombre[0].toUpperCase() : 'W'}
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white tracking-wide uppercase truncate">
              {usuario?.gimnasio_nombre || 'WARRIOSR GYM'}
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 mt-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>SaaS Activo</span>
            </span>
          </div>
        </div>

        {/* Lista de Navegación */}
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#162032] text-cyan-400 border border-[#24324D] shadow-sm font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#162032]/50'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* SECCIÓN INFERIOR FIJA: Perfil del Dueño y Botón Cerrar Sesión */}
      <div className="p-4 border-t border-[#24324D] bg-[#0B111E] shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <div
            translate="no"
            className="w-10 h-10 rounded-full bg-[#0066FF] text-white font-bold flex items-center justify-center text-sm shadow-md shrink-0 notranslate overflow-hidden"
          >
            {iniciales}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">
              {usuario?.nombre || 'Jesús Oltehua'}
            </p>
            <p className="text-xs text-slate-400">Dueño</p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
