import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@assets': path.resolve(__dirname, './src/assets'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
    },
  },
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',  // Cambiado de 127.0.0.1 a localhost
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,  // Mantener la ruta original
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.log('Proxy error:', err);
          });
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log(`[Proxy] ${req.method} ${req.url} → ${proxyReq.path}`);
          });
        },
      }
    },
    // Configuración adicional para CORS en desarrollo
    cors: true,
    // Permitir host específico si es necesario
    allowedHosts: ['localhost', '127.0.0.1'],
  },
  // Configuración para producción
  preview: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
      }
    },
  },
  // Optimizaciones
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'leaflet', 'recharts'],
  },
})