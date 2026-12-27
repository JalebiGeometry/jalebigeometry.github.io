import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import type { Strings } from './src/i18n/index.ts';
import { baseOf, languages, type Language } from './src/i18n/languages.ts';
import { SITE_URL, homePage, pages, type PageMeta } from './src/site.ts';

const [english] = languages;

function textsOf({ code }: Language): Strings {
  return JSON.parse(readFileSync(resolve(import.meta.dirname, `src/i18n/${code}.json`), 'utf8'));
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const address = (language: Language, page: PageMeta) => `${SITE_URL}${baseOf(language)}${page.path === '/' ? '/' : `${page.path}/`}`;

/**
 * The title, link preview and addresses of one page in one language. Apps that show
 * previews don't run JavaScript, so this has to be in the HTML.
 *
 * There is deliberately no og:url: Facebook would send people there, without the
 * choices that a shared address holds.
 */
function head(language: Language, page: PageMeta, t: Strings) {
  const title = escape(page.title(t));
  const description = escape(page.description(t));
  const image = `${SITE_URL}/og/${page.image}.png`;
  return `<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Jalebi Geometry">
<meta property="og:locale" content="${language.locale}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<link rel="canonical" href="${address(language, page)}">
${languages.map((other) => `<link rel="alternate" hreflang="${other.code}" href="${address(other, page)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${address(english, page)}">`;
}

/**
 * GitHub Pages has no rewrite rules, so give every page in every language its own
 * copy of index.html, and use the app as the 404 page.
 */
function staticPages(): Plugin {
  const MARK = '<!--page-->';
  const home = head(english, homePage, textsOf(english));
  let out = '';
  return {
    name: 'static-pages',
    configResolved(config) {
      out = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: (html) => html.replace(MARK, () => home),
    writeBundle() {
      const html = readFileSync(resolve(out, 'index.html'), 'utf8');
      if (!html.includes(home)) this.error('index.html has lost its page details');
      writeFileSync(resolve(out, '404.html'), html.replace(home, `<title>Jalebi Geometry</title>\n<meta name="robots" content="noindex">`));
      const keys = Object.keys(textsOf(english)).join();
      for (const language of languages) {
        const t = textsOf(language);
        if (Object.keys(t).join() !== keys) this.error(`src/i18n/${language.code}.json must have the same keys as en.json, in the same order`);
        for (const page of pages) {
          const file = resolve(out, `.${baseOf(language)}${page.path}`, 'index.html');
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, html
            .replace(home, () => head(language, page, t))
            .replace('<html lang="en">', `<html lang="${language.code}">`));
        }
      }
    },
  };
}

const DAY = 24 * 60 * 60;

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        // Texts go in a folder of their own, so that the service worker can tell them apart.
        chunkFileNames: (chunk) => `assets/${chunk.facadeModuleId?.includes('/src/i18n/') ? 'lang/' : ''}[name]-[hash].js`,
      },
    },
  },
  plugins: [
    react(),
    staticPages(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Jalebi Geometry',
        short_name: 'Jalebi',
        description: homePage.description(textsOf(english)),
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
        globPatterns: ['index.html', '**/*.{js,css,svg}', 'fonts/*.woff2'],
        globIgnores: ['assets/lang/**', 'assets/mediabunny-aac*'], // the encoder is large, and most browsers have their own
        navigateFallback: '/index.html',
        // Only the languages that someone reads are kept on their device.
        runtimeCaching: [{
          urlPattern: /\/assets\/(lang\/|.*\.woff2$)/,
          handler: 'CacheFirst',
          options: { cacheName: 'languages', expiration: { maxEntries: 40, maxAgeSeconds: 365 * DAY } },
        }],
      },
    }),
  ],
});
