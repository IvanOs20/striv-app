import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { productosApi } from '../../api/admin.api';
import InventarioHeader from '../../components/admin/inventario/InventarioHeader';
import InventarioTabla from '../../components/admin/inventario/InventarioTabla';
import ProductoModal from '../../components/admin/inventario/ProductoModal';

/**
 * Normaliza y extrae el arreglo de productos desde cualquier estructura de respuesta
 */
function extraerProductos(res) {
  if (Array.isArray(res)) {
    return res;
  }
  if (Array.isArray(res?.data)) {
    return res.data;
  }
  if (Array.isArray(res?.data?.data)) {
    return res.data.data;
  }
  if (Array.isArray(res?.productos)) {
    return res.productos;
  }
  return [];
}

/**
 * Página Principal del Módulo: Inventario de Productos (/admin/inventario)
 * Coordina la carga en tiempo real del inventario desde la API,
 * el conteo de existencias críticas, altas, edición y eliminación definitiva mediante modal y tabla.
 */
export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoAEditar, setProductoAEditar] = useState(null);

  /**
   * Consulta los productos registrados desde la API con extracción defensiva
   */
  const cargarProductos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productosApi.getProductos();
      const lista = extraerProductos(res);
      setProductos(lista);
    } catch (error) {
      console.error('Error al cargar inventario:', error);
      toast.error('No se pudo cargar el inventario de productos.');
      setProductos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        const res = await productosApi.getProductos();
        if (isMounted) {
          const lista = extraerProductos(res);
          setProductos(lista);
        }
      } catch (error) {
        if (isMounted) {
          console.error('Error al cargar inventario:', error);
          toast.error('No se pudo cargar el inventario de productos.');
          setProductos([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAbrirCrear = () => {
    setProductoAEditar(null);
    setModalAbierto(true);
  };

  const handleAbrirEditar = (producto) => {
    setProductoAEditar(producto);
    setModalAbierto(true);
  };

  /**
   * Eliminación física definitiva de un producto del inventario
   */
  const handleEliminarProducto = async (producto) => {
    const confirmado = window.confirm(
      `¿Deseas eliminar definitivamente el producto "${producto.nombre}" del inventario? Esta acción borrará el registro de la base de datos.`
    );

    if (!confirmado) return;

    try {
      const res = await productosApi.eliminarProducto(producto.id);
      toast.success(res?.mensaje || 'Producto eliminado exitosamente.');
      cargarProductos();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      toast.error(error.response?.data?.error || error.response?.data?.mensaje || 'Error al eliminar el producto.');
    }
  };

  /**
   * Cálculo dinámico de productos con stock crítico (<= 5 unidades)
   */
  const conteoCriticos = productos.filter((p) => Number(p.stock) <= 5).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header con contador de stock crítico y botón Nuevo Producto */}
      <InventarioHeader
        conteoCriticos={conteoCriticos}
        onNuevoProducto={handleAbrirCrear}
      />

      {/* 2. Tabla de Inventario con Skeletons o Empty State y Acciones */}
      <InventarioTabla
        productos={productos}
        isLoading={loading}
        onEditar={handleAbrirEditar}
        onEliminar={handleEliminarProducto}
      />

      {/* 3. Modal Unificado de Alta y Edición */}
      <ProductoModal
        isOpen={modalAbierto}
        onClose={() => {
          setModalAbierto(false);
          setProductoAEditar(null);
        }}
        onSuccess={cargarProductos}
        productoEditar={productoAEditar}
      />
    </div>
  );
}
