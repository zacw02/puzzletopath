import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Guides live in src/content/guides/<state>/<page>.md
// Each new state gets its own folder (az, ca, tx ...). The URL becomes /guide/<state>/<page>.
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    state: z.string().default('az'),
    // "roadmap" pages are the numbered steps; the others are supporting guides.
    section: z.enum(['roadmap', 'schools', 'support', 'later']),
    step: z.number().optional(),
    // Date someone last checked the facts on this page. Shown at the bottom.
    reviewed: z.coerce.date(),
  }),
});

// Community events: one Markdown file per event in src/content/events/<state>/.
// The body of the file is the event description. Past events hide themselves automatically.
const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    state: z.string().default('az'),
    city: z.string(),
    venue: z.string().optional(),
    address: z.string().optional(),
    date: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    // 24-hour local times, e.g. "09:30". Leave out for all-day events.
    start: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    end: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    category: z.enum(['Support group', 'Sensory-friendly', 'Workshop', 'Recreation', 'Fundraiser', 'Other']),
    ages: z.string().optional(),
    cost: z.string().optional(),
    link: z.string().url().optional(),
    sensoryFriendly: z.boolean().default(false),
    // Set true for genuinely all-day events. Without a start time and without this, the site says "See details for times".
    allDay: z.boolean().default(false),
    organizer: z.string().optional(),
    // Marks placeholder events used to show the layout. Delete these before launch.
    sample: z.boolean().default(false),
  }),
});

export const collections = { guides, events };
