import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(pkgRoot, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const shared = {
  bundle: true,
  sourcemap: true,
  target: ['es2020'],
  minify: true,
  absWorkingDir: pkgRoot,
};

await Promise.all([
  esbuild.build({
    ...shared,
    entryPoints: ['src/index.ts'],
    format: 'esm',
    outfile: 'dist/index.js',
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['src/index.ts'],
    format: 'cjs',
    outfile: 'dist/index.cjs',
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['src/react.tsx'],
    format: 'esm',
    outfile: 'dist/react.js',
    external: ['react', 'react/jsx-runtime'],
  }),
  esbuild.build({
    ...shared,
    entryPoints: ['src/react.tsx'],
    format: 'cjs',
    outfile: 'dist/react.cjs',
    external: ['react', 'react/jsx-runtime'],
  }),
]);

fs.copyFileSync(path.join(pkgRoot, 'src/styles.css'), path.join(distDir, 'styles.css'));
console.log('luma-tour built successfully to ./dist');
