/**
 * Encabezado del módulo Historial de Cortes de Caja
 */
export default function CortesHeader() {
  return (
    <div className="text-left mb-6">
      <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight">
        Historial de Cortes de Caja
      </h1>
      <p className="text-slate-400 text-sm mt-1">
        Registro cronológico de todos los cierres de turno
      </p>
    </div>
  );
}
