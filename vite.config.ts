import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // VITE_BASE lets the site live in a subfolder, e.g. /portfolio/ on GitHub Pages.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  build: { target: 'es2022', manifest: true, chunkSizeWarningLimit: 1100 },
});
