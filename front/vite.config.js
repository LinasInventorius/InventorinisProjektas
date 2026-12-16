import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // klausyti 0.0.0.0, kad būtų pasiekiama iš už Docker konteinerio
    port: 5173,
    strictPort: true,
    watch: {
      usePolling: true, // Windows + Docker volume: be to neveikia hot reload
    },
  },
});
