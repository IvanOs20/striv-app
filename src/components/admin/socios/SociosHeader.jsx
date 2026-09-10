import { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

/**
 * Encabezado del módulo Padrón de Socios
 * Muestra el título, contadores dinámicos de vigentes/vencidos y barra de búsqueda con debounce.
 *
 * @param {{
 *   conteoVigentes: number,
 *   conteoVencidos: number,
 *   tieneSocios: boolean,
 *   onBusquedaChange: (termino: string) => void
 * }} props
 */
export default function SociosHeader({
  conteoVigentes = 0,
  conteoVencidos = 0,
  tieneSocios = false,
  onBusquedaChange,
}) {
  const [texto, setTexto] = useState('');
  const debounceTimerRef = useRef(null);

  const handleInputChange = (e) => {
    const valor = e.target.value;
    setTexto(valor);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      onBusquedaChange(valor);
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const textoSubtitulo = tieneSocios
    ? `${conteoVigentes} vigentes · ${conteoVencidos} vencidos`
    : 'Sin socios registrados';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      {/* Lado izquierdo: Título y contadores */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
          Padrón de Socios
        </h1>
        <p
          className={`text-sm mt-1 ${
            tieneSocios ? 'text-slate-400 font-medium' : 'text-slate-500 font-normal'
          }`}
        >
          {textoSubtitulo}
        </p>
      </div>

      {/* Lado derecho: Buscador con debounce */}
      <div className="relative w-full sm:w-72">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={texto}
          onChange={handleInputChange}
          placeholder="Buscar por nombre o teléfono..."
          className="w-full bg-[#162032] border border-[#24324D] text-white placeholder:text-slate-500 rounded-xl pl-10 pr-4 py-2 text-sm focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] outline-none transition-all"
        />
      </div>
    </div>
  );
}
