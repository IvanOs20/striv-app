import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import ActivateAccount from './pages/ActivateAccount';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import SuscripcionVencida from './pages/SuscripcionVencida';
import ProtectedRoute from './components/common/ProtectedRoute';

// Módulo SuperAdmin
import SuperAdminDashboard from './pages/dashboards/SuperAdminDashboard';

// Módulo Administrador de Gimnasio
import AdminLayout from './layouts/AdminLayout';
import DashboardGerencial from './pages/admin/DashboardGerencial';
import Planes from './pages/admin/Planes';
import Inventario from './pages/admin/Inventario';
import Recepcionistas from './pages/admin/Recepcionistas';
import Socios from './pages/admin/Socios';
import CortesCaja from './pages/admin/CortesCaja';

// Módulo Recepción / Terminal POS
import MostradorPOS from './pages/recepcion/MostradorPOS';

// Módulo Público (Carnet Digital del Socio)
import CarnetDigital from './pages/public/CarnetDigital';

export default function App() {
  return (
    <>
      <Toaster richColors position="top-right" theme="dark" closeButton />
      <Routes>
        {/* Redirección predeterminada hacia el inicio de sesión */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Vistas Públicas del Módulo de Autenticación */}
        <Route path="/login" element={<Login />} />
        <Route path="/activar-cuenta" element={<ActivateAccount />} />
        <Route path="/olvido-password" element={<ForgotPassword />} />
        <Route path="/restablecer-password" element={<ResetPassword />} />
        <Route path="/suscripcion-vencida" element={<SuscripcionVencida />} />

        {/* Vista Pública: Carnet Digital del Socio (Sin Autenticación) */}
        <Route path="/socio/:token_qr" element={<CarnetDigital />} />

        {/* Cascarón Protegido SuperAdmin */}
        <Route element={<ProtectedRoute rolesPermitidos={['superadmin']} />}>
          <Route path="/superadmin/*" element={<SuperAdminDashboard />} />
        </Route>

        {/* Cascarón Protegido Administrador de Gimnasio con AdminLayout */}
        <Route element={<ProtectedRoute rolesPermitidos={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardGerencial />} />
            <Route path="planes" element={<Planes />} />
            <Route path="inventario" element={<Inventario />} />
            <Route path="recepcionistas" element={<Recepcionistas />} />
            <Route path="socios" element={<Socios />} />
            <Route path="cortes" element={<CortesCaja />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>

        {/* Cascarón Protegido Recepción / Terminal POS */}
        <Route element={<ProtectedRoute rolesPermitidos={['recepcion', 'admin']} />}>
          <Route path="/recepcion" element={<MostradorPOS />} />
          <Route path="/recepcion/*" element={<MostradorPOS />} />
        </Route>

        {/* Captura de rutas no reconocidas */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}
