import { defineConfig } from 'tsup';
import lightningCssPlugin from '@jswork/tsup-plugin-lightningcss';

export default defineConfig({
  entry: ['src/index.tsx'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,

  // react component library lives in the browser
  platform: 'browser',
  target: 'es2020',
  sourcemap: true,
  bundle: true,

  // `echarts` is loaded at runtime from a CDN, so the types only exist at build time.
  // `version` is read from package.json in src, so no build-time define is needed.
  esbuildPlugins: [
    // CSS compiled with Lightning CSS in the same build (minify + targets + nesting)
    lightningCssPlugin({
      entry: 'src/style.css',
      outFile: 'style.css',
    }),
  ],
  loader: {
    '.svg': 'dataurl',
  },
  outExtension({ format }) {
    return {
      js: format === 'esm' ? '.mjs' : '.cjs',
    };
  },
});
