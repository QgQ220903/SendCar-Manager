import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
   resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // Tất cả request bắt đầu bằng /api sẽ được chuyển đến API thật
      '/api': {
        target: 'https://client-api.quanlyxe.vn/v3/tracking',
        changeOrigin: true,  // Quan trọng: thay đổi origin để tránh CORS
        rewrite: (path) => path.replace(/^\/api/, ''),  // Xóa /api prefix
        secure: false,  // Cho phép self-signed certificate
      }
    }
  }
})
