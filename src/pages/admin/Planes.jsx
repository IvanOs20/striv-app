import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { planesApi } from '../../api/admin.api';
import PlanesHeader from '../../components/admin/planes/PlanesHeader';
import PlanesTabla from '../../components/admin/planes/PlanesTabla';
import PlanModal from '../../components/admin/planes/PlanModal';

/**
 * Normaliza y extrae el arreglo de planes desde cualquier estructura de respuesta
 */
function extraerPlanes(res) {
  if (Array.isArray(res)) {
    return res;
  }
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.data)) {
    return res.data.data;
  }
  if (Array.isArray(res?.planes)) {
    return res.planes;
  }
  return [];
}

/**
 * Página Principal del Módulo: Planes de Membresía (/admin/planes)
 * Coordina la carga en tiempo real de planes desde la API,
 * altas y edición mediante PlanModal, y actualización de estados activo/inactivo.
 */
export default function Planes() {
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [planAEditar, setPlanAEditar] = useState(null);

  /**
   * Consulta los planes registrados desde la API con extracción defensiva multinivel
   */
  const cargarPlanes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await planesApi.getPlanes();
      console.log('Respuesta obtenida de planes:', res);
      const listaPlanes = extraerPlanes(res);
      setPlanes(listaPlanes);
    } catch (error) {
      console.error('Error al cargar planes en admin:', error);
      toast.error('No se pudieron cargar los planes de membresía.');
      setPlanes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const res = await planesApi.getPlanes();
        if (isMounted) {
          console.log('Respuesta obtenida de planes:', res);
          const listaPlanes = extraerPlanes(res);
          setPlanes(listaPlanes);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error al cargar planes en admin:', error);
          toast.error('No se pudieron cargar los planes de membresía.');
          setPlanes([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAbrirCrear = () => {
    setPlanAEditar(null);
    setModalAbierto(true);
  };

  const handleAbrirEditar = (plan) => {
    setPlanAEditar(plan);
    setModalAbierto(true);
  };

  /**
   * Cálculo dinámico de planes activos para el subtítulo del header
   */
  const conteoActivos = planes.filter((plan) => Boolean(plan.activo)).length;

  /**
   * Manejo optimista del cambio de estado activo/inactivo (Switch)
   */
  const handleToggleEstado = async (plan) => {
    const estadoAnterior = Boolean(plan.activo);
    const nuevoEstado = !estadoAnterior;

    // 1. Actualización optimista inmediata en el estado local
    setPlanes((prev) =>
      prev.map((item) =>
        item.id === plan.id ? { ...item, activo: nuevoEstado } : item
      )
    );

    try {
      await planesApi.cambiarEstadoPlan(plan.id, nuevoEstado);
      toast.success(
        nuevoEstado
          ? `Plan "${plan.nombre}" activado`
          : `Plan "${plan.nombre}" desactivado`
      );
    } catch (err) {
      // 2. Rollback si la petición a la API falla
      setPlanes((prev) =>
        prev.map((item) =>
          item.id === plan.id ? { ...item, activo: estadoAnterior } : item
        )
      );
      const msg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        'No se pudo actualizar el estado del plan';
      toast.error('Error al cambiar estado', { description: msg });
    }
  };

  /**
   * Eliminación física definitiva de un plan de membresía
   */
  const handleEliminarPlan = async (plan) => {
    const confirmado = window.confirm(
      `¿Deseas eliminar permanentemente el plan "${plan.nombre}"? Esta acción borrará el registro de la base de datos.`
    );

    if (!confirmado) return;

    try {
      const res = await planesApi.eliminarPlan(plan.id);
      toast.success(res?.mensaje || 'Plan eliminado exitosamente.');

      // Actualizar lista en pantalla
      cargarPlanes();
    } catch (error) {
      console.error('Error al eliminar plan:', error);
      toast.error(error.response?.data?.error || error.response?.data?.mensaje || 'Error al eliminar el plan.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header con contador y botón Nuevo Plan */}
      <PlanesHeader
        conteoActivos={conteoActivos}
        onNuevoPlan={handleAbrirCrear}
      />

      {/* 2. Tabla de Planes con Skeletons o Empty State y Acciones */}
      <PlanesTabla
        planes={planes}
        isLoading={loading}
        onToggleEstado={handleToggleEstado}
        onEditar={handleAbrirEditar}
        onEliminar={handleEliminarPlan}
      />

      {/* 3. Modal Unificado de Alta y Edición */}
      <PlanModal
        isOpen={modalAbierto}
        onClose={() => {
          setModalAbierto(false);
          setPlanAEditar(null);
        }}
        onSuccess={cargarPlanes}
        planEditar={planAEditar}
      />
    </div>
  );
}
