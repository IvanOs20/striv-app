import StryvBrandBadge from './StryvBrandBadge';

/**
 * Layout contenedor para las vistas de autenticación
 * @param {Object} props
 * @param {string} props.title - Título principal de la tarjeta
 * @param {string} props.subtitle - Subtítulo descriptivo
 * @param {React.ReactNode} props.children - Contenido del formulario
 */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen w-full bg-[#0B111E] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Resplandor ambiental de fondo sutil */}
      <div 
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[500px] bg-radial from-[#0066FF]/12 via-transparent to-transparent blur-3xl opacity-70" 
        aria-hidden="true"
      />

      {/* Tarjeta flotante Dark Minimalist Blue */}
      <div className="w-full max-w-[430px] bg-[#162032] border border-[#24324D] rounded-3xl p-7 sm:p-9 shadow-2xl shadow-black/80 relative z-10 transition-all duration-300">
        {/* Isotipo y marca STRYV */}
        <StryvBrandBadge />

        {/* Encabezado */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-[26px] font-bold text-white tracking-tight mb-2">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-[#8E9EB5] leading-relaxed max-w-[320px] mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Formulario / Contenido */}
        {children}
      </div>
    </div>
  );
}
