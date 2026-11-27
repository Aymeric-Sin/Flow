import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Les requêtes vers /api sont envoyées au backend Express (port 3001)
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
