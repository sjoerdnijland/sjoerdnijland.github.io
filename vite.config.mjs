// Vite build for the-unfolding.net
//
// `npm run dev`   – local dev server on http://localhost:5173 (repo root, as-is)
// `npm run build` – compiles src/*.jsx to dist/, then builds the public site into _site/
//
// Only what is listed here is published. The repo root still works as a plain
// static site for local testing (php -S, python -m http.server, …).
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { cpSync, existsSync, mkdirSync, statSync } from 'node:fs';

const ROOT = import.meta.dirname;
const OUT = '_site';

// Public pages: built by Vite (HTML minified, linked CSS bundled and hashed).
const PAGES = [
  'index.html',
  'wiki.html',
  'reader.html',
  'map.html',
  'reviews.html',
  'enter.html',
  'join-muro.html',
  'legal.html',
  'christmas.html',
  'author.html',
  'press.html',
  'dashboard.html',      // admin, behind Discord OAuth + RLS
  'commons/muro/index.html',
  'transit/delta/index.html',
  'route/index.html',
  'royal-road-verification/index.html',
  'listen/prologue/index.html',
  'listen/proloog/index.html',
  'listen/index.html', 'listen/chapter-1/index.html', 'listen/chapter-1-scene-2/index.html', 'listen/chapter-1-assets/index.html', 'listen/chapter-2/index.html', 'listen/chapter-2-uplink/index.html', 'listen/chapter-2-scene-2/index.html', 'listen/chapter-3/index.html', 'listen/chapter-3-scene-2/index.html', 'listen/chapter-3-scene-3/index.html', 'listen/chapter-3-scene-4/index.html', 'listen/chapter-4/index.html', 'listen/chapter-5/index.html', 'listen/chapter-5-scene-2/index.html', 'listen/chapter-5-scene-3/index.html', 'listen/chapter-5-scene-4/index.html', 'listen/chapter-6/index.html', 'listen/chapter-6-scene-2/index.html', 'listen/chapter-6-scene-3/index.html', 'listen/chapter-6-scene-4/index.html', 'listen/chapter-7/index.html', 'listen/chapter-7-scene-2/index.html', 'listen/chapter-7-scene-3/index.html', 'listen/chapter-7-scene-4/index.html', 'listen/chapter-8/index.html', 'listen/chapter-8-scene-2/index.html', 'listen/chapter-9/index.html', 'listen/chapter-9-scene-2/index.html', 'listen/chapter-9-scene-3/index.html', 'listen/chapter-10/index.html', 'listen/chapter-10-scene-2/index.html', 'listen/chapter-10-scene-3/index.html',
];

// Static files and folders copied as they are (paths stay the same as today).
const STATIC = [
  'CNAME',
  'robots.txt',
  'llms.txt',
  'b1a5a7d15502524991a116e2619e9036.txt',
  'favicon.ico',
  'favicon.svg',
  'favicon-180.png',
  'meta',
  'data',
  'js',
  'css',
  'dist',
  'assets',
];

// Never published, even when inside a copied folder.
const NEVER = [
  /(^|\/)\.DS_Store$/,
  /Zone\.Identifier$/,
  /^assets\/mp3(\/|$)/,
  /^assets\/the-unfolding\.epub$/,
  /^assets\/The-Unfolding-Part-One-1-3\.pdf$/,
  /^js\/test_reader\.js$/,
];

function copyStatic() {
  return {
    name: 'copy-static',
    apply: 'build',
    closeBundle() {
      for (const item of STATIC) {
        const from = resolve(ROOT, item);
        if (!existsSync(from)) continue;
        const to = resolve(ROOT, OUT, item);
        if (statSync(from).isDirectory()) mkdirSync(to, { recursive: true });
        cpSync(from, to, {
          recursive: true,
          force: false, // never overwrite what Vite built
          filter: (src) => {
            const rel = src.slice(ROOT.length + 1).replaceAll('\\', '/');
            return !NEVER.some((re) => re.test(rel));
          },
        });
      }
    },
  };
}

// Leave the site's own stylesheets as they are: Vite would merge and reorder
// them per page, which changes the cascade. They are copied with css/.
function keepStylesheets() {
  return {
    name: 'keep-stylesheets',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(/<link\b(?=[^>]*\brel=["']stylesheet["'])(?=[^>]*\bhref=["'](?!https?:|\/\/)[^"']+["'])[^>]*?(\/?)>/g,
          (tag, slash) => (tag.includes('vite-ignore') ? tag : tag.replace(/\s*\/?>$/, ` vite-ignore${slash ? '/' : ''}>`))),
    },
  };
}

export default defineConfig({
  root: ROOT,
  publicDir: false,
  appType: 'mpa',
  server: { port: 5173, open: false },
  build: {
    outDir: OUT,
    emptyOutDir: true,
    assetsDir: '_v', // keep clear of the site's own /assets/ folder
    rollupOptions: {
      input: Object.fromEntries(PAGES.map((p) => [p.replace(/\.html$/, ''), resolve(ROOT, p)])),
    },
  },
  plugins: [keepStylesheets(), copyStatic()],
});
