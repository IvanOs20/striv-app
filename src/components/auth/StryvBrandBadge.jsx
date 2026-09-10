/**
 * Isotipo y logotipo oficial de STRYV según los mockups
 * Pastilla centralizada con icono circular y texto estilizado
 */
export default function StryvBrandBadge() {
  return (
    <div className="flex justify-center mb-6">
      <div className="inline-flex items-center gap-3 bg-[#0E1726]/90 border border-[#24324D] rounded-full px-5 py-2 shadow-[0_0_20px_rgba(0,102,255,0.15)] backdrop-blur-sm">
        {/* Isotipo circular con fondo azul vibrante */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0055D4] via-[#0066FF] to-[#00D2FF] flex items-center justify-center shadow-[0_0_10px_rgba(0,210,255,0.4)]">
          <svg
            className="w-4 h-4 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Mancuerna estilizada */}
            <path d="M6 5v14" />
            <path d="M4 8v8" />
            <path d="M18 5v14" />
            <path d="M20 8v8" />
            <line x1="6" y1="12" x2="18" y2="12" />
          </svg>
        </div>

        {/* Tipografía de marca STRYV */}
        <span className="text-[#00D2FF] font-extrabold tracking-[0.22em] text-base select-none">
          STRYV
        </span>
      </div>
    </div>
  );
}
