import api from './axios';

/**
 * Esquema vacío por defecto para cuentas nuevas o estados sin registros
 */
export const EMPTY_DASHBOARD_DATA = {
  turno_actual: {
    ventas_abiertas_count: 0,
    total_efectivo: 0,
    total_transferencia: 0,
    total_general: 0,
  },
  socios: {
    total_activos: 0,
    vigentes: 0,
    vencidos: 0,
  },
  inventario: {
    productos_bajo_stock: [],
  },
  ultimos_cortes: [],
  ventas_turno: [],
};

/**
 * Métodos API del Módulo Planes de Membresía
 */

/**
 * Obtiene todos los planes de membresía de la cuenta
 * GET /api/admin/planes
 */
export const getPlanes = async () => {
  const response = await api.get('/admin/planes');
  return response.data;
};

/**
 * Crea un nuevo plan de membresía
 * POST /api/admin/planes
 * @param {{ nombre: string, dias_duracion: number, precio: number }} data
 */
export const crearPlan = async (data) => {
  const response = await api.post('/admin/planes', data);
  return response.data;
};

/**
 * Actualiza un plan de membresía existente
 * PUT /api/admin/planes/:id
 * @param {string|number} id
 * @param {{ nombre: string, dias_duracion: number, precio: number }} data
 */
export const actualizarPlan = async (id, data) => {
  const response = await api.put(`/admin/planes/${id}`, data);
  return response.data;
};

/**
 * Actualiza el estado activo/inactivo de un plan de membresía
 * PATCH /api/admin/planes/:id/estado
 * @param {string|number} id
 * @param {boolean} activo
 */
export const cambiarEstadoPlan = async (id, activo) => {
  const response = await api.patch(`/admin/planes/${id}/estado`, { activo });
  return response.data;
};

/**
 * Elimina permanentemente un plan de membresía
 * DELETE /api/admin/planes/:id
 * @param {string|number} id
 */
export const eliminarPlan = async (id) => {
  const response = await api.delete(`/admin/planes/${id}`);
  return response.data;
};

export const planesApi = {
  getPlanes,
  crearPlan,
  actualizarPlan,
  cambiarEstadoPlan,
  eliminarPlan,
};

/**
 * Métodos API del Módulo Inventario de Productos
 */

/**
 * Obtiene todos los productos del inventario
 * GET /api/admin/productos
 */
export const getProductos = async () => {
  const response = await api.get('/admin/productos');
  return response.data;
};

/**
 * Crea un nuevo producto en el inventario
 * POST /api/admin/productos
 * @param {{ nombre: string, precio: number, stock: number }} data
 */
export const crearProducto = async (data) => {
  const response = await api.post('/admin/productos', data);
  return response.data?.data || response.data;
};

/**
 * Actualiza un producto existente en el inventario
 * PUT /api/admin/productos/:id
 * @param {string|number} id
 * @param {{ nombre: string, precio: number, stock: number }} data
 */
export const actualizarProducto = async (id, data) => {
  const response = await api.put(`/admin/productos/${id}`, data);
  return response.data?.data || response.data;
};

/**
 * Elimina definitivamente un producto del inventario
 * DELETE /api/admin/productos/:id
 * @param {string|number} id
 */
export const eliminarProducto = async (id) => {
  const response = await api.delete(`/admin/productos/${id}`);
  return response.data;
};

/**
 * Modifica el estado activo/inactivo de un producto
 * PATCH /api/admin/productos/:id/estado
 * @param {string|number} id
 * @param {boolean} activo
 */
export const cambiarEstadoProducto = async (id, activo) => {
  const response = await api.patch(`/admin/productos/${id}/estado`, { activo });
  return response.data?.data || response.data;
};

export const productosApi = {
  getProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  cambiarEstadoProducto,
};

/**
 * Métodos API del Módulo Padrón de Socios
 */

/**
 * Obtiene el listado de socios con filtros opcionales de búsqueda y estado
 * GET /api/admin/socios
 * @param {{ q?: string, estado?: string }} params
 */
export const getSocios = async (params = {}) => {
  const response = await api.get('/admin/socios', { params });
  return response.data;
};

/**
 * Da de baja a un socio en el sistema
 * PATCH /api/admin/socios/:id/baja
 * @param {string|number} id
 */
export const darDeBajaSocio = async (id) => {
  const response = await api.patch(`/admin/socios/${id}/baja`);
  return response.data;
};

/**
 * Métodos API del Módulo Equipo de Recepción
 */

/**
 * Obtiene la lista de recepcionistas del gimnasio
 * GET /api/admin/recepcionistas
 */
export const getRecepcionistas = async () => {
  const res = await api.get('/admin/recepcionistas');
  return res.data?.data || res.data || [];
};

