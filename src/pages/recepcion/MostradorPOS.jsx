import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { Loader2, UserPlus, Ticket } from 'lucide-react';
import { 
  recepcionApi,
  buscarSocio 
} from '../../api/recepcion.api';

// Subcomponentes del TopBar
import RecepcionTopBar from '../../components/recepcion/RecepcionTopBar';

// Subcomponentes de Check-in
import CheckInSearchInput from '../../components/recepcion/checkin/CheckInSearchInput';
import CheckInDisplay from '../../components/recepcion/checkin/CheckInDisplay';
import ScannerCamaraModal from '../../components/recepcion/checkin/ScannerCamaraModal';

// Subcomponentes de POS
import POSGrid from '../../components/recepcion/pos/POSGrid';
import UltimasVentasFeed from '../../components/recepcion/pos/UltimasVentasFeed';

// Modales Operativos
import NuevoSocioModal from '../../components/recepcion/modales/NuevoSocioModal';
import RenovarMembresiaModal from '../../components/recepcion/modales/RenovarMembresiaModal';
import CobroVisitaModal from '../../components/recepcion/modales/CobroVisitaModal';
import VentaProductoModal from '../../components/recepcion/modales/VentaProductoModal';
import CierreCajaModal from '../../components/recepcion/modales/CierreCajaModal';

