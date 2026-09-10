import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { cortesApi, adminApi } from '../../api/admin.api';
import CortesFiltros from '../../components/admin/cortes/CortesFiltros';
import { PRESETS_FECHA } from '../../components/admin/cortes/corteUtils';
import CortesPaginacion from '../../components/admin/cortes/CortesPaginacion';
import TarjetaCorte from '../../components/admin/cortes/TarjetaCorte';
import DetalleCorteModal from '../../components/admin/cortes/DetalleCorteModal';

const ITEMS_POR_PAGINA = 8;

/**
 * Página Principal del Módulo: Historial de Cortes de Caja (/admin/cortes)
 * Consulta los cortes archivados, permite filtrado reactivo por periodo,
 * paginación horizontal y visualización del desglose de ventas congeladas.
 */
export default function CortesCaja() {
  const [cortes, setCortes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [corteSeleccionado, setCorteSeleccionado] = useState(null);
  const [detalleCorte, setDetalleCorte] = useState(null);
  const [loadingDetalle, setLoadingDetalle] = useState(false);

  // Estados del filtro inteligente
  const [presetActivo, setPresetActivo] = useState(PRESETS_FECHA.TODOS);
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  // Estado de paginación
  const [paginaActual, setPaginaActual] = useState(1);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const res = await (cortesApi?.getCortes ? cortesApi.getCortes() : adminApi.getCortes());
        if (isMounted) {
          const lista = Array.isArray(res)
            ? res
            : Array.isArray(res?.data)
              ? res.data
              : Array.isArray(res?.data?.data)
                ? res.data.data
                : [];
          setCortes(lista);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error al cargar cortes de caja:', error);
          toast.error('No se pudo cargar el historial de cortes.');
          setCortes([]);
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

  // Manejo de Presets
  const handleSeleccionarPreset = (preset) => {
    setPresetActivo(preset);
    setPaginaActual(1);

    const hoy = new Date();
    const formatoFecha = (d) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    if (preset === PRESETS_FECHA.HOY) {
      setFechaInicio(formatoFecha(hoy));
      setFechaFin(formatoFecha(hoy));
    } else if (preset === PRESETS_FECHA.ULTIMOS_7) {
      const hace7Dias = new Date();
      hace7Dias.setDate(hoy.getDate() - 7);
      setFechaInicio(formatoFecha(hace7Dias));
      setFechaFin(formatoFecha(hoy));
    } else if (preset === PRESETS_FECHA.ESTE_MES) {
      const primerDiaMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      setFechaInicio(formatoFecha(primerDiaMes));
      setFechaFin(formatoFecha(hoy));
    } else if (preset === PRESETS_FECHA.TODOS) {
      setFechaInicio('');
      setFechaFin('');
    }
  };

  const handleLimpiarFiltros = () => {
    setPresetActivo(PRESETS_FECHA.TODOS);
    setFechaInicio('');
    setFechaFin('');
    setPaginaActual(1);
  };

  // Filtrado reactivo en memoria
  const cortesFiltrados = useMemo(() => {
    return cortes.filter((corte) => {
      // Fecha en formato YYYY-MM-DD
      const fechaCorte = (corte.creado_en || corte.fecha_cierre || corte.fecha || corte.createdAt || '').slice(0, 10);

      // Filtro por fecha inicio
      if (fechaInicio && fechaCorte && fechaCorte < fechaInicio) return false;
      // Filtro por fecha fin
      if (fechaFin && fechaCorte && fechaCorte > fechaFin) return false;

      return true;
    });
  }, [cortes, fechaInicio, fechaFin]);

  // Recaudación sumada de los cortes filtrados
  const totalRecaudadoPeriodo = useMemo(() => {
    return cortesFiltrados.reduce((acc, curr) => acc + parseFloat(curr.total_general || 0), 0);
  }, [cortesFiltrados]);

  // Paginación sobre los elementos filtrados
  const totalPaginas = Math.ceil(cortesFiltrados.length / ITEMS_POR_PAGINA) || 1;
  const cortesPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
    return cortesFiltrados.slice(inicio, inicio + ITEMS_POR_PAGINA);
  }, [cortesFiltrados, paginaActual]);

  const handleVerDetalle = async (corte) => {
    setCorteSeleccionado(corte);
    setDetalleCorte(null);
    setLoadingDetalle(true);

    try {
      const res = await (cortesApi?.getCorteDetalle ? cortesApi.getCorteDetalle(corte.id) : adminApi.getCorteDetalle(corte.id));
      const data = res?.data ?? res;
      setDetalleCorte(data);
    } catch (error) {
      console.error('Error al cargar detalle del corte:', error);
      toast.error('No se pudo obtener el desglose de ventas del corte');
    } finally {
      setLoadingDetalle(false);
    }
  };

  const handleCerrarModal = () => {
    setCorteSeleccionado(null);
    setDetalleCorte(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Encabezado del Módulo */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
          Historial de Cortes de Caja
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Registro cronológico inmutable de todos los cierres de turno
        </p>
      </div>

      {/* Barra de Filtro Inteligente */}
      <CortesFiltros
        presetActivo={presetActivo}
        onSeleccionarPreset={handleSeleccionarPreset}
        fechaInicio={fechaInicio}
        fechaFin={fechaFin}
        onCambiarFechaInicio={(val) => {
          setFechaInicio(val);
          setPaginaActual(1);
        }}
        onCambiarFechaFin={(val) => {
          setFechaFin(val);
          setPaginaActual(1);
        }}
        totalFiltrados={cortesFiltrados.length}
        totalRecaudadoPeriodo={totalRecaudadoPeriodo}
        onLimpiarFiltros={handleLimpiarFiltros}
      />

      {/* Lista de Tarjetas Horizontales con el diseño actual */}
      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : cortesPaginados.length === 0 ? (
        <div className="bg-[#162032] border border-[#24324D] rounded-2xl p-12 text-center text-slate-400 text-sm">
          No se encontraron cortes de caja que coincidan con los filtros aplicados.
        </div>
      ) : (
        <div className="space-y-3">
          {cortesPaginados.map((corte) => (
            <TarjetaCorte
              key={corte.id}
              corte={corte}
              onVerDetalle={handleVerDetalle}
            />
          ))}
        </div>
      )}

      {/* Controles de Paginación */}
      <CortesPaginacion
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        totalItems={cortesFiltrados.length}
        itemsPorPagina={ITEMS_POR_PAGINA}
        onCambiarPagina={(nuevaPagina) => setPaginaActual(nuevaPagina)}
      />

      {/* Modal de Detalle de Auditoría */}
      <DetalleCorteModal
        isOpen={Boolean(corteSeleccionado)}
        corte={corteSeleccionado}
        detalle={detalleCorte}
        isLoadingDetalle={loadingDetalle}
        onClose={handleCerrarModal}
      />
    </div>
  );
}
