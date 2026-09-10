import api from './axios';

/**
 * Servicio centralizado para el Módulo Operativo de Recepción y Punto de Venta (POS)
 */

/**
 * Obtiene los catálogos de planes y productos disponibles para venta
 * GET /api/recepcion/catalogos
 */
export const getCatalogos = async () => {
  const response = await api.get('/recepcion/catalogos');
  // Axios coloca el JSON en response.data. El backend colocó el contenido en .data
  return response.data?.data || { planes: [], productos: [] };
};

/**
 * Consulta la información de acceso y vigencia de un socio por QR, nombre o teléfono
 * GET /api/recepcion/socios/buscar?q=...
 * @param {string} q
 */
export const buscarSocio = async (q) => {
  const response = await api.get('/recepcion/socios/buscar', {
    params: { q: q.trim() },
  });
  return response.data;
};

/**
 * Registra un nuevo socio con cobro inicial de membresía
 * POST /api/recepcion/socios/nuevo
 * @param {{
 *   nombre: string,
 *   telefono?: string,
 *   plan_id: string|number,
 *   metodo_pago: 'efectivo'|'transferencia',
 *   monto_personalizado?: number
 * }} data
 */
export const registrarNuevoSocio = async (data) => {
  const response = await api.post('/recepcion/socios/nuevo', data);
  return response.data;
};

/**
 * Renueva la membresía de un socio existente
 * POST /api/recepcion/socios/:socioId/renovar
 * @param {string|number} socioId
 * @param {{
 *   plan_id: string|number,
 *   metodo_pago: 'efectivo'|'transferencia',
 *   monto_personalizado?: number
 * }} data
 */
export const renovarMembresia = async (socioId, data) => {
  const response = await api.post(`/recepcion/socios/${socioId}/renovar`, data);
  return response.data;
};

/**
 * Registra el cobro de un pase por día para un socio vencido
 * POST /api/recepcion/socios/:socioId/visita
 * @param {string|number} socioId
 * @param {{
 *   monto: number,
 *   metodo_pago: 'efectivo'|'transferencia'
 * }} data
 */
export const cobrarVisitaSocio = async (socioId, data) => {
  const response = await api.post(`/recepcion/socios/${socioId}/visita`, data);
  return response.data;
};

/**
 * Registra el cobro de una visita a un cliente general no registrado
 * POST /api/recepcion/visita-general
 * @param {{
 *   nombre_cliente: string,
 *   monto: number,
 *   metodo_pago: 'efectivo'|'transferencia'
 * }} data
 */
export const cobrarVisitaGeneral = async (data) => {
  const response = await api.post('/recepcion/visita-general', data);
  return response.data;
};

/**
 * Registra la venta de mostrador de un producto del inventario
 * POST /api/recepcion/vender-producto
 * @param {{
 *   producto_id: string|number,
 *   cantidad: number,
 *   metodo_pago: 'efectivo'|'transferencia'
 * }} data
 */
export const venderProducto = async (data) => {
  const response = await api.post('/recepcion/vender-producto', data);
  return response.data;
};

/**
 * Obtiene el resumen financiero en vivo del turno activo y sus ventas
 * GET /api/recepcion/corte/resumen
 */
export const getResumenCorte = async () => {
  const response = await api.get('/recepcion/corte/resumen');
  return response.data;
};

/**
 * Cierra y congela el turno de caja activo con arqueo y notas opcionales
 * POST /api/recepcion/corte/cerrar
 * @param {{ notas?: string }} data
 */
export const cerrarCorte = async (data = {}) => {
  const response = await api.post('/recepcion/corte/cerrar', data);
  return response.data;
};

export const recepcionService = {
  getCatalogos,
  buscarSocio,
  registrarNuevoSocio,
  renovarMembresia,
  cobrarVisitaSocio,
  cobrarVisitaGeneral,
  venderProducto,
  getResumenCorte,
  cerrarCorte,
};

export const recepcionApi = recepcionService;
export default recepcionService;
