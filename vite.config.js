import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  server: {
    fs: {
      // Allow importing JSON from /content, which sits outside /src
      allow: ['..'],
    },
  },
});
