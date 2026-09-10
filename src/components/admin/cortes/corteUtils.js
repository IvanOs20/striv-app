export const PRESETS_FECHA = {
  TODOS: 'todos',
  HOY: 'hoy',
  ULTIMOS_7: '7dias',
  ESTE_MES: 'este_mes',
  PERSONALIZADO: 'personalizado',
};

/**
 * Formatea una fecha ISO o string a fecha y hora en español
 * @param {string} fechaStr
 * @returns {{ fechaTexto: string, horaTexto: string }}
 */
export function formatearFechaCorte(fechaStr) {
  if (!fechaStr) return { fechaTexto: '—', horaTexto: '—' };
  try {
    const d = new Date(fechaStr);
    if (isNaN(d.getTime())) return { fechaTexto: '—', horaTexto: '—' };
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = meses[d.getMonth()];
    const anio = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const minutos = String(d.getMinutes()).padStart(2, '0');

    return {
      fechaTexto: `${dia} ${mes} ${anio}`,
      horaTexto: `${horas}:${minutos}`,
    };
  } catch {
    return { fechaTexto: '—', horaTexto: '—' };
  }
}
