import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  resolve: {
    alias: {
      '~': path.resolve(import.meta.dirname, 'src'),
    },
  },
  define: {
    PKG_NAME: JSON.stringify('Nano Translator'),
    PKG_VERSION: JSON.stringify('0.1.0'),
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      input: {
        popup: path.resolve(import.meta.dirname, 'public/popup.html'),
        content: path.resolve(
          import.meta.dirname,
          'src/content-script/content.ts',
        ),
        background: path.resolve(
          import.meta.dirname,
          'src/background/service-worker.ts',
        ),
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (assetInfo: any) => {
          if (assetInfo.name?.endsWith('.css')) {
            return '[name][extname]';
          }
          return 'assets/[name][extname]';
        },
      },
    },
    minify: false,
    target: 'esnext',
  },
  base: './',
});
