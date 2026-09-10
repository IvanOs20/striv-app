import api from './axios';

/**
 * Servicio centralizado para las operaciones del módulo Super Administrador
 */
export const superAdminService = {
  /**
   * Obtiene métricas globales de la plataforma SaaS (totales, activos, suspendidos, alertas)
   * GET /api/superadmin/dashboard
   */
  getDashboard: async () => {
    const response = await api.get('/superadmin/dashboard');
    return response.data;
  },

  /**
   * Lista los gimnasios registrados con filtros opcionales de estado y búsqueda
   * GET /api/superadmin/gimnasios?estado=activo|suspendido&q=...
   */
  getGimnasios: async (params = {}) => {
    const response = await api.get('/superadmin/gimnasios', { params });
    return response.data;
  },

  /**
   * Da de alta un nuevo gimnasio y genera la invitación para el administrador
   * POST /api/superadmin/gimnasios
   */
  crearGimnasio: async (data) => {
    const response = await api.post('/superadmin/gimnasios', data);
    return response.data;
  },

  /**
   * Modifica el estado SaaS de un gimnasio ('activo' o 'suspendido')
   * PATCH /api/superadmin/gimnasios/:id/estado
   */
  cambiarEstado: async (id, estado_saas) => {
    const response = await api.patch(`/superadmin/gimnasios/${id}/estado`, { estado_saas });
    return response.data;
  },

  /**
   * Renueva o extiende la suscripción SaaS sumando días al corte
   * POST /api/superadmin/gimnasios/:id/renovar
   */
  renovarSuscripcion: async (id, dias = 30) => {
    const response = await api.post(`/superadmin/gimnasios/${id}/renovar`, { dias });
    return response.data;
  },

  /**
   * Reenvía correo de acceso / activación o recuperación de contraseña
   * POST /api/auth/olvido-password
   */
  reenviarInvitacion: async (email) => {
    const response = await api.post('/auth/olvido-password', { email });
    return response.data;
  },

  /**
   * Actualiza los datos de un gimnasio / sucursal
   * PUT /api/superadmin/gimnasios/:id
   */
  actualizarGimnasio: async (id, data) => {
    const response = await api.put(`/superadmin/gimnasios/${id}`, data);
    return response.data;
  },
};

export default superAdminService;
