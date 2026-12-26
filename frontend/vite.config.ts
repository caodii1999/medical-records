import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const BACKEND_URL = 'http://127.0.0.1:8000';

export default defineConfig({
  base: '/app/',
  plugins: [react()],
  server: {
    port: 5173,
    // Cùng origin với backend để cookie đăng nhập Sanctum hoạt động.
    proxy: {
      '/api': BACKEND_URL,
      '/sanctum': BACKEND_URL,
    },
  },
  build: {
    outDir: '../public/app',
    emptyOutDir: true,
  },
});
