import axios from 'axios';

// Instancia pública sin interceptores de autenticación
export const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Instancia central autenticada
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Manejo de token de acceso en memoria RAM
let memoryAccessToken = null;

export const setMemoryToken = (token) => {
  memoryAccessToken = token;
};

export const getMemoryToken = () => memoryAccessToken;

// Cola de peticiones concurrentes ante renovación 401
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Interceptor de Request: inyecta JWT desde la memoria RAM
api.interceptors.request.use(
  (config) => {
    if (memoryAccessToken) {
      config.headers.Authorization = `Bearer ${memoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de Response: manejo de corte SaaS (403), 401 con cola de refresh y propagación
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const data = error.response?.data;

    // 1. Suscripción SaaS vencida (403 con fecha de corte)
    if (status === 403 && data?.fecha_corte) {
      sessionStorage.setItem('saas_vencido_fecha', data.fecha_corte);
      if (!window.location.pathname.startsWith('/suscripcion-vencida')) {
        window.location.href = '/suscripcion-vencida';
      }
      return Promise.reject(error);
    }

    // 2. Manejo de 401 Unauthorized y Renovación Silenciosa
    const esRutaAuth = originalRequest?.url?.includes('/auth/');
    if (status === 401 && !originalRequest?._retry && !esRutaAuth) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await api.post('/auth/refresh');
        const nuevoToken = response.data?.accessToken || response.data?.token;

        if (!nuevoToken) {
          throw new Error('Respuesta de refresh sin token válido');
        }

        setMemoryToken(nuevoToken);
        processQueue(null, nuevoToken);

        originalRequest.headers.Authorization = `Bearer ${nuevoToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        setMemoryToken(null);
        localStorage.removeItem('usuario');

        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login?expired=true';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
