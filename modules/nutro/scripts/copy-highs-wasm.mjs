import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'node_modules/highs/build/highs.wasm');
const destDir = resolve(root, 'public/highs');
const dest = resolve(destDir, 'highs.wasm');

if (existsSync(src)) {
  mkdirSync(destDir, { recursive: true });
  copyFileSync(src, dest);
  console.log('[postinstall] Copied highs.wasm -> public/highs/highs.wasm');
}