/**
 * Envía una invitación por correo a un nuevo recepcionista
 * POST /api/admin/recepcionistas
 * @param {{ nombre: string, email: string }} payload
 */
export const invitarRecepcionista = async (payload) => {
  const res = await api.post('/admin/recepcionistas', payload);
  return res.data?.data || res.data;
};

/**
 * Actualiza los datos de un recepcionista
 * PUT /api/admin/recepcionistas/:id
 * @param {string|number} id
 * @param {{ nombre: string }} payload
 */
export const actualizarRecepcionista = async (id, payload) => {
  const res = await api.put(`/admin/recepcionistas/${id}`, payload);
  return res.data?.data || res.data;
};

/**
 * Elimina definitivamente a un recepcionista
 * DELETE /api/admin/recepcionistas/:id
 * @param {string|number} id
 */
export const eliminarRecepcionista = async (id) => {
  const res = await api.delete(`/admin/recepcionistas/${id}`);
  return res.data;
};

/**
 * Modifica el estado de acceso de la cuenta del recepcionista (activa/suspendida)
 * PATCH /api/admin/recepcionistas/:id/estado
 * @param {string|number} id
 * @param {boolean} cuenta_activa
 */
export const cambiarEstadoRecepcionista = async (id, cuenta_activa) => {
  const res = await api.patch(`/admin/recepcionistas/${id}/estado`, { cuenta_activa });
  return res.data?.data || res.data;
};

export const recepcionistasApi = {
  getRecepcionistas,
  invitarRecepcionista,
  actualizarRecepcionista,
  eliminarRecepcionista,
  cambiarEstadoRecepcionista,
};

/**
 * Métodos API del Módulo Historial de Cortes de Caja
 */

/**
 * Obtiene el historial de cortes de caja cerrados con filtros opcionales de fecha
 * GET /api/admin/cortes
 * @param {{ fecha_inicio?: string, fecha_fin?: string }} params
 */
export const getCortes = async (params = {}) => {
  const response = await api.get('/admin/cortes', { params });
  return response.data;
};

/**
 * Obtiene el detalle congelado y desglose de ventas de un corte de caja específico
 * GET /api/admin/cortes/:id
 * @param {string|number} id
 */
export const getCorteDetalle = async (id) => {
  const response = await api.get(`/admin/cortes/${id}`);
  return response.data;
};

export const cortesApi = {
  getCortes,
  getCorteDetalle,
};

/**
 * Servicio unificado de administración
 */
export const adminService = {
  /**
   * Obtiene métricas del Dashboard Gerencial y las ventas del turno en paralelo
   * GET /api/admin/dashboard & GET /api/recepcion/corte/resumen
   */
  getDashboard: async () => {
    try {
      // 1. Consulta principal de métricas gerenciales y consulta paralela de ventas del turno
      const [dashRes, corteRes] = await Promise.allSettled([
        api.get('/admin/dashboard'),
        api.get('/recepcion/corte/resumen'),
      ]);

      const dashData =
        dashRes.status === 'fulfilled' && dashRes.value?.data?.data
          ? dashRes.value.data.data
          : {};

      const ventasTurno =
        corteRes.status === 'fulfilled' && Array.isArray(corteRes.value?.data?.data?.ventas)
          ? corteRes.value.data.data.ventas
          : [];

      return {
        turno_actual: {
          ventas_abiertas_count: Number(dashData.turno_actual?.ventas_abiertas_count) || 0,
          total_efectivo: Number(dashData.turno_actual?.total_efectivo) || 0,
          total_transferencia: Number(dashData.turno_actual?.total_transferencia) || 0,
          total_general: Number(dashData.turno_actual?.total_general) || 0,
        },
        socios: {
          total_activos: Number(dashData.socios?.total_activos) || 0,
          vigentes: Number(dashData.socios?.vigentes) || 0,
          vencidos: Number(dashData.socios?.vencidos) || 0,
        },
        inventario: {
          productos_bajo_stock: Array.isArray(dashData.inventario?.productos_bajo_stock)
            ? dashData.inventario.productos_bajo_stock
            : [],
        },
        ultimos_cortes: Array.isArray(dashData.ultimos_cortes)
          ? dashData.ultimos_cortes
          : [],
        ventas_turno: ventasTurno,
      };
    } catch (error) {
      console.error('Error al consultar /api/admin/dashboard:', error);
      return EMPTY_DASHBOARD_DATA;
    }
  },

  getPlanes,
  crearPlan,
  actualizarPlan,
  cambiarEstadoPlan,
  eliminarPlan,
  getProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  cambiarEstadoProducto,
  getSocios,
  darDeBajaSocio,
  getRecepcionistas,
  invitarRecepcionista,
  actualizarRecepcionista,
  eliminarRecepcionista,
  cambiarEstadoRecepcionista,
  getCortes,
  getCorteDetalle,
};

export const adminApi = adminService;
export default adminService;
