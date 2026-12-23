import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const statusSchema = z.enum(['draft', 'published']).default('published');
const accentSchema = z.enum(['cyan', 'coral', 'amber', 'yellow', 'lime', 'violet', 'mint']);
const ctaSchema = z.object({
  label: z.string(),
  url: z.string(),
});

const linkSchema = z.object({
  label: z.string(),
  url: z.url(),
});

const roles = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/roles' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    englishName: z.string(),
    order: z.number().int(),
    tagline: z.string(),
    intro: z.string(),
    accent: accentSchema,
    tools: z.array(z.string()).default([]),
    capabilities: z.array(z.string()).default([]),
    projectOrder: z.array(reference('projects')).default([]),
    status: statusSchema,
    reviewed: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      slug: z.string(),
      title: z.string(),
      year: z.number().int(),
      type: z.string(),
      status: statusSchema,
      reviewed: z.boolean().default(false),
      featured: z.boolean().default(false),
      order: z.number().int().default(0),
      roles: z.array(reference('roles')).min(1),
      cover: image(),
      coverAlt: z.string(),
      summary: z.string(),
      roleOverrides: z
        .array(
          z.object({
            role: reference('roles'),
            summary: z.string(),
          }),
        )
        .default([]),
      gallery: z
        .array(
          z.object({
            image: image(),
            alt: z.string(),
            caption: z.string().optional(),
          }),
        )
        .default([]),
      tools: z.array(z.string()).default([]),
      credits: z
        .array(
          z.object({
            name: z.string(),
            role: z.string(),
          }),
        )
        .default([]),
      links: z.array(linkSchema).default([]),
      video: z
        .object({
          provider: z.enum(['bilibili', 'youtube', 'external']),
          url: z.url(),
          title: z.string(),
        })
        .optional(),
      model: z
        .object({
          provider: z.enum(['sketchfab', 'external']),
          title: z.string(),
          url: z.url(),
        })
        .optional(),
      outcome: z.string().optional(),
    }),
});

const notes = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/notes' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    date: z.coerce.date(),
    status: statusSchema,
    reviewed: z.boolean().default(false),
    legacy: z.boolean().default(false),
    legacyPath: z.string().optional(),
    tags: z.array(z.string()).default([]),
    excerpt: z.string(),
    cover: z.string().optional(),
  }),
});

const sectionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('hero'),
    eyebrow: z.string().optional(),
    title: z.string(),
    subtitle: z.string().optional(),
    tags: z.array(z.string()).default([]),
    featuredProject: reference('projects').optional(),
    primaryCta: ctaSchema.optional(),
    secondaryCta: ctaSchema.optional(),
  }),
  z.object({
    type: z.literal('roleIndex'),
    title: z.string(),
    intro: z.string().optional(),
  }),
  z.object({
    type: z.literal('featuredWork'),
    title: z.string(),
    intro: z.string().optional(),
    variant: z.enum(['mosaic', 'grid', 'list']).default('mosaic'),
    projects: z.array(reference('projects')).default([]),
  }),
  z.object({
    type: z.literal('statement'),
    title: z.string(),
    body: z.string(),
    highlight: z.string().optional(),
  }),
  z.object({
    type: z.literal('process'),
    title: z.string(),
    intro: z.string().optional(),
    steps: z
      .array(
        z.object({
          title: z.string(),
          text: z.string(),
        }),
      )
      .default([]),
  }),
  z.object({
    type: z.literal('quote'),
    quote: z.string(),
    source: z.string().optional(),
  }),
  z.object({
    type: z.literal('notesStrip'),
    title: z.string(),
    count: z.number().int().min(1).max(6).default(3),
  }),
  z.object({
    type: z.literal('aboutStrip'),
    title: z.string(),
    body: z.string(),
    image: z.string().optional(),
    ctaLabel: z.string().optional(),
    ctaUrl: z.string().optional(),
  }),
  z.object({
    type: z.literal('contact'),
    title: z.string(),
    body: z.string(),
  }),
  z.object({
    type: z.literal('mediaBreak'),
    image: z.string(),
    alt: z.string(),
    caption: z.string().optional(),
    variant: z.enum(['full', 'contained']).default('contained'),
  }),
  z.object({
    type: z.literal('timeline'),
    title: z.string(),
    intro: z.string().optional(),
    items: z
      .array(
        z.object({
          year: z.string(),
          title: z.string(),
          description: z.string(),
        }),
      )
      .default([]),
  }),
  z.object({
    type: z.literal('toolkit'),
    title: z.string(),
    intro: z.string().optional(),
    groups: z
      .array(
        z.object({
          label: z.string(),
          items: z.array(z.string()),
        }),
      )
      .default([]),
  }),
]);

const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    description: z.string().optional(),
    reviewed: z.boolean().default(false),
    sections: z.array(sectionSchema).default([]),
  }),
});

const site = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/site' }),
  schema: z.object({
    siteName: z.string(),
    ownerName: z.string(),
    title: z.string(),
    description: z.string(),
    tagline: z.string(),
    availability: z.string(),
    availabilityShort: z.string().default('OPEN TO WORK'),
    email: z.email(),
    location: z.string().optional(),
    socials: z.array(linkSchema).default([]),
    cvFile: z.string().optional(),
    ogImage: z.string().optional(),
    footerNote: z.string().optional(),
  }),
});

export const collections = { roles, projects, notes, pages, site };
