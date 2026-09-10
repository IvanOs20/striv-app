import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { socioApi } from '../../api/socio.api';
import CarnetNotFound from '../../components/public/CarnetNotFound';
import CarnetHeader from '../../components/public/CarnetHeader';
import CarnetQRCard from '../../components/public/CarnetQRCard';
import InstalarPwaBoton from '../../components/public/InstalarPwaBoton';

export default function CarnetDigital() {
  const params = useParams();
  const tokenQr = params.token_qr || params.token || params.id;

  const [socio, setSocio] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenQr));
  const [error, setError] = useState(!tokenQr);

  useEffect(() => {
    if (!tokenQr) return;

    let isMounted = true;
    const cargarDatos = async () => {
      setLoading(true);
      try {
        const data = await socioApi.getCarnet(tokenQr);
        console.log('Datos recibidos del carnet:', data);

        // data ya contiene { nombre, token_qr, esta_vigente, ... }
        if (isMounted) {
          if (data && (data.nombre || data.token_qr)) {
            setSocio(data);
            setError(false);
          } else {
            setError(true);
          }
        }
      } catch (err) {
        console.error('Error al cargar carnet público:', {
          status: err.response?.status,
          data: err.response?.data,
          url: err.config?.url,
        });
        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    cargarDatos();

    return () => {
      isMounted = false;
    };
  }, [tokenQr]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B111E] flex items-center justify-center p-4">
        <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !socio) {
    return <CarnetNotFound />;
  }

  return (
    <div className="min-h-dvh bg-[#0B111E] text-white flex flex-col items-center justify-between p-4 selection:bg-cyan-500 selection:text-black">
      <CarnetHeader socio={socio} />
      <CarnetQRCard socio={socio} />
      <InstalarPwaBoton />
      <div className="flex items-center justify-center gap-2 mt-4 text-[11px] text-slate-500 font-medium">
        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
        <span>Sincronizado en tiempo real</span>
      </div>
    </div>
  );
}
