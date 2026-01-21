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
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: path.resolve(import.meta.dirname, 'popup.html'),
        content: path.resolve(import.meta.dirname, 'src/content.ts'),
        background: path.resolve(import.meta.dirname, 'src/service-worker.ts'),
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: '[name][extname]',
      },
    },
    minify: false,
  },
  base: './',
});
