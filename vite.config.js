import { defineConfig } from 'vite';
export default defineConfig({ base: './',
  server: { host: '127.0.0.1', port: 5198, strictPort: true, watch: { ignored: ['**/shots/**', '**/logs/**', '**/guides/**', '**/out/**'] } },
  preview: { host: '127.0.0.1', port: 5199, strictPort: true }, build: { rolldownOptions: { input: ['index.html', 'chapter2.html', 'rides.html'] }, chunkSizeWarningLimit: 3000 } });
