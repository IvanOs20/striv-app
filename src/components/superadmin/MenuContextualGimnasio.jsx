import { useEffect, useRef } from 'react';
import { Pencil, Mail } from 'lucide-react';

/**
 * Menú contextual flotante anclado al botón de tres puntos de cada fila
 * @param {Object} props
 * @param {Object} props.gimnasio - Datos del gimnasio seleccionado
 * @param {() => void} props.onClose - Callback para cerrar el menú
 * @param {() => void} props.onEditar - Callback para abrir modal de edición
 * @param {() => void} props.onReenviar - Callback para reenviar invitación
 * @param {boolean} [props.esUltimaFila] - Determina si se despliega hacia arriba (Dropup)
 */
export default function MenuContextualGimnasio({
  gimnasio,
  onClose,
  onEditar,
  onReenviar,
  esUltimaFila = false,
}) {
  const menuRef = useRef(null);

  // Cierre al hacer clic fuera del menú o presionar ESC
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className={`absolute right-0 w-48 bg-[#162032] border border-[#24324D] rounded-2xl p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 ${
        esUltimaFila ? 'bottom-full mb-2' : 'top-full mt-2'
      }`}
    >
      {/* Encabezado con nombre del gimnasio en mayúsculas pequeñas */}
      <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-[#24324D]/60 mb-1 truncate text-left">
        {gimnasio?.nombre || 'GIMNASIO'}
      </div>

      {/* Opción 1: Editar Datos */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onEditar();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-[#0B111E] rounded-xl transition-colors text-left cursor-pointer"
      >
        <Pencil className="w-3.5 h-3.5 text-cyan-400" />
        <span>Editar datos</span>
      </button>

      {/* Opción 2: Reenviar Invitación */}
      <button
        type="button"
        onClick={() => {
          onClose();
          onReenviar();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-200 hover:text-white hover:bg-[#0B111E] rounded-xl transition-colors text-left cursor-pointer"
      >
        <Mail className="w-3.5 h-3.5 text-purple-400" />
        <span>Reenviar invitación</span>
      </button>
    </div>
  );
}
