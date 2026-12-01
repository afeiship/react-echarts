/**
 * 由 `scripts/TEMPLATE.md` 生成 README.md，并把 example 的 App 源码嵌入 usage。
 * 单独通过 `pnpm docs` 触发，不挂在 build 上，避免 demo 改动让 README 变脏。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import indentString from 'indent-string';

const ROOT = new URL('..', import.meta.url);
const read = (inPath) => readFileSync(new URL(inPath, ROOT), 'utf8');

const template = read('scripts/TEMPLATE.md');
const demo = indentString(read('packages/example/src/app.tsx'), 2).trimEnd();
const readme = template.replace('__GENERATE_DAPP__', demo);

writeFileSync(new URL('README.md', ROOT), readme);
console.log('[docs] README.md generated from scripts/TEMPLATE.md');
