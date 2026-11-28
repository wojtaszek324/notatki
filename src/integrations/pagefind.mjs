// Integracja Astro: buduje indeks Pagefind po wygenerowaniu stron.
// Działa w hooku astro:build:done, przed integracją PWA (kolejność w astro.config.mjs).
import { fileURLToPath } from 'node:url';
import * as pagefindApi from 'pagefind';

/** @returns {import('astro').AstroIntegration} */
export default function pagefind() {
  return {
    name: 'notatki-pagefind',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const { index, errors } = await pagefindApi.createIndex({});
        if (!index) throw new Error('Pagefind: ' + errors.join(', '));
        const added = await index.addDirectory({ path: outDir });
        if (added.errors.length) throw new Error('Pagefind: ' + added.errors.join(', '));
        await index.writeFiles({ outputPath: outDir + '/pagefind' });
        await pagefindApi.close();
        logger.info(`Pagefind: zindeksowano ${added.page_count} stron`);
      },
    },
  };
}
