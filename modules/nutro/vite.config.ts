import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Prevent Vite lib mode from base64-inlining node_modules/highs/build/highs.wasm
 * into nutro-island.js via Emscripten's fallback `new URL("highs.wasm", import.meta.url)`.
 * The single binary is served from ./modules/nutro/highs/highs.wasm.
 */
function externalizeHighsWasmPlugin(): Plugin {
  return {
    name: 'externalize-highs-wasm',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/highs/build/highs.mjs')) {
        return null;
      }
      const target = 'new URL("highs.wasm",import.meta.url).href';
      if (!code.includes(target)) return null;
      return {
        code: code.replaceAll(target, '"./modules/nutro/highs/highs.wasm"'),
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [externalizeHighsWasmPlugin(), react(), tailwindcss()],
  assetsInclude: ['**/*.wasm'],
  optimizeDeps: {
    exclude: ['highs'],
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  build: {
    outDir: resolve(__dirname, '../../www/modules/nutro'),
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsDir: 'assets',
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, 'src/island.tsx'),
      name: 'StoichNutroBundle',
      formats: ['iife'],
      fileName: () => 'nutro-island.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        assetFileNames: (assetInfo) => {
          if (assetInfo.names?.some((name) => name.endsWith('.css'))) {
            return 'nutro-island.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
