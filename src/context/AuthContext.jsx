/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import api, { setMemoryToken } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Estado del token estrictamente en memoria RAM
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(() => {
    try {
      const stored = localStorage.getItem('usuario');
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem('usuario');
      return null;
    }
  });
  const [cargando, setCargando] = useState(true);

  // Verificación de sesión en frío / persistencia ante recarga (F5)
  useEffect(() => {
    const verificarSesionInicial = async () => {
      try {
        const { data } = await api.post('/auth/refresh');
        const nuevoToken = data?.accessToken || data?.token;
        const userProfile = data?.user || data?.usuario;

        if (nuevoToken) {
          setToken(nuevoToken);
          setMemoryToken(nuevoToken);
        }
        if (userProfile) {
          setUsuario(userProfile);
          localStorage.setItem('usuario', JSON.stringify(userProfile));
        }
      } catch {
        setToken(null);
        setMemoryToken(null);
        setUsuario(null);
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
      } finally {
        setCargando(false);
      }
    };

    verificarSesionInicial();
  }, []);

  /**
   * Iniciar sesión con email y password
   * Consume POST /api/auth/login
   */
  const login = async (email, password) => {
    setCargando(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const resData = response.data;

      // Soporte para accessToken / token y user / usuario
      const receivedToken = resData.accessToken || resData.token || resData.data?.accessToken || resData.data?.token;
      const receivedUser = resData.usuario || resData.user || resData.data?.usuario || resData.data?.user;

      if (!receivedToken || !receivedUser) {
        throw new Error('La respuesta del servidor no contiene credenciales válidas.');
      }

      setToken(receivedToken);
      setMemoryToken(receivedToken);
      setUsuario(receivedUser);
      localStorage.setItem('usuario', JSON.stringify(receivedUser));

      return {
        token: receivedToken,
        accessToken: receivedToken,
        usuario: receivedUser,
        user: receivedUser,
      };
    } finally {
      setCargando(false);
    }
  };

  /**
   * Cerrar sesión y limpiar credenciales tanto en cliente como en servidor
   */
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.warn('Error al revocar cookie de sesión en backend:', e);
    } finally {
      setToken(null);
      setMemoryToken(null);
      setUsuario(null);
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      sessionStorage.removeItem('saas_vencido_fecha');
      window.location.href = '/login';
    }
  };

  const value = {
    token,
    usuario,
    setUsuario,
    isAuthenticated: !!token,
    rol: usuario?.rol || null,
    cargando,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
}

