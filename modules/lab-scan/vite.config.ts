import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  build: {
    outDir: resolve(__dirname, '../../www/modules/lab-scan'),
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsDir: 'assets',
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, 'src/island.ts'),
      name: 'StoichLabScanBundle',
      formats: ['iife'],
      fileName: () => 'lab-scan-island.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((name) => name.endsWith('.css'))) {
            return 'lab-scan-island.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
