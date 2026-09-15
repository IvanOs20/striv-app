import CheckInIdle from './CheckInIdle';
import CheckInPermitido from './CheckInPermitido';
import CheckInVencido from './CheckInVencido';
import CheckInBaja from './CheckInBaja';

/**
 * Orquestador de la tarjeta central monumental de Check-in
 *
 * @param {{
 *   socio: object|null,
 *   onReset: () => void,
 *   onRenovar: (socio: object) => void,
 *   onVisita: (socio: object) => void
 * }} props
 */
export default function CheckInDisplay({
  socio,
  onReset,
  onRenovar,
  onVisita,
  pausado = false,
}) {
  if (!socio) {
    return <CheckInIdle />;
  }

  // 1. Estado de baja administrativa
  if (socio.estado === 'baja' || socio.estado_socio === 'baja') {
    return <CheckInBaja socio={socio} />;
  }

  // 2. Normalización de vigencia:
  // Evalúa esta_vigente, vigente o compara directamente la fecha YYYY-MM-DD contra hoy
  const hoyStr = new Date().toISOString().split('T')[0];
  const esVigente = socio.esta_vigente !== undefined
    ? Boolean(socio.esta_vigente)
    : socio.vigente !== undefined
      ? Boolean(socio.vigente)
      : Boolean(socio.fecha_vencimiento && String(socio.fecha_vencimiento).split('T')[0] >= hoyStr);

  // 3. Renderizado del semáforo
  if (esVigente) {
    return <CheckInPermitido socio={socio} onReset={onReset} pausado={pausado} />;
  }

  return (
    <CheckInVencido
      socio={socio}
      onRenovar={onRenovar}
      onVisita={onVisita}
      onReset={onReset}
      pausado={pausado}
    />
  );
}
