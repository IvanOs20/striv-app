/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Hidratación defensiva sincrónica desde localStorage
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [usuario, setUsuario] = useState(() => {
    try {
      const stored = localStorage.getItem('usuario');
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem('usuario');
      return null;
    }
  });
  const [cargando, setCargando] = useState(false);

  // Mantiene sincronizado localStorage si cambia el estado
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    if (usuario) {
      localStorage.setItem('usuario', JSON.stringify(usuario));
    } else {
      localStorage.removeItem('usuario');
    }
  }, [usuario]);

  /**
   * Iniciar sesión con email y password
   * Consume POST /api/auth/login
   */
  const login = async (email, password) => {
    setCargando(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const resData = response.data;

      // Soporte flexible para { token, usuario } o { data: { token, usuario } }
      const receivedToken = resData.token || resData.data?.token;
      const receivedUser = resData.usuario || resData.user || resData.data?.usuario || resData.data?.user;

      if (!receivedToken || !receivedUser) {
        throw new Error('La respuesta del servidor no contiene credenciales válidas.');
      }

      localStorage.setItem('token', receivedToken);
      localStorage.setItem('usuario', JSON.stringify(receivedUser));

      setToken(receivedToken);
      setUsuario(receivedUser);

      return {
        token: receivedToken,
        usuario: receivedUser,
      };
    } finally {
      setCargando(false);
    }
  };

  /**
   * Cerrar sesión y limpiar credenciales
   */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    sessionStorage.removeItem('saas_vencido_fecha');
    setToken(null);
    setUsuario(null);
    window.location.href = '/login';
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
