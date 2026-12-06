import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distIndexPath = path.join(rootDir, 'dist', 'index.html');
const ssrDir = path.join(rootDir, 'dist-ssr');
const ssrEntryPath = path.join(ssrDir, 'entry-server.js');

const { render } = await import(pathToFileURL(ssrEntryPath).href);
const appHtml = render();
const template = fs.readFileSync(distIndexPath, 'utf-8');

if (!template.includes('<!--app-html-->')) {
  throw new Error('Prerender failed: <!--app-html--> placeholder not found in dist/index.html');
}

const prerenderedHtml = template.replace('<!--app-html-->', appHtml);
fs.writeFileSync(distIndexPath, prerenderedHtml, 'utf-8');

// 清理临时 SSR 构建产物，保持 dist 干净
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`Prerendered dist/index.html (${Buffer.byteLength(prerenderedHtml, 'utf-8')} bytes)`);
