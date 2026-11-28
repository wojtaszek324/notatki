import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Każdy temat to plik .mdx w src/content/przedmioty/<przedmiot>/.
const przedmioty = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/przedmioty' }),
  schema: z.object({
    title: z.string(),
    przedmiot: z.string(),
    kolejnosc: z.number(),
    tagi: z.array(z.string()).default([]),
    zrodlo: z.string().optional(),
    weryfikacja: z.enum(['do-sprawdzenia', 'sprawdzone']).default('do-sprawdzenia'),
    powiazane: z.array(z.string()).default([]),
    opis: z.string().optional(),
  }),
});

export const collections = { przedmioty };
