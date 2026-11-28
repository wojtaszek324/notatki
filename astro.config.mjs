// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { unified } from '@astrojs/markdown-remark';
import { AstroPWAIntegration } from '@vite-pwa/astro';
import pagefind from './src/integrations/pagefind.mjs';

const BASE = '/notatki/';

export default defineConfig({
  site: 'https://wojtaszek324.github.io',
  base: BASE,
  trailingSlash: 'always',
  markdown: {
    // Wzory w Markdownie: $...$ w tekście i $$...$$ jako blok, renderowane przez KaTeX przy buildzie.
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [
    mdx(),
    preact(),
    // Pagefind musi zbudować indeks PRZED service workerem,
    // żeby pliki wyszukiwarki trafiły do precache (wyszukiwanie offline).
    pagefind(),
    AstroPWAIntegration({
      registerType: 'autoUpdate',
      base: BASE,
      scope: BASE,
      // Ikony z manifestu i tak łapie globPatterns, więc nie dodajemy ich drugi raz.
      includeManifestIcons: false,
      manifest: {
        name: 'Kompendium – Pojazdy samochodowe',
        short_name: 'Kompendium',
        description: 'Notatki do powtórek z przedmiotów na kierunku Pojazdy samochodowe.',
        lang: 'pl',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        background_color: '#0d1015',
        theme_color: '#0d1015',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      generateSW: {
        // Precache całej strony: HTML, CSS, JS, fonty KaTeX, ikony i indeks Pagefind.
        globPatterns: ['**/*.{html,css,js,mjs,svg,png,ico,woff2,json,pf_meta,pf_fragment,pf_index,pagefind}'],
        // Pagefind dokleja ?ts=... do adresów; ignorujemy to, żeby trafiać w cache offline.
        ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^ts$/],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
      },
      experimental: {
        directoryAndTrailingSlashHandler: true,
      },
    }),
  ],
});
