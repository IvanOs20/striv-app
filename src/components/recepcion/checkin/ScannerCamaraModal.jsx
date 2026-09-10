import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, Camera, AlertCircle } from 'lucide-react';

export default function ScannerCamaraModal({ isOpen, onClose, onScanSuccess, onScan }) {
  const [errorCamara, setErrorCamara] = useState(null);
  const scannerRef = useRef(null);
  const isStoppingRef = useRef(false);
  const hasScannedRef = useRef(false);
  const handleSuccessCallback = onScanSuccess || onScan;

  useEffect(() => {
    if (!isOpen) return;

    const elementId = 'reader-webrtc-camera';
    isStoppingRef.current = false;
    hasScannedRef.current = false;

    const html5QrCode = new Html5Qrcode(elementId, {
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      verbose: false,
    });
    scannerRef.current = html5QrCode;

    const config = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0,
    };

    const handleSuccess = async (decodedText) => {
      // Evitar múltiples lecturas concurrentes del mismo disparo
      if (hasScannedRef.current || isStoppingRef.current) return;
      hasScannedRef.current = true;
      isStoppingRef.current = true;

      // Detener cámara de forma segura
      try {
        if (html5QrCode.isScanning) {
          await html5QrCode.stop();
        }
      } catch (err) {
        console.warn('Advertencia al detener escáner tras detección:', err);
      } finally {
        // Extraer token si viene en formato URL completa
        const tokenLimpio = decodedText.includes('/')
          ? decodedText.split('/').filter(Boolean).pop()
          : decodedText;

        if (typeof handleSuccessCallback === 'function') {
          handleSuccessCallback(tokenLimpio.trim());
        }
        onClose();
      }
    };

    const handleError = () => {
      // Ignorar errores frame a frame mientras busca el QR
    };

    // Iniciar con cámara trasera preferente; si falla, fallback a cualquier cámara
    html5QrCode
      .start({ facingMode: 'environment' }, config, handleSuccess, handleError)
      .catch(() => {
        html5QrCode
          .start({ facingMode: 'user' }, config, handleSuccess, handleError)
          .catch((err) => {
            console.error('Error al inicializar cámara:', err);
            setErrorCamara(
              'No se pudo acceder a la cámara. Asegúrate de otorgar permisos en tu navegador.'
            );
          });
      });

    // Limpieza estricta al desmontar el modal
    return () => {
      if (scannerRef.current && !isStoppingRef.current) {
        isStoppingRef.current = true;
        try {
          if (scannerRef.current.isScanning) {
            scannerRef.current
              .stop()
              .catch((err) => console.warn('Cierre controlado de cámara:', err))
              .finally(() => {
                try {
                  scannerRef.current.clear();
                } catch {
                  /* ignorar limpieza de DOM */
                }
              });
          } else {
            try {
              scannerRef.current.clear();
            } catch {
              /* ignorar */
            }
          }
        } catch (err) {
          console.warn('Error en bloque cleanup:', err);
        }
      }
    };
  }, [isOpen, onClose, handleSuccessCallback]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#162032] border border-[#24324D] rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center">
        {/* Encabezado */}
        <div className="w-full flex items-center justify-between pb-4 border-b border-[#24324D]">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <Camera className="w-5 h-5 text-cyan-400" />
            <span>Escanear Código QR</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#0B111E] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensaje de error de permisos */}
        {errorCamara ? (
          <div className="my-8 p-4 rounded-2xl bg-red-950/40 border border-red-500/40 text-red-200 text-xs flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />
            <span>{errorCamara}</span>
          </div>
        ) : (
          /* Visor de Video WebRTC */
          <div className="w-full flex flex-col items-center my-4 relative">
            <div
              id="reader-webrtc-camera"
              className="w-[280px] h-[280px] rounded-2xl overflow-hidden bg-black border border-[#24324D]"
            />
            <p className="text-xs text-slate-400 text-center mt-3">
              Apunta la cámara al carnet digital o pantalla del socio.
            </p>
          </div>
        )}

        {/* Botón inferior para cancelar */}
        <button
          type="button"
          onClick={onClose}
          className="w-full mt-2 bg-[#0B111E] border border-[#24324D] hover:bg-[#1E293B] text-slate-300 font-semibold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
        >
          Cerrar Cámara
        </button>
      </div>
    </div>
  );
}
