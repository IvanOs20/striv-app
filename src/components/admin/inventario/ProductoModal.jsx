import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { productosApi } from '../../../api/admin.api';

/**
 * Modal unificado para Crear o Editar un Producto en el Inventario
 *
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   onSuccess: (producto?: object) => void,
 *   productoEditar?: object|null
 * }} props
 */
export default function ProductoModal({
  isOpen,
  onClose,
  onSuccess,
  productoEditar = null,
}) {
  if (!isOpen) return null;

  return (
    <ProductoModalContent
      key={productoEditar?.id || 'nuevo'}
      onClose={onClose}
      onSuccess={onSuccess}
      productoEditar={productoEditar}
    />
  );
}

function ProductoModalContent({ onClose, onSuccess, productoEditar }) {
  const [nombre, setNombre] = useState(productoEditar?.nombre || '');
  const [precio, setPrecio] = useState(
    productoEditar?.precio !== undefined ? String(productoEditar.precio) : ''
  );
  const [stock, setStock] = useState(
    productoEditar?.stock !== undefined ? String(productoEditar.stock) : ''
  );
  const [loading, setLoading] = useState(false);

  const esEdicion = Boolean(productoEditar && productoEditar.id);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    const precioNum = parseFloat(precio);
    const stockNum = parseInt(stock, 10);

    // Validaciones
    if (!nombreLimpio) {
      toast.error('El nombre del producto es obligatorio');
      return;
    }

    if (isNaN(precioNum) || precioNum < 0) {
      toast.error('El precio de venta debe ser un número mayor o igual a 0');
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      toast.error('El stock debe ser un número entero mayor o igual a 0');
      return;
    }

    setLoading(true);

    const payload = {
      nombre: nombreLimpio,
      precio: precioNum,
      stock: stockNum,
    };

    try {
      if (esEdicion) {
        await productosApi.actualizarProducto(productoEditar.id, payload);
        toast.success('Producto e inventario actualizados con éxito.');
      } else {
        await productosApi.crearProducto(payload);
        toast.success('Producto creado exitosamente.');
      }
      if (typeof onSuccess === 'function') {
        onSuccess();
      }
      onClose();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      const errorMsg =
        error.response?.data?.error ||
        error.response?.data?.mensaje ||
        'Error al guardar el producto.';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="bg-[#162032] border border-[#24324D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo-producto"
      >
        {/* Encabezado del Modal */}
        <div className="flex items-center justify-between mb-6">
          <h2
            id="modal-titulo-producto"
            className="text-lg font-bold text-white tracking-tight"
          >
            {esEdicion ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-[#24324D]/50 transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario de Alta / Edición */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Campo: Nombre del Producto */}
          <div>
            <label
              htmlFor="nombre-producto"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              NOMBRE DEL PRODUCTO
            </label>
            <input
              id="nombre-producto"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Proteína Whey 1kg"
              disabled={loading}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
              autoFocus
            />
          </div>

          {/* Campo: Precio de Venta (MXN) */}
          <div>
            <label
              htmlFor="precio-producto"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              PRECIO DE VENTA (MXN)
            </label>
            <input
              id="precio-producto"
              type="number"
              min="0"
              step="0.01"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="Ej. 890"
              disabled={loading}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
            />
          </div>

          {/* Campo: Stock */}
          <div>
            <label
              htmlFor="stock-producto"
              className="block text-xs font-semibold text-slate-400 tracking-wider mb-2 uppercase"
            >
              {esEdicion ? 'STOCK DISPONIBLE' : 'STOCK INICIAL'}
            </label>
            <input
              id="stock-producto"
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="Ej. 20"
              disabled={loading}
              className="w-full bg-[#0B111E] border border-[#24324D] text-white text-sm rounded-xl py-3 px-4 placeholder:text-slate-500 outline-none focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] transition-all disabled:opacity-50"
            />
          </div>

          {/* Footer de Botones */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-[#24324D]/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#00D2FF] text-[#0B111E] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer shadow-[0_0_15px_rgba(0,210,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{esEdicion ? 'Guardando...' : 'Creando...'}</span>
                </>
              ) : (
                <span>{esEdicion ? 'Guardar Cambios' : 'Crear Producto'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
