import { useRef, useEffect } from 'react';
import { QrCode, Camera } from 'lucide-react';

/**
 * Barra de búsqueda y captura de credenciales para Check-in
 * Diseñada para escáner físico de alta velocidad (Enter inmediato),
 * limpia el input tras cada búsqueda y mantiene el foco activo.
 *
 * @param {{
 *   onBuscar: (termino: string) => void,
 *   onAbrirCamara: () => void,
 *   disabled?: boolean,
 *   estadoSocio?: string,
 *   onReset?: () => void
 * }} props
 */
export default function CheckInSearchInput({
  onBuscar,
  onAbrirCamara,
  disabled = false,
  estadoSocio = 'idle',
}) {
  const inputRef = useRef(null);

  // Mantener autofocus permanente en el input al montar y tras cada cambio de estado
  useEffect(() => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  }, [disabled, estadoSocio]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const valor = inputRef.current?.value?.trim();
    
    if (!valor) return;

    // 1. Ejecutar la búsqueda hacia el componente padre
    onBuscar(valor);

    // 2. Limpiar el valor del input inmediatamente para el próximo escaneo
    if (inputRef.current) {
      inputRef.current.value = '';
    }

    // 3. Re-enfocar el cursor en el input
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full select-none">
      <div className="relative flex items-center">
        {/* Icono de lector QR */}
        <div className="absolute left-3.5 flex items-center pointer-events-none text-slate-400">
          <QrCode className="w-5 h-5 text-[#00D2FF]" />
        </div>

        {/* Input con autofocus continuo */}
        <input
          ref={inputRef}
          type="text"
          autoFocus
          disabled={disabled}
          placeholder="Escanear QR o buscar por nombre / teléfono..."
          className="w-full bg-[#0B111E] border border-[#24324D] focus:border-[#00D2FF] rounded-2xl pl-11 pr-24 py-3 text-sm text-white placeholder-slate-500 shadow-inner focus:outline-none transition-all"
        />

        {/* Botón lateral para abrir cámara WebRTC */}
        <div className="absolute right-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAbrirCamara}
            title="Escanear con la cámara"
            className="p-1.5 rounded-xl bg-[#162032] border border-[#24324D] text-slate-400 hover:text-white hover:border-[#00D2FF]/50 transition-colors cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#00D2FF]" />
          </button>
        </div>
      </div>
    </form>
  );
}

