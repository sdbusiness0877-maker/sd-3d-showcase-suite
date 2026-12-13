import { resolve } from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        luminaGrid: resolve(__dirname, 'lumina-grid/index.html'),
        vanguardMotors: resolve(__dirname, 'vanguard-motors/index.html'),
        solsticeAtelier: resolve(__dirname, 'solstice-atelier/index.html'),
        aegisVault: resolve(__dirname, 'aegis-vault/index.html'),
        kinetixFootwear: resolve(__dirname, 'kinetix-footwear/index.html'),
      },
    },
  },
});
