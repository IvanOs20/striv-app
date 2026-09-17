import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Guardián de rutas protegidas por autenticación y control de roles
 * @param {Object} props
 * @param {string[]} [props.rolesPermitidos] - Roles con acceso permitido a la ruta
 * @param {React.ReactNode} [props.children] - Contenido hijo opcional
 */
export default function ProtectedRoute({ rolesPermitidos = [], children }) {
  const { isAuthenticated, rol, cargando } = useAuth();

  // 1. Mientras se resuelve la verificación inicial de sesión (arranque en frío / F5), mostrar pantalla de carga
  if (cargando) {
    return (
      <div className="min-h-screen bg-[#0B111E] flex flex-col items-center justify-center text-white select-none">
        <Loader2 className="w-10 h-10 text-[#00D2FF] animate-spin mb-4" />
        <p className="text-sm font-semibold tracking-wide text-slate-200">
          Verificando sesión segura...
        </p>
        <p className="text-xs text-slate-500 mt-1">Conectando con el servidor</p>
      </div>
    );
  }

  // 2. Si no está autenticado tras finalizar la verificación, redirigir a Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 3. Si se especificaron roles y el rol actual no está en la lista permitida
  if (rolesPermitidos.length > 0 && !rolesPermitidos.includes(rol)) {
    // Redirección hacia la ruta por defecto según su rol asignado
    switch (rol) {
      case 'superadmin':
        return <Navigate to="/superadmin" replace />;
      case 'admin':
        return <Navigate to="/admin" replace />;
      case 'recepcion':
        return <Navigate to="/recepcion" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // 4. Cumple todos los requisitos: renderizar Outlet o children
  return children ? children : <Outlet />;
}