export default function MostradorPOS() {
  // Estado de Catálogos y Datos Financieros
  const [catalogos, setCatalogos] = useState({ planes: [], productos: [] });
  const [resumenCorte, setResumenCorte] = useState({
    total_general: 0,
    total_caja: 0,
    total_efectivo: 0,
    total_transferencia: 0,
    total_ventas: 0,
    ventas: [],
  });

  const [loadingInicial, setLoadingInicial] = useState(true);
  const [loadingPOS, setLoadingPOS] = useState(false);

  // Estado del Socio y Check-in
  const [socioActual, setSocioActual] = useState(null);
  const [estadoSocio, setEstadoSocio] = useState('idle'); // 'idle' | 'activo' | 'vencido' | 'baja'

  // Modales
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isNuevoSocioModalOpen, setIsNuevoSocioModalOpen] = useState(false);
  const [isRenovarModalOpen, setIsRenovarModalOpen] = useState(false);
  const [socioParaRenovar, setSocioParaRenovar] = useState(null);
  const [isVisitaModalOpen, setIsVisitaModalOpen] = useState(false);
  const [socioParaVisita, setSocioParaVisita] = useState(null);
  const [isVentaModalOpen, setIsVentaModalOpen] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [isCierreModalOpen, setIsCierreModalOpen] = useState(false);

  // Consolidación de modales abiertos para gestión de foco del escáner
  const algunModalAbierto = Boolean(
    isScannerOpen ||
    isNuevoSocioModalOpen ||
    isRenovarModalOpen ||
    isVisitaModalOpen ||
    isVentaModalOpen ||
    isCierreModalOpen
  );

  // 1. Sincronización asíncrona unificada para actualizar el estado de caja y turno
  const recargarCaja = useCallback(async () => {
    try {
      const res = await recepcionApi.getResumenCorte();
      const data = res?.data || res;
      if (data) {
        setResumenCorte(data);
      }
    } catch (error) {
      console.error('Error al sincronizar corte de caja:', error);
    }
  }, []);

  // 2. Cargar Catálogos de Planes y Productos
  const cargarCatalogos = useCallback(async () => {
    try {
      setLoadingPOS(true);
      const data = await recepcionApi.getCatalogos();

      // data ya es { planes: [...], productos: [...] }
      const planes = Array.isArray(data?.planes) ? data.planes : [];
      const productos = Array.isArray(data?.productos) ? data.productos : [];

      setCatalogos({ planes, productos });
    } catch (error) {
      console.error('Error al cargar catálogos en MostradorPOS:', error);
      // Disparar toast únicamente si fue un fallo HTTP de red/servidor
      if (error.response) {
        toast.error(error.response.data?.error || 'Error del servidor al obtener catálogos.');
      }
    } finally {
      setLoadingPOS(false);
    }
  }, []);

  // Carga inicial
  useEffect(() => {
    const initData = async () => {
      setLoadingInicial(true);
      await Promise.all([cargarCatalogos(), recargarCaja()]);
      setLoadingInicial(false);
    };
    initData();
  }, [cargarCatalogos, recargarCaja]);

  // 3. Manejo de Búsqueda y Validación de Socio
  const handleBuscar = async (termino) => {
    if (!termino || !termino.trim()) {
      handleResetCheckIn();
      return;
    }

    let terminoLimpio = termino.trim();
    if (terminoLimpio.includes('/')) {
      const segmentos = terminoLimpio.split('/').filter(Boolean);
      terminoLimpio = segmentos[segmentos.length - 1];
    }

    try {
      const res = await buscarSocio(terminoLimpio);
      console.log('Respuesta búsqueda socio:', res);

      // El backend responde { ok: true, total: X, data: [ ...socios ] }
      const lista = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res)
            ? res
            : res?.socio
              ? [res.socio]
              : res && typeof res === 'object' && (res.id || res.nombre)
                ? [res]
                : [];

      const socioData = lista.length > 0 ? lista[0] : null;

      if (!socioData || !socioData.id) {
        toast.error('No se encontró ningún socio con ese dato.');
        handleResetCheckIn();
        return;
      }

      setSocioActual(socioData);

      const hoyStr = new Date().toISOString().split('T')[0];
      const esVigente = socioData.esta_vigente !== undefined
        ? Boolean(socioData.esta_vigente)
        : socioData.vigente !== undefined
          ? Boolean(socioData.vigente)
          : Boolean(socioData.fecha_vencimiento && String(socioData.fecha_vencimiento).split('T')[0] >= hoyStr);

      if (socioData.estado === 'baja' || socioData.estado_socio === 'baja') {
        setEstadoSocio('baja');
        toast.error('Acceso denegado: El socio está dado de baja.');
      } else if (esVigente) {
        setEstadoSocio('activo');
        toast.success(`Acceso Permitido: ${socioData.nombre}`);
      } else {
        setEstadoSocio('vencido');
        toast.warning(`Membresía Vencida: ${socioData.nombre}`);
      }
    } catch (err) {
      console.error('Error al buscar socio:', err);
      const msg = err.response?.data?.error || err.response?.data?.message || 'Error al consultar socio.';
      toast.error(msg);
      handleResetCheckIn();
    }
  };

  const handleResetCheckIn = () => {
    setSocioActual(null);
    setEstadoSocio('idle');
  };

  // 4. Recepción de QR desde la cámara
  const handleQrScanned = (token) => {
    setIsScannerOpen(false);
    handleBuscar(token);
  };

  // 5. Manejador post-cierre que resetea la caja instantáneamente en memoria y sincroniza con el backend
  const handleCierreCajaExitoso = async () => {
    // 1. Reseteo visual instantáneo a ceros
    setResumenCorte({
      total_general: 0,
      total_caja: 0,
      total_efectivo: 0,
      total_transferencia: 0,
      total_ventas: 0,
      ventas: [],
    });

    handleResetCheckIn();

    // 2. Revalidación con el backend para sincronizar estado
    try {
      await recargarCaja();
    } catch (error) {
      console.error('Error al revalidar caja tras cierre:', error);
    }
  };

  if (loadingInicial) {
    return (
      <div className="min-h-screen bg-[#070D18] flex flex-col items-center justify-center text-white p-4">
        <Loader2 className="w-10 h-10 text-[#00D2FF] animate-spin mb-4" />
        <p className="text-base font-bold tracking-wide">Iniciando Terminal de Recepción...</p>
        <p className="text-xs text-slate-400 mt-1">Conectando con el inventario y arqueo de caja</p>
      </div>
    );
  }

  return (
    <div className="h-screen max-h-screen flex flex-col bg-[#0B111E] text-white overflow-hidden select-none">
      {/* 1. Header fijo de turno */}
      <RecepcionTopBar
        resumen={resumenCorte}
        onCerrarTurno={() => setIsCierreModalOpen(true)}
      />

      {/* 2. Área principal dividida a dos columnas ajustada a la altura restante */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 min-h-0 overflow-hidden">
        
        {/* Columna Izquierda (Acceso y Socios - 5 columnas) */}
        <div className="lg:col-span-5 flex flex-col justify-between h-full min-h-0">
          {/* Zona Superior: Input de búsqueda/escáner + Tarjeta de Validación */}
          <div className="flex-1 flex flex-col min-h-0 space-y-3">
            <CheckInSearchInput
              estadoSocio={estadoSocio}
              onBuscar={handleBuscar}
              onAbrirCamara={() => setIsScannerOpen(true)}
              onReset={handleResetCheckIn}
              autoFocusActivo={!algunModalAbierto}
            />
            
            {/* Contenedor de la Tarjeta o Terminal Lista con scroll interno solo si es requerido */}
            <div className="flex-1 min-h-0 flex flex-col">
              <CheckInDisplay
                socio={socioActual}
                onReset={handleResetCheckIn}
                onRenovar={(socio) => {
                  setSocioParaRenovar(socio || socioActual);
                  setIsRenovarModalOpen(true);
                }}
                onVisita={(socioVisita) => {
                  setSocioParaVisita(socioVisita || socioActual);
                  setIsVisitaModalOpen(true);
                }}
                pausado={algunModalAbierto}
              />
            </div>
          </div>

          {/* Zona Inferior: Botones de Acción Rápida siempre visibles */}
          <div className="pt-3 space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsNuevoSocioModalOpen(true)}
              className="w-full py-3 rounded-2xl bg-[#0066FF] hover:bg-[#0055D4] active:scale-[0.99] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/10"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Nuevo Socio (Cobro Inicial)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSocioParaVisita(null);
                setIsVisitaModalOpen(true);
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] active:scale-[0.99] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-500/10"
            >
              <Ticket className="w-4 h-4" />
              <span>🎟️ Cobro de Visita General ($50 MXN)</span>
            </button>
          </div>
        </div>

        {/* Columna Derecha (POS y Ventas - 7 columnas) */}
        <div className="lg:col-span-7 flex flex-col h-full min-h-0 space-y-4">
          {/* Catálogo de Productos con altura controlada */}
          <div className="flex-1 min-h-0 flex flex-col bg-[#162032]/40 border border-[#24324D] rounded-3xl p-4">
            <div className="flex-1 min-h-0">
              <POSGrid
                productos={catalogos.productos}
                isLoading={loadingPOS}
                onSelect={(prod) => {
                  setProductoSeleccionado(prod);
                  setIsVentaModalOpen(true);
                }}
                onSelectProducto={(prod) => {
                  setProductoSeleccionado(prod);
                  setIsVentaModalOpen(true);
                }}
              />
            </div>
          </div>

          {/* Feed de Últimas Ventas con altura máxima y scroll estilizado */}
          <div className="h-[220px] shrink-0 bg-[#162032]/40 border border-[#24324D] rounded-3xl p-4 flex flex-col">
            <UltimasVentasFeed ventas={resumenCorte?.ventas || []} />
          </div>
        </div>

      </div>

      {/* 3. Modales Operativos con Sincronización onSuccess */}
      {/* Scanner QR WebRTC */}
      {isScannerOpen && (
        <ScannerCamaraModal
          isOpen={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          onScanSuccess={handleQrScanned}
          onScan={handleQrScanned}
        />
      )}

      {/* Registro de Nuevo Socio */}
      {isNuevoSocioModalOpen && (
        <NuevoSocioModal
          isOpen={isNuevoSocioModalOpen}
          onClose={() => setIsNuevoSocioModalOpen(false)}
          planes={catalogos.planes}
          onSuccess={async (nuevoSocio) => {
            await recargarCaja();
            await cargarCatalogos();
            if (nuevoSocio) {
              setSocioActual(nuevoSocio);
              setEstadoSocio('activo');
            }
          }}
          onAbrirRenovacion={(socioExistente) => {
            setIsNuevoSocioModalOpen(false);
            if (socioExistente) {
              setSocioParaRenovar(socioExistente);
              setIsRenovarModalOpen(true);
            }
          }}
        />
      )}

      {/* Renovación de Membresía */}
      {isRenovarModalOpen && (
        <RenovarMembresiaModal
          isOpen={isRenovarModalOpen}
          onClose={() => {
            setIsRenovarModalOpen(false);
            setSocioParaRenovar(null);
          }}
          socio={socioParaRenovar}
          planes={catalogos.planes}
          onSuccess={async (socioActualizado) => {
            await recargarCaja();
            if (socioActualizado) {
              setSocioActual(socioActualizado);
              setEstadoSocio('activo');
            } else {
              handleResetCheckIn();
            }
            setSocioParaRenovar(null);
          }}
        />
      )}

      {/* Cobro de Visita / Pase por Día */}
      {isVisitaModalOpen && (
        <CobroVisitaModal
          isOpen={isVisitaModalOpen}
          onClose={() => {
            setIsVisitaModalOpen(false);
            setSocioParaVisita(null);
          }}
          onSuccess={async () => {
            await recargarCaja();
            handleResetCheckIn();
          }}
          socio={socioParaVisita}
        />
      )}

      {/* Venta Rápida de Producto */}
      {isVentaModalOpen && (
        <VentaProductoModal
          isOpen={isVentaModalOpen}
          onClose={() => {
            setIsVentaModalOpen(false);
            setProductoSeleccionado(null);
          }}
          producto={productoSeleccionado}
          onSuccess={async () => {
            await recargarCaja();
            await cargarCatalogos();
          }}
        />
      )}

      {/* Cierre de Caja y Congelación de Turno */}
      {isCierreModalOpen && (
        <CierreCajaModal
          isOpen={isCierreModalOpen}
          onClose={() => setIsCierreModalOpen(false)}
          onSuccess={handleCierreCajaExitoso}
          resumen={resumenCorte}
        />
      )}
    </div>
  );
}
