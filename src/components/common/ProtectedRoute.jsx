import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Guardián de rutas protegidas por autenticación y control de roles
 * @param {Object} props
 * @param {string[]} [props.rolesPermitidos] - Roles con acceso permitido a la ruta
 * @param {React.ReactNode} [props.children] - Contenido hijo opcional
 */
export default function ProtectedRoute({ rolesPermitidos = [], children }) {
  const { isAuthenticated, rol } = useAuth();

  // 1. Si no está autenticado, redirigir a Login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si se especificaron roles y el rol actual no está en la lista permitida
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

  // 3. Cumple todos los requisitos: renderizar Outlet o children
  return children ? children : <Outlet />;
}
