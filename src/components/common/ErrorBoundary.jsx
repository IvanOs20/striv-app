import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('Capturado por ErrorBoundary:', error, errorInfo);
    }
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B111E] flex items-center justify-center p-6 select-none">
          <div className="w-full max-w-md bg-[#162032] border border-[#24324D] rounded-3xl p-8 text-center shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">
              Algo no salió como esperábamos
            </h2>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Ocurrió un error inesperado en la interfaz. Puedes reiniciar la terminal para continuar operando con normalidad.
            </p>
            <button
              onClick={this.handleReload}
              className="w-full py-3 px-4 rounded-xl bg-[#0066FF] hover:bg-[#0055D4] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-500/20"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recargar Terminal</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
