import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { SITE_URL, home, pages } from './src/site.ts';

/**
 * GitHub Pages has no rewrite rules, so give every route its own copy of
 * index.html (with its own title and description), and use the app as the 404 page.
 */
function staticRoutes(): Plugin {
  let out = '';
  const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return {
    name: 'static-routes',
    apply: 'build',
    configResolved(config) {
      out = resolve(config.root, config.build.outDir);
    },
    writeBundle() {
      const html = readFileSync(resolve(out, 'index.html'), 'utf8');
      writeFileSync(resolve(out, '404.html'), html.replace('</head>', '<meta name="robots" content="noindex"></head>'));
      for (const page of pages) {
        const file = resolve(out, `.${page.path}`, 'index.html');
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, html
          .replaceAll(`>${escape(home.title)}</title>`, `>${escape(page.title)}</title>`)
          .replaceAll(`content="${escape(home.title)}"`, `content="${escape(page.title)}"`)
          .replaceAll(`content="${escape(home.description)}"`, `content="${escape(page.description)}"`)
          .replace('</head>', `<link rel="canonical" href="${SITE_URL}${page.path === '/' ? '/' : `${page.path}/`}"></head>`));
      }
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    staticRoutes(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: home.title,
        short_name: 'Jalebi',
        description: home.description,
        start_url: '/',
        display: 'standalone',
        background_color: '#121417',
        theme_color: '#121417',
        icons: [
          { src: '/logo/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/logo/icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        globIgnores: ['404.html', 'catalog/**'],
        navigateFallback: '/index.html',
      },
    }),
  ],
});
