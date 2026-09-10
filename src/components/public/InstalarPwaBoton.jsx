import React, { useState, useEffect } from 'react';
import { Smartphone, Share, PlusSquare, X } from 'lucide-react';

/**
 * Botón para Guardar / Instalar el Carnet Digital en la Pantalla de Inicio
 * Compatible con Android (beforeinstallprompt) e iOS Safari (instrucciones de compartir)
 */
export default function InstalarPwaBoton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIOSTooltip, setShowIOSTooltip] = useState(false);

  // Inicialización directa y limpia de estado PWA / Standalone
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  });

  // Detección de iOS
  const [isIOS] = useState(() => {
    if (typeof window === 'undefined') return false;
    const userAgent = window.navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(userAgent);
  });

  useEffect(() => {
    // Escuchar evento de instalación PWA en Android/Chrome
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleClick = async () => {
    if (isIOS) {
      setShowIOSTooltip(true);
      return;
    }

    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      // Si no es iOS y no hay prompt nativo disponible (ej. navegador de escritorio o ya soportado)
      setShowIOSTooltip(true);
    }
  };

  if (isInstalled) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="w-full max-w-sm mt-4 bg-[#162032] border border-[#24324D] hover:bg-[#1E293B] active:scale-[0.98] text-slate-200 font-semibold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-lg transition-all cursor-pointer select-none"
      >
        <Smartphone className="w-4 h-4 text-[#00D2FF]" />
        <span>Guardar en Pantalla de Inicio</span>
      </button>

      {/* Modal / Tooltip de Instrucciones para iOS Safari / Navegadores Móviles */}
      {showIOSTooltip && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowIOSTooltip(false)}
        >
          <div
            className="w-full max-w-sm bg-[#162032] border border-[#24324D] rounded-3xl p-6 shadow-2xl text-left animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#24324D]/60">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#00D2FF]" />
                <span>Agregar a Pantalla de Inicio</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSTooltip(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                aria-label="Cerrar instrucciones"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0F172A] border border-[#24324D]">
                <div className="w-6 h-6 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-[#00D2FF] shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  Presiona el botón <span className="text-white font-bold inline-flex items-center gap-1">Compartir <Share className="w-3.5 h-3.5 inline text-[#00D2FF]" /></span> en la barra de tu navegador.
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0F172A] border border-[#24324D]">
                <div className="w-6 h-6 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-[#00D2FF] shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  Desplázate hacia abajo y selecciona <span className="text-white font-bold inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline text-emerald-400" /> "Agregar a inicio"</span>.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIOSTooltip(false)}
              className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition-all cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
