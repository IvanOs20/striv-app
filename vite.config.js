import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    oxc: {
      drop: isProd ? ['console', 'debugger'] : [],
    },
    esbuild: {
      drop: isProd ? ['console', 'debugger'] : [],
    },

    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
    },
  };
});

