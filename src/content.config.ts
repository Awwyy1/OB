import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Lists are written as "[Heading, the rest]" in the YAML, so any commas after the first belong to the text. */
const pair = z.array(z.string()).min(2).transform(([head, ...rest]) => ({ head, text: rest.join(', ') }));

const services = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/services' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    short: z.string(),
    level: z.string(),
    place: z.string(),
    line: z.string(),
    title: z.string(),
    description: z.string(),
    intro: z.string(),
    drawing: z.enum(['extension', 'loft', 'steel', 'refurb']),
    scope: z.array(pair),
    excluded: z.string(),
    permissions: z.array(z.string()),
    weeks: z.string().optional(),
    stretches: z.string(),
    living: z.string(),
    questions: z.array(z.object({ q: z.string(), a: z.string() })),
  }),
});

/** Real, finished jobs only. See src/content/projects/README.md for a template. */
const projects = defineCollection({
  loader: glob({ pattern: ['*/index.md'], base: './src/content/projects', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      area: z.string(),
      property: z.string(),
      work: z.string(),
      service: z.enum(['extensions', 'loft-conversions', 'knock-throughs', 'refurbishment']),
      finished: z.coerce.date(),
      duration: z.string().optional(),
      cost: z.string().optional(),
      brief: z.string(),
      constraints: z.string(),
      did: z.string(),
      result: z.string(),
      cover: z.object({ src: image(), alt: z.string() }),
      photos: z.array(z.object({ src: image(), alt: z.string(), caption: z.string() })).default([]),
      beforeAfter: z.object({ before: image(), after: image(), beforeAlt: z.string(), afterAlt: z.string() }).optional(),
    }),
});

/** Real reviews only. `url` must open the original. */
const reviews = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/reviews' }),
  schema: z.object({ quote: z.string(), name: z.string(), job: z.string(), date: z.coerce.date(), source: z.string(), url: z.url() }),
});

export const collections = { services, projects, reviews };
