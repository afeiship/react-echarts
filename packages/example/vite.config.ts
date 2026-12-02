import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  base: '',
  plugins: [react(), tailwindcss()],
  // demo runs against `packages/lib/src` directly, no build needed before `dev`
  resolve: {
    alias: [
      {
        find: /^@jswork\/react-echarts\/style\.css$/,
        replacement: resolve(import.meta.dirname, '../lib/src/style.css'),
      },
      {
        find: /^@jswork\/react-echarts$/,
        replacement: resolve(import.meta.dirname, '../lib/src/index.tsx'),
      },
    ],
  },
});
