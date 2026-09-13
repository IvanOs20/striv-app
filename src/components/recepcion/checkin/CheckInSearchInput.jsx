import { useRef, useEffect, useCallback } from 'react';
import { QrCode, Camera } from 'lucide-react';

export default function CheckInSearchInput({
  onBuscar,
  onAbrirCamara,
  disabled = false,
  estadoSocio = 'idle',
  autoFocusActivo = true,
}) {
  const inputRef = useRef(null);

  // Comprueba si el foco está en otro elemento editable
  const estaEnElementoEditable = () => {
    const activeEl = document.activeElement;
    return Boolean(
      activeEl &&
      activeEl !== inputRef.current &&
      (activeEl.tagName === 'INPUT' ||
       activeEl.tagName === 'TEXTAREA' ||
       activeEl.tagName === 'SELECT' ||
       activeEl.isContentEditable)
    );
  };

  // Reenfoque seguro respetando otros campos y selección de texto
  const enfocarSeguro = useCallback(() => {
    if (!disabled && autoFocusActivo && inputRef.current) {
      if (estaEnElementoEditable()) return;
      if (window.getSelection()?.toString().length > 0) return;

      inputRef.current.focus();
    }
  }, [disabled, autoFocusActivo]);

  // Capa 1 y 2: Sincronización al montar, cambios de estado o cierre de modales
  useEffect(() => {
    enfocarSeguro();
  }, [disabled, estadoSocio, autoFocusActivo, enfocarSeguro]);

  // Capa 3: Interceptor global de hardware cuando el foco está en el body o área neutra
  useEffect(() => {
    if (disabled || !autoFocusActivo) return;

    const handleKeyDownGlobal = (e) => {
      // Ignora atajos del sistema, teclas de función y navegación
      if (e.ctrlKey || e.altKey || e.metaKey || e.key === 'Tab' || e.key === 'Escape') return;
      if (estaEnElementoEditable()) return;

      // Si se presiona una tecla imprimible (primer caracter del escáner)
      if (document.activeElement !== inputRef.current && e.key.length === 1) {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDownGlobal);
    return () => window.removeEventListener('keydown', handleKeyDownGlobal);
  }, [disabled, autoFocusActivo]);

  // Manejador de Blur con retardo de seguridad para resolución de clics en botones
  const handleBlur = () => {
    if (!autoFocusActivo || disabled) return;

    setTimeout(() => {
      enfocarSeguro();
    }, 80);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const valor = inputRef.current?.value?.trim();
    if (!valor) return;

    onBuscar(valor);

    if (inputRef.current) {
      inputRef.current.value = '';
    }
    enfocarSeguro();
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full select-none">
      <div className="relative flex items-center">
        <div className="absolute left-3.5 flex items-center pointer-events-none text-slate-400">
          <QrCode className="w-5 h-5 text-[#00D2FF]" />
        </div>

        <input
          ref={inputRef}
          type="text"
          autoFocus
          autoComplete="off"
          disabled={disabled}
          onBlur={handleBlur}
          placeholder="Escanear QR o buscar por nombre / teléfono..."
          className="w-full bg-[#0B111E] border border-[#24324D] focus:border-[#00D2FF] rounded-2xl pl-11 pr-24 py-3 text-sm text-white placeholder-slate-500 shadow-inner focus:outline-none transition-all"
        />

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
