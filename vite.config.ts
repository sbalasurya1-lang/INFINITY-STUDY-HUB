import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      sourcemap: true,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor_katex: ['katex'],
            vendor_mermaid: ['mermaid'],
            vendor_pdf: ['jspdf', 'pdfjs-dist'],
            vendor_motion: ['motion'],
            vendor_confetti: ['canvas-confetti'],
          },
        },
      },
    },
  };
});
