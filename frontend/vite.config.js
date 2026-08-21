import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configure Microsoft Edge as the default browser to auto-open
const edgeBrowser = process.platform === 'win32'
  ? 'msedge'
  : process.platform === 'darwin'
  ? 'microsoft edge'
  : 'microsoft-edge';

process.env.BROWSER = process.env.BROWSER || edgeBrowser;

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: '/login',
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    port: 3000,
    open: '/login',
  },
});

