import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Interceptor de Request: inyecta JWT si existe en localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de Response: manejo de sesión expirada (401) y corte SaaS (403)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    // 1. Sesión caducada o no autorizada
    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login?expired=true';
      }
    }

    // 2. Suscripción SaaS vencida
    if (status === 403 && data?.fecha_corte) {
      sessionStorage.setItem('saas_vencido_fecha', data.fecha_corte);
      if (!window.location.pathname.startsWith('/suscripcion-vencida')) {
        window.location.href = '/suscripcion-vencida';
      }
    }

    // 3. Propagación de error
    return Promise.reject(error);
  }
);

export default api;
