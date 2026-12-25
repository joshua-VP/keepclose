import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Lets the browser treat the API as same-origin, so no CORS setup is needed.
    proxy: { '/api': 'http://127.0.0.1:5000' },
  },
});
