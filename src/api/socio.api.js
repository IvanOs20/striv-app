import { publicApi } from './axios';

export const socioApi = {
  /**
   * Consulta pública de la credencial / carnet digital del socio por token QR
   * GET /api/public/socio/:token_qr
   * @param {string} tokenQr
   */
  getCarnet: async (tokenQr) => {
    // Si baseURL es "http://localhost:4000/api", la ruta relativa debe ser "/public/socio/:token_qr"
    const response = await publicApi.get(`/public/socio/${tokenQr.trim()}`);
    // Retorna directamente el objeto contenido en response.data.data
    return response.data?.data || response.data;
  },
};

export default socioApi;

