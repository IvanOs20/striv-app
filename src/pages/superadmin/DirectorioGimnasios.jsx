import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import superAdminService from '../../api/superadmin.api';
import SuperAdminNavbar from '../../components/superadmin/SuperAdminNavbar';
import SuperAdminKPICards from '../../components/superadmin/SuperAdminKPICards';
import TablaGimnasios from '../../components/superadmin/TablaGimnasios';
import AltaGimnasioModal from '../../components/superadmin/AltaGimnasioModal';
import RenovarSuscripcionModal from '../../components/superadmin/RenovarSuscripcionModal';
import EditarGimnasioModal from '../../components/superadmin/EditarGimnasioModal';

/**
 * Vista Principal: Directorio Global de Gimnasios para el Super Administrador
 */
export default function DirectorioGimnasios() {
  // Estados de datos
  const [metricas, setMetricas] = useState({
    total_gimnasios: 0,
    activos: 0,
    suspendidos: 0,
    alertas_vencimiento: [],
  });
  const [gimnasios, setGimnasios] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filtros
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  // Modales
  const [modalAltaOpen, setModalAltaOpen] = useState(false);
  const [gymParaRenovar, setGymParaRenovar] = useState(null);
  const [gymParaEditar, setGymParaEditar] = useState(null);

  const debounceTimerRef = useRef(null);

  // Limpieza de temporizador de búsqueda al desmontar componente
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Carga inicial de dashboard y listado
  useEffect(() => {
    let ignore = false;
    async function inicializar() {
      try {
        const [resDash, resGyms] = await Promise.all([
          superAdminService.getDashboard(),
          superAdminService.getGimnasios(),
        ]);

        if (!ignore) {
          if (resDash?.data) {
            setMetricas(resDash.data);
          }
          if (resGyms?.data && Array.isArray(resGyms.data)) {
            setGimnasios(resGyms.data);
          }
          setIsLoading(false);
        }
      } catch (err) {
        if (!ignore) {
          console.error('Error al cargar datos iniciales:', err);
          setIsLoading(false);
        }
      }
    }

    inicializar();
    return () => {
      ignore = true;
    };
  }, []);
  /**
   * Carga métricas globales
   */
  const cargarDashboard = useCallback(async () => {
    try {
      const res = await superAdminService.getDashboard();
      if (res?.data) {
        setMetricas(res.data);
      }
    } catch (err) {
      console.error('Error al cargar métricas:', err);
    }
  }, []);

  /**
   * Carga el listado de gimnasios
   */
  const cargarGimnasios = useCallback(async (q = '', estado = 'todos') => {
    try {
      setIsLoading(true);
      const params = {};
      if (estado !== 'todos') {
        params.estado = estado;
      }
      if (q.trim()) {
        params.q = q.trim();
      }

      const res = await superAdminService.getGimnasios(params);
      if (res?.data && Array.isArray(res.data)) {
        setGimnasios(res.data);
      } else {
        setGimnasios([]);
      }
    } catch (err) {
      console.error('Error al cargar listado:', err);
      toast.error('Error al cargar el directorio de gimnasios');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Manejo de búsqueda con debounce
  const handleBusquedaChange = (texto) => {
    setBusqueda(texto);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      cargarGimnasios(texto, filtroEstado);
    }, 350);
  };

  // Manejo de cambio de tab de estado
  const handleFiltroEstadoChange = (nuevoEstado) => {
    setFiltroEstado(nuevoEstado);
    cargarGimnasios(busqueda, nuevoEstado);
  };

  /**
   * Alterna optimísticamente el estado activo/suspendido
   */
  const handleToggleEstado = async (gym) => {
    const estadoAnterior = gym.estado_saas;
    const nuevoEstado = estadoAnterior === 'activo' ? 'suspendido' : 'activo';

    // Actualización optimista inmediata en la UI
    setGimnasios((prev) =>
      prev.map((item) =>
        item.id === gym.id ? { ...item, estado_saas: nuevoEstado } : item
      )
    );

    try {
      await superAdminService.cambiarEstado(gym.id, nuevoEstado);
      toast.success(
        nuevoEstado === 'activo'
          ? `Gimnasio "${gym.nombre}" activado exitosamente`
          : `Gimnasio "${gym.nombre}" suspendido`
      );
      cargarDashboard();
    } catch (err) {
      // Revertir optimismo en caso de error
      setGimnasios((prev) =>
        prev.map((item) =>
          item.id === gym.id ? { ...item, estado_saas: estadoAnterior } : item
        )
      );
      const msg = err.response?.data?.error || 'No fue posible cambiar el estado.';
      toast.error('Error al cambiar estado', { description: msg });
    }
  };

  /**
   * Reenvía la invitación / correo de acceso al administrador
   */
  const handleReenviarInvitacion = async (gym) => {
    const admin = gym.usuarios?.[0];
    const email = admin?.email;

    if (!email) {
      toast.error('Este gimnasio no tiene un correo de administrador registrado.');
      return;
    }

    try {
      await superAdminService.reenviarInvitacion(email);
      toast.success('Invitación despachada', {
        description: `Se ha reenviado el correo de acceso a ${email}.`,
      });
    } catch (err) {
      const msg = err.response?.data?.mensaje || err.response?.data?.error || 'No fue posible enviar el correo.';
      toast.error('Error al reenviar invitación', { description: msg });
    }
  };

  /**
   * Refresco completo tras alta, edición o renovación
   */
  const handleOperacionExitosa = () => {
    cargarDashboard();
    cargarGimnasios(busqueda, filtroEstado);
  };

  return (
    <div className="h-screen max-h-screen bg-[#0B111E] text-white flex flex-col overflow-hidden select-none">
      {/* 1. Navbar Superior Fijo */}
      <SuperAdminNavbar onOpenAltaModal={() => setModalAltaOpen(true)} />

      {/* 2. Contenido Principal Centrado */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col min-h-0 overflow-hidden">
        {/* Encabezado Fijo */}
        <div className="mb-4 text-left shrink-0">
          <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight mb-1">
            Directorio Global de Gimnasios
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Gestión centralizada de sucursales, monitoreo de servicio y control de suscripciones SaaS
          </p>
        </div>

        {/* 3. Tarjetas KPI Fijas */}
        <div className="shrink-0 mb-4">
          <SuperAdminKPICards metricas={metricas} isLoading={isLoading} />
        </div>

        {/* 4. Tabla y Herramientas con Scroll Interno */}
        <div className="flex-1 min-h-0 flex flex-col">
          <TablaGimnasios
            gimnasios={gimnasios}
            isLoading={isLoading}
            busqueda={busqueda}
            onBusquedaChange={handleBusquedaChange}
            filtroEstado={filtroEstado}
            onFiltroEstadoChange={handleFiltroEstadoChange}
            onToggleEstado={handleToggleEstado}
            onRenovar={(gym) => setGymParaRenovar(gym)}
            onAbrirRenovar={(gym) => setGymParaRenovar(gym)}
            onEditar={(gym) => setGymParaEditar(gym)}
            onEditarGimnasio={(gym) => setGymParaEditar(gym)}
            onReenviar={handleReenviarInvitacion}
            onReenviarInvitacion={handleReenviarInvitacion}
          />
        </div>
      </main>

      {/* 5. Modales Interactivos */}
      <AltaGimnasioModal
        isOpen={modalAltaOpen}
        onClose={() => setModalAltaOpen(false)}
        onSuccess={handleOperacionExitosa}
      />

      <RenovarSuscripcionModal
        gimnasio={gymParaRenovar}
        isOpen={!!gymParaRenovar}
        onClose={() => setGymParaRenovar(null)}
        onSuccess={handleOperacionExitosa}
      />

      <EditarGimnasioModal
        gimnasio={gymParaEditar}
        isOpen={!!gymParaEditar}
        onClose={() => setGymParaEditar(null)}
        onSuccess={handleOperacionExitosa}
      />
    </div>
  );
}
