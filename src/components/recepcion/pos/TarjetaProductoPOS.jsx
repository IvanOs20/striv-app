import { Droplet, Coffee, Zap, Dumbbell, Lock, Package, Pill } from 'lucide-react';

/**
 * Obtiene el icono representativo según el nombre del producto
 */
function getIconoProducto(nombre = '') {
  const n = nombre.toLowerCase();
  if (n.includes('agua') || n.includes('bebida') || n.includes('isotónica') || n.includes('gatorade')) {
    return <Droplet className="w-5 h-5 text-cyan-400" />;
  }
  if (n.includes('proteína') || n.includes('whey') || n.includes('shake') || n.includes('shaker') || n.includes('café')) {
    return <Coffee className="w-5 h-5 text-amber-400" />;
  }
  if (n.includes('pre-workout') || n.includes('creatina') || n.includes('amino') || n.includes('bcaa')) {
    return <Pill className="w-5 h-5 text-rose-400" />;
  }
  if (n.includes('barra') || n.includes('energética') || n.includes('snack') || n.includes('red bull')) {
    return <Zap className="w-5 h-5 text-yellow-400" />;
  }
  if (n.includes('guante') || n.includes('cinturón') || n.includes('cuerda') || n.includes('straps')) {
    return <Dumbbell className="w-5 h-5 text-emerald-400" />;
  }
  if (n.includes('casillero') || n.includes('candado') || n.includes('toalla')) {
    return <Lock className="w-5 h-5 text-purple-400" />;
  }
  return <Package className="w-5 h-5 text-blue-400" />;
}

/**
 * Tarjeta táctil de producto para el Punto de Venta rápido en mostrador
 *
 * @param {{
 *   producto: {
 *     id: string|number,
 *     nombre: string,
 *     precio: number|string,
 *     stock: number
 *   },
 *   onSelect: (producto: object) => void
 * }} props
 */
export default function TarjetaProductoPOS({ producto, onSelect }) {
  const stockNum = Number(producto.stock || 0);
  const agotado = stockNum <= 0;
  const precioFormateado = Number(producto.precio || 0).toLocaleString('es-MX');
  const icono = getIconoProducto(producto.nombre);

  const handleClick = () => {
    if (!agotado) {
      onSelect(producto);
    }
  };

  return (
    <div
      role="button"
      tabIndex={agotado ? -1 : 0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !agotado) {
          e.preventDefault();
          handleClick();
        }
      }}
      className={`min-h-[125px] bg-[#162032] border rounded-2xl p-3 flex flex-col justify-between text-left select-none transition-all shadow-md ${
        agotado
          ? 'opacity-40 border-red-500/20 cursor-not-allowed'
          : 'border-[#24324D] hover:border-[#00D2FF]/50 hover:bg-[#162032]/80 active:scale-95 cursor-pointer'
      }`}
    >
      {/* Fila Superior: Icono y Badge de Stock */}
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 rounded-lg bg-[#0B111E] border border-[#24324D] flex items-center justify-center shrink-0">
          {icono}
        </div>

        {agotado ? (
          <span className="text-[10px] font-bold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">
            Agotado
          </span>
        ) : stockNum <= 5 ? (
          <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full font-mono">
            +{stockNum}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-[#00D2FF] bg-[#00D2FF]/10 border border-[#00D2FF]/20 px-2 py-0.5 rounded-full font-mono">
            +{stockNum}
          </span>
        )}
      </div>

      {/* Centro: Nombre Completo con Altura Asegurada */}
      <div className="my-1 flex-1 flex items-center min-h-[34px]">
        <h4 className="text-xs lg:text-sm text-slate-100 font-semibold line-clamp-2 leading-tight">
          {producto.nombre}
        </h4>
      </div>

      {/* Fila Inferior: Precio */}
      <div className="pt-1.5 border-t border-[#24324D]/40 flex items-center justify-between">
        <span className="font-mono text-sm lg:text-base font-bold text-white">
          ${precioFormateado}
        </span>
        <span className="text-[10px] text-slate-500 uppercase font-semibold">
          MXN
        </span>
      </div>
    </div>
  );
}
