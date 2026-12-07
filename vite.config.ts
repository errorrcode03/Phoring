import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Large WhatsApp originals can be briefly locked while the OS indexes them;
    // they are sources for generated web assets, not files Vite needs to watch.
    watch: {
      ignored: ['**/temp-preview/**', '**/scripts/**', '**/.*.tmpdir/**', '**/*.jpeg'],
    },
  },
});
