import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
  worker: { format: 'es' },
  // Pre-bundle the editor at dev-server start so it is ready on first page load.
  optimizeDeps: {
    include: ['@monaco-editor/react', 'monaco-editor/esm/vs/editor/editor.api'],
  },
});
