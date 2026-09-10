import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { recepcionistasApi } from '../../api/admin.api';
import RecepcionistasHeader from '../../components/admin/recepcionistas/RecepcionistasHeader';
import RecepcionistasTabla from '../../components/admin/recepcionistas/RecepcionistasTabla';
import InvitarRecepcionistaModal from '../../components/admin/recepcionistas/InvitarRecepcionistaModal';
import EditarRecepcionistaModal from '../../components/admin/recepcionistas/EditarRecepcionistaModal';

/**
 * Normaliza y extrae el arreglo de recepcionistas desde cualquier estructura de respuesta
 */
function extraerRecepcionistas(res) {
  if (Array.isArray(res)) {
    return res;
  }
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.data)) {
    return res.data.data;
  }
  if (Array.isArray(res?.recepcionistas)) {
    return res.recepcionistas;
  }
  return [];
}

/**
 * Página Principal del Módulo: Equipo de Recepción (/admin/recepcionistas)
 * Coordina la carga en tiempo real del personal de recepción,
 * invitaciones, edición de datos, eliminación definitiva y control de acceso.
 */
export default function Recepcionistas() {
  const [recepcionistas, setRecepcionistas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalInvitarAbierto, setModalInvitarAbierto] = useState(false);
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [recepcionistaAEditar, setRecepcionistaAEditar] = useState(null);

  /**
   * Consulta los recepcionistas registrados desde la API con extracción defensiva
   */
  const cargarRecepcionistas = useCallback(async () => {
    setLoading(true);
    try {
      const data = await recepcionistasApi.getRecepcionistas();
      const lista = extraerRecepcionistas(data);
      setRecepcionistas(lista);
    } catch (error) {
      console.error('Error al cargar recepcionistas:', error);
      toast.error('No se pudo cargar la lista de recepcionistas.');
      setRecepcionistas([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const data = await recepcionistasApi.getRecepcionistas();
        if (isMounted) {
          const lista = extraerRecepcionistas(data);
          setRecepcionistas(lista);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error al cargar recepcionistas:', error);
          toast.error('No se pudo cargar la lista de recepcionistas.');
          setRecepcionistas([]);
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

  const handleAbrirEditar = (recep) => {
    setRecepcionistaAEditar(recep);
    setModalEditarAbierto(true);
  };

  /**
   * Eliminación física definitiva de un recepcionista
   */
  const handleEliminarRecepcionista = async (recep) => {
    const confirmado = window.confirm(
      `¿Deseas eliminar definitivamente a "${recep.nombre}" del equipo de recepción? Esta acción removerá su cuenta del sistema.`
    );

    if (!confirmado) return;

    try {
      const res = await recepcionistasApi.eliminarRecepcionista(recep.id);
      toast.success(res?.mensaje || 'Recepcionista eliminado exitosamente.');
      cargarRecepcionistas();
    } catch (error) {
      console.error('Error al eliminar recepcionista:', error);
      toast.error(error.response?.data?.error || error.response?.data?.mensaje || 'Error al eliminar el recepcionista.');
    }
  };

  /**
   * Manejo del cambio de estado de acceso (activa / suspendida)
   */
  const handleToggleEstado = async (recep) => {
    const nuevoEstado = !recep.cuenta_activa;
    try {
      await recepcionistasApi.cambiarEstadoRecepcionista(recep.id, nuevoEstado);
      toast.success(`Acceso ${nuevoEstado ? 'activado' : 'desactivado'} con éxito.`);
      cargarRecepcionistas();
    } catch (error) {
      console.error('Error al cambiar acceso:', error);
      toast.error(error.response?.data?.error || error.response?.data?.mensaje || 'No se pudo actualizar el estado de la cuenta.');
    }
  };

  /**
   * Conteo dinámico de recepcionistas activos
   */
  const conteoActivos = recepcionistas.filter((r) => Boolean(r.cuenta_activa)).length;
  const tieneRecepcionistas = recepcionistas.length > 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header con contador y botón Invitar */}
      <RecepcionistasHeader
        conteoActivos={conteoActivos}
        tieneRecepcionistas={tieneRecepcionistas}
        onInvitar={() => setModalInvitarAbierto(true)}
      />

      {/* 2. Tabla del Equipo de Recepción con Skeletons o Empty State */}
      <RecepcionistasTabla
        recepcionistas={recepcionistas}
        isLoading={loading}
        loading={loading}
        onToggleEstado={handleToggleEstado}
        onEditar={handleAbrirEditar}
        onEliminar={handleEliminarRecepcionista}
      />

      {/* 3. Modal de Invitación por Correo */}
      <InvitarRecepcionistaModal
        isOpen={modalInvitarAbierto}
        onClose={() => setModalInvitarAbierto(false)}
        onSuccess={cargarRecepcionistas}
      />

      {/* 4. Modal de Edición */}
      <EditarRecepcionistaModal
        isOpen={modalEditarAbierto}
        onClose={() => {
          setModalEditarAbierto(false);
          setRecepcionistaAEditar(null);
        }}
        onSuccess={cargarRecepcionistas}
        recepcionista={recepcionistaAEditar}
      />
    </div>
  );
}
