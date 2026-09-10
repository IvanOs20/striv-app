import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { adminApi } from '../../api/admin.api';
import SociosHeader from '../../components/admin/socios/SociosHeader';
import SociosTabla from '../../components/admin/socios/SociosTabla';
import ConfirmarBajaModal from '../../components/admin/socios/ConfirmarBajaModal';

/**
 * Página Principal del Módulo: Padrón de Socios (/admin/socios)
 * Coordina la consulta en tiempo real de socios, búsqueda con filtros,
 * visualización de vigencias y baja lógica con confirmación.
 */
export default function Socios() {
  const [socios, setSocios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [socioParaBaja, setSocioParaBaja] = useState(null);
  const [isSubmittingBaja, setIsSubmittingBaja] = useState(false);

  // Carga de socios sincronizada con el término de búsqueda
  useEffect(() => {
    let ignore = false;

    async function fetchSocios() {
      try {
        const params = {};
        if (busqueda.trim()) {
          params.q = busqueda.trim();
        }

        const res = await adminApi.getSocios(params);
        if (!ignore) {
          const data = res?.data ?? res;
          setSocios(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (!ignore) {
          console.error('Error al cargar padrón de socios:', error);
          toast.error('Error al cargar el padrón de socios');
          setSocios([]);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchSocios();

    return () => {
      ignore = true;
    };
  }, [busqueda]);

  /**
   * Recarga manual si se requiere
   */
  const recargarSocios = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (busqueda.trim()) {
        params.q = busqueda.trim();
      }
      const res = await adminApi.getSocios(params);
      const data = res?.data ?? res;
      setSocios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al recargar socios:', error);
      setSocios([]);
    } finally {
      setLoading(false);
    }
  }, [busqueda]);

  /**
   * Contadores dinámicos para el header
   */
  const conteoVigentes = socios.filter((s) => s.estado === 'activo' && Boolean(s.vigente)).length;
  const conteoVencidos = socios.filter((s) => s.estado === 'activo' && !s.vigente).length;
  const tieneSocios = socios.length > 0;

  /**
   * Manejador de confirmación para dar de baja al socio seleccionado
   */
  const handleConfirmarBaja = async () => {
    if (!socioParaBaja) return;

    const socioId = socioParaBaja.id;
    const socioNombre = socioParaBaja.nombre;

    try {
      setIsSubmittingBaja(true);
      await adminApi.darDeBajaSocio(socioId);

      // Actualización optimista local en la lista
      setSocios((prev) =>
        prev.map((s) =>
          s.id === socioId ? { ...s, estado: 'baja' } : s
        )
      );

      toast.success(`Socio "${socioNombre}" dado de baja exitosamente`);
      setSocioParaBaja(null);
    } catch (err) {
      console.error('Error al dar de baja al socio:', err);
      const errorMsg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        'No fue posible dar de baja al socio. Intenta nuevamente.';
      toast.error('Error al dar de baja', { description: errorMsg });
      recargarSocios();
    } finally {
      setIsSubmittingBaja(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header con contadores y buscador con debounce */}
      <SociosHeader
        conteoVigentes={conteoVigentes}
        conteoVencidos={conteoVencidos}
        tieneSocios={tieneSocios}
        onBusquedaChange={(termino) => {
          setLoading(true);
          setBusqueda(termino);
        }}
      />

      {/* 2. Tabla del Padrón de Socios con Skeletons o Empty State */}
      <SociosTabla
        socios={socios}
        isLoading={loading}
        onDarDeBaja={(socio) => setSocioParaBaja(socio)}
      />

      {/* 3. Modal de Confirmación de Baja */}
      <ConfirmarBajaModal
        socio={socioParaBaja}
        isOpen={Boolean(socioParaBaja)}
        isSubmitting={isSubmittingBaja}
        onClose={() => setSocioParaBaja(null)}
        onConfirmar={handleConfirmarBaja}
      />
    </div>
  );
}
