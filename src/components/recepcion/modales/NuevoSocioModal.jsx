import { useState } from 'react';
import { X, Loader2, Copy, Check, Share2, UserCheck, AlertTriangle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { recepcionApi } from '../../../api/recepcion.api';

/**
 * Modal para registrar un nuevo socio con cobro de membresía,
 * entrega de carnet digital y resolución de conflicto de socio duplicado (HTTP 409).
 *
 * @param {{
 *   isOpen: boolean,
 *   planes: Array<object>,
 *   onClose: () => void,
 *   onSuccess?: (data: object) => void,
 *   onSocioCreado?: (data: object) => void,
 *   onAbrirRenovacion?: (socio: object) => void,
 *   onRenovarSocioExistente?: (socio: object) => void
 * }} props
 */
export default function NuevoSocioModal({
  isOpen,
  planes = [],
  onClose,
  onSuccess,
  onSocioCreado,
  onAbrirRenovacion,
  onRenovarSocioExistente,
}) {
  if (!isOpen) return null;

  const handleSuccess = onSuccess || onSocioCreado;
  const handleAbrirRenovacion = onAbrirRenovacion || onRenovarSocioExistente;

  return (
    <NuevoSocioModalContent
      planes={planes}
      onClose={onClose}
      onSuccess={handleSuccess}
      onAbrirRenovacion={handleAbrirRenovacion}
    />
  );
}

function NuevoSocioModalContent({
  planes = [],
  onClose,
  onSuccess,
  onAbrirRenovacion,
}) {
  const listaPlanes = Array.isArray(planes) ? planes : [];
  const planesActivos = listaPlanes.filter((p) => p.activo !== false);

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [planIdSeleccionado, setPlanIdSeleccionado] = useState(null);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socioExitoso, setSocioExitoso] = useState(null);
  const [duplicadoConflict, setDuplicadoConflict] = useState(null);
  const [copiado, setCopiado] = useState(false);

  // Derivación directa y segura del plan seleccionado
  const planSeleccionado =
    planesActivos.find((p) => String(p.id) === String(planIdSeleccionado)) ||
    planesActivos[0] ||
    null;

  const precioCobro = Number(planSeleccionado?.precio || 0).toLocaleString('es-MX');

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      toast.error('El nombre completo es obligatorio');
      return;
    }

    if (!planSeleccionado) {
      toast.error('Selecciona un plan de membresía');
      return;
    }

    try {
      setIsSubmitting(true);
      setDuplicadoConflict(null);

      const res = await recepcionApi.registrarNuevoSocio({
        nombre: nombreLimpio,
        telefono: telefono ? telefono.replace(/\D/g, '') : null,
        plan_id: planSeleccionado.id,
        metodo_pago: metodoPago,
      });

      // Desempaquetar considerando la convención Axios y el contrato de la API
      const nuevoSocio = res?.data?.socio || res?.socio || res?.data?.data?.socio || res?.data;

      if (!nuevoSocio) {
        throw new Error('No se recibieron los datos del socio creado.');
      }

      toast.success(`Socio "${nuevoSocio?.nombre || nombreLimpio}" registrado con éxito`);
      setSocioExitoso(nuevoSocio);

      if (typeof onSuccess === 'function') {
        onSuccess(nuevoSocio);
      }
    } catch (err) {
      console.error('Error al registrar nuevo socio:', err);
      const isConflict =
        err.response?.status === 409 ||
        err.response?.data?.codigo === 'SOCIO_YA_EXISTE';

      const socioExistente =
        err.response?.data?.data?.socio_existente ||
        err.response?.data?.socio_existente;

      if (isConflict && socioExistente) {
        const msg =
          err.response?.data?.error ||
          err.response?.data?.mensaje ||
          `El teléfono ya pertenece a ${socioExistente.nombre}.`;

        setDuplicadoConflict({
          socio: socioExistente,
          mensaje: msg,
        });
        toast.warning(`El teléfono ya pertenece a ${socioExistente.nombre}.`);
        return;
      }

      const msg =
        err.response?.data?.mensaje ||
        err.response?.data?.error ||
        err.message ||
        'No fue posible registrar al socio. Verifica los datos.';
      toast.error('Error al registrar socio', { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const urlCarnet =
    socioExitoso?.carnet_url ||
    (socioExitoso?.token_qr
      ? `${window.location.origin}/socio/${socioExitoso.token_qr}`
      : '');

  const handleCopiarEnlace = async () => {
    if (!urlCarnet) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(urlCarnet);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = urlCarnet;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiado(true);
      toast.success('Enlace de carnet copiado al portapapeles');
      setTimeout(() => setCopiado(false), 2500);
    } catch (err) {
      console.error('Error al copiar al portapapeles:', err);
    }
  };

  // Sanitización y generación directa de URL para WhatsApp
  const telefonoLimpio = String(socioExitoso?.telefono || telefono || '').replace(/\D/g, '');
  const telefonoInternacional = telefonoLimpio.length === 10 ? `52${telefonoLimpio}` : telefonoLimpio;
  const mensajeWhatsApp = encodeURIComponent(
    `¡Hola ${socioExitoso?.nombre || nombre}! Bienvenido a nuestro gimnasio. Aquí tienes tu carnet digital con tu código QR para ingresar:\n\n${urlCarnet}`
  );
  const whatsappUrl = telefonoInternacional && telefonoInternacional.length >= 10
    ? `https://wa.me/${telefonoInternacional}?text=${mensajeWhatsApp}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-hidden animate-in fade-in duration-150">
      {/* Tarjeta del Modal: Altura máxima protegida y sin scroll exterior */}
      <div
        className="w-full max-w-md bg-[#162032] border border-[#24324D] rounded-3xl p-6 shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden text-left select-none animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-nuevo-socio"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-3 border-b border-[#24324D] shrink-0">
          <div>
            <h2
              id="modal-titulo-nuevo-socio"
              className="text-lg font-bold text-white flex items-center gap-1.5"
            >
              <span>+ Nuevo Socio</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Registro y cobro inicial</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#0B111E] transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Vista Post-Registro con Carnet Digital */}
        {socioExitoso ? (
          <div className="mt-4 flex-1 flex flex-col min-h-0 overflow-y-auto custom-scrollbar space-y-3.5 pr-1">
            <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-2xl text-center space-y-2 shrink-0">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-[#10B981] flex items-center justify-center mx-auto shadow-[0_0_12px_rgba(16,185,129,0.3)]">
                <UserCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">
                ¡Membresía Activada!
              </h3>
              <p className="text-xs text-slate-300">
                Se registró el cobro de <span className="font-bold text-white font-mono">${precioCobro} MXN</span> para{' '}
                <span className="font-semibold text-emerald-400">{socioExitoso?.nombre || nombre}</span>.
              </p>
            </div>

            {/* Caja de Carnet Digital */}
            <div className="bg-[#0B111E] border border-[#24324D] rounded-xl p-3.5 space-y-2.5 shrink-0">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                CARNET DIGITAL DE ACCESO
              </span>
              <input
                type="text"
                readOnly
                value={urlCarnet}
                className="w-full bg-[#0B111E] border border-[#24324D] text-cyan-400 font-mono text-xs px-3.5 py-2.5 rounded-xl outline-none select-all"
              />

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopiarEnlace}
                  className="py-2.5 px-3 rounded-xl bg-[#162032] border border-[#24324D] hover:bg-[#24324D] text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  {copiado ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-400" />
                      <span>Copiar Enlace</span>
                    </>
                  )}
                </button>

                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs transition-all"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="flex-1 bg-slate-800/40 border border-slate-700/40 text-slate-500 font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs cursor-not-allowed opacity-60"
                    title="No se registró teléfono para este socio"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Sin Teléfono</span>
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full mt-2 bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold py-3 px-4 rounded-xl text-xs transition-all cursor-pointer shadow-lg shadow-blue-500/15 shrink-0"
            >
              Listo / Cerrar
            </button>
          </div>
        ) : duplicadoConflict ? (
          /* 2. Vista de Conflicto de Duplicado (HTTP 409) */
          <div className="mt-4 flex-1 flex flex-col space-y-4 animate-in fade-in duration-150">
            <div className="p-4 bg-amber-950/40 border-2 border-amber-500/50 rounded-2xl text-left space-y-3 shadow-lg shadow-amber-950/40">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Socio ya Registrado
                  </h3>
                  <p className="text-xs text-amber-200/90 mt-0.5 leading-relaxed">
                    {duplicadoConflict.mensaje || `El teléfono ya pertenece a un socio existente.`}
                  </p>
                </div>
              </div>

              {/* Ficha del Socio Existente */}
              <div className="bg-[#0B111E] border border-[#24324D] rounded-xl p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-white block truncate">
                    {duplicadoConflict.socio?.nombre}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                    <span>ID #{String(duplicadoConflict.socio?.id || '0000').slice(-4)}</span>
                    {duplicadoConflict.socio?.telefono && <span>· Tel: {duplicadoConflict.socio.telefono}</span>}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30 shrink-0">
                  {duplicadoConflict.socio?.estado || 'Registrado'}
                </span>
              </div>
            </div>

            {/* Acciones de Resolución de Conflicto */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (typeof onAbrirRenovacion === 'function') {
                    onAbrirRenovacion(duplicadoConflict.socio);
                  }
                  onClose();
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0055D4] active:scale-[0.99] text-white font-bold text-xs tracking-wide transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Renovar Membresía de este Socio</span>
              </button>

              <button
                type="button"
                onClick={() => setDuplicadoConflict(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0B111E] hover:bg-[#162032] border border-[#24324D] text-slate-300 font-semibold text-xs transition-colors cursor-pointer text-center"
              >
                Corregir Teléfono / Reintentar
              </button>
            </div>
          </div>
        ) : (
          /* 3. Formulario Normal de Registro */
          <form onSubmit={handleSubmit} className="mt-4 flex-1 flex flex-col min-h-0 space-y-3.5">
            {/* Campos de texto compactos */}
            <div className="shrink-0">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Nombre Completo *
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Ana Beltrán Morales"
                disabled={isSubmitting}
                className="w-full bg-[#0B111E] border border-[#24324D] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                autoFocus
              />
            </div>

            <div className="shrink-0">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Teléfono (10 dígitos)
              </label>
              <input
                type="tel"
                maxLength={10}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
                placeholder="Ej. 5512345678"
                disabled={isSubmitting}
                className="w-full bg-[#0B111E] border border-[#24324D] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            {/* SECCIÓN DE PLANES CON ALTURA ACOTADA Y SCROLLBAR MODERNO */}
            <div className="flex flex-col min-h-0 shrink-0">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Plan a Contratar *
              </label>

              {/* Contenedor delimitado: max-h fijo, scroll interno delgado */}
              {planesActivos.length === 0 ? (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-center">
                  <p className="text-xs font-semibold text-amber-300">
                    No hay planes de membresía activos.
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Solicita al administrador crearlos en el panel.
                  </p>
                </div>
              ) : (
                <div className="max-h-[160px] overflow-y-auto pr-1.5 custom-scrollbar">
                  <div className="grid grid-cols-2 gap-2">
                    {planesActivos.map((plan) => {
                      const seleccionado = String(plan.id) === String(planSeleccionado?.id);
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setPlanIdSeleccionado(plan.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            seleccionado
                              ? 'border-[#0066FF] bg-[#0066FF]/15 shadow-sm shadow-blue-500/20'
                              : 'border-[#24324D] bg-[#0B111E]/70 hover:border-slate-500 hover:bg-[#0B111E]'
                          }`}
                        >
                          <span className="font-semibold text-white text-xs truncate block w-full">
                            {plan.nombre}
                          </span>
                          <span className="font-mono text-xs font-bold text-emerald-400 mt-1">
                            ${Number(plan.precio).toLocaleString('es-MX')} <span className="text-[10px] text-slate-400 font-sans">MXN</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Selector de Método de Pago */}
            <div className="shrink-0 pt-1">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Método de Pago *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMetodoPago('efectivo')}
                  className={`py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    metodoPago === 'efectivo'
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                      : 'border-[#24324D] bg-[#0B111E] text-slate-400 hover:text-white'
                  }`}
                >
                  💵 Efectivo
                </button>
                <button
                  type="button"
                  onClick={() => setMetodoPago('transferencia')}
                  className={`py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    metodoPago === 'transferencia'
                      ? 'border-purple-500/50 bg-purple-500/10 text-purple-400'
                      : 'border-[#24324D] bg-[#0B111E] text-slate-400 hover:text-white'
                  }`}
                >
                  📱 Transferencia
                </button>
              </div>
            </div>

            {/* Botón Submit de Cobro */}
            <div className="pt-2 shrink-0">
              <button
                type="submit"
                disabled={isSubmitting || !planSeleccionado}
                className="w-full py-3 rounded-xl bg-[#0066FF] hover:bg-[#0052cc] active:scale-[0.99] text-white font-bold text-xs tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-blue-500/15 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registrando...</span>
                  </>
                ) : (
                  <span>
                    Registrar Socio · Cobrar ${precioCobro} MXN
                  </span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
